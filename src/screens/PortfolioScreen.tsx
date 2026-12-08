import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { SkillChip } from '@/components/SkillChip';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { mockSkillBridgeServices } from '@/services';
import type {
  Feedback,
  LearningPlan,
  Milestone,
  SkillBridgeTask,
  User,
} from '@/types';

interface PortfolioMilestone {
  milestone: Milestone;
  skillName: string;
  partnerName: string;
}

interface PortfolioTask {
  task: SkillBridgeTask;
  skillName: string;
  partnerName: string;
}

interface HistoryActivity {
  id: string;
  title: string;
  description: string;
  date: string;
  skillName: string;
  partnerName: string;
  type: 'Completed milestone' | 'Completed session';
}

interface ReceivedFeedback {
  feedback: Feedback;
  partnerName: string;
  skillName?: string;
}

interface PortfolioData {
  user: User;
  plans: LearningPlan[];
  milestones: PortfolioMilestone[];
  tasks: PortfolioTask[];
  history: HistoryActivity[];
  receivedFeedback: ReceivedFeedback[];
}

type LoadState =
  | { status: 'loading'; userId?: string }
  | { status: 'not-found'; userId?: string }
  | { status: 'error'; userId?: string; message: string }
  | { status: 'loaded'; userId?: string; data: PortfolioData };

type TaskDisplayStatus = 'Pending' | 'Submitted' | 'Completed' | 'In Progress';

function getTaskStatus(task: SkillBridgeTask): TaskDisplayStatus {
  if (task.status === 'done') return 'Completed';
  if (task.status === 'submitted' || task.submittedText?.trim()) return 'Submitted';
  if (task.status === 'in_progress') return 'In Progress';
  return 'Pending';
}

function statusStyle(status: TaskDisplayStatus) {
  if (status === 'Completed') return styles.completedBadge;
  if (status === 'Submitted') return styles.submittedBadge;
  if (status === 'In Progress') return styles.inProgressBadge;
  return styles.pendingBadge;
}

function formatDate(value: string) {
  const dateValue = value.length === 10 ? `${value}T00:00:00` : value;
  const date = new Date(dateValue);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

async function loadPortfolio(userId?: string): Promise<PortfolioData | undefined> {
  const [users, skills, plans, milestones, sessions, tasks, feedback] = await Promise.all([
    mockSkillBridgeServices.users.list(),
    mockSkillBridgeServices.skills.list(),
    mockSkillBridgeServices.learningPlans.list(),
    mockSkillBridgeServices.milestones.list(),
    mockSkillBridgeServices.sessions.list(),
    mockSkillBridgeServices.tasks.list(),
    mockSkillBridgeServices.feedback.list(),
  ]);

  const user = userId
    ? users.find((item) => item.id === userId)
    : users.find((item) => plans.some((plan) => plan.learnerId === item.id)) ?? users[0];
  if (!user) return undefined;

  const userPlans = plans.filter((plan) => plan.learnerId === user.id);
  const userPlanIds = new Set(userPlans.map((plan) => plan.id));
  const userPlanById = new Map(userPlans.map((plan) => [plan.id, plan]));
  const planById = new Map(plans.map((plan) => [plan.id, plan]));
  const userById = new Map(users.map((item) => [item.id, item]));
  const skillById = new Map(skills.map((skill) => [skill.id, skill]));
  const sessionById = new Map(sessions.map((session) => [session.id, session]));
  const participatingPlanIds = new Set(
    plans
      .filter((plan) => plan.learnerId === user.id || plan.partnerId === user.id)
      .map((plan) => plan.id),
  );

  const portfolioMilestones = milestones
    .filter((milestone) => userPlanIds.has(milestone.learningPlanId))
    .map((milestone) => {
      const plan = userPlanById.get(milestone.learningPlanId);
      return {
        milestone,
        skillName: plan ? skillById.get(plan.skillId)?.name ?? 'Skill exchange' : 'Skill exchange',
        partnerName: plan
          ? userById.get(plan.partnerId)?.displayName ?? 'Learning partner'
          : 'Learning partner',
      };
    });

  const portfolioTasks = tasks
    .filter((task) => userPlanIds.has(task.learningPlanId))
    .map((task) => {
      const plan = userPlanById.get(task.learningPlanId);
      return {
        task,
        skillName: plan ? skillById.get(plan.skillId)?.name ?? 'Skill exchange' : 'Skill exchange',
        partnerName: plan
          ? userById.get(plan.partnerId)?.displayName ?? 'Learning partner'
          : 'Learning partner',
      };
    });

  const completedMilestoneHistory: HistoryActivity[] = portfolioMilestones
    .filter(({ milestone }) => milestone.status === 'completed')
    .map(({ milestone, skillName, partnerName }) => ({
      id: milestone.id,
      title: milestone.title,
      description: milestone.description,
      date: milestone.completedAt ?? milestone.dueDate,
      skillName,
      partnerName,
      type: 'Completed milestone',
    }));

  const completedSessionHistory: HistoryActivity[] = sessions
    .filter(
      (session) =>
        session.status === 'completed' &&
        participatingPlanIds.has(session.learningPlanId),
    )
    .map((session) => {
      const plan = planById.get(session.learningPlanId);
      const otherUserId = plan
        ? plan.learnerId === user.id
          ? plan.partnerId
          : plan.learnerId
        : undefined;

      return {
        id: session.id,
        title: 'Learning session completed',
        description: session.notes ?? 'Completed a learning session with a partner.',
        date: session.scheduledAt,
        skillName: plan ? skillById.get(plan.skillId)?.name ?? 'Skill exchange' : 'Skill exchange',
        partnerName: otherUserId
          ? userById.get(otherUserId)?.displayName ?? 'Learning partner'
          : 'Learning partner',
        type: 'Completed session',
      };
    });

  const receivedFeedback: ReceivedFeedback[] = feedback
    .filter((note) => note.recipientId === user.id)
    .map((note) => {
      const session = sessionById.get(note.sessionId);
      const plan = session ? planById.get(session.learningPlanId) : undefined;
      const skill = plan ? skillById.get(plan.skillId) : undefined;

      return {
        feedback: note,
        partnerName: userById.get(note.authorId)?.displayName ?? 'Learning partner',
        skillName: skill?.name,
      };
    });

  return {
    user,
    plans: userPlans,
    milestones: portfolioMilestones,
    tasks: portfolioTasks,
    history: [...completedMilestoneHistory, ...completedSessionHistory].sort((first, second) =>
      second.date.localeCompare(first.date),
    ),
    receivedFeedback: receivedFeedback.sort((first, second) =>
      second.feedback.createdAt.localeCompare(first.feedback.createdAt),
    ),
  };
}

function getLoadErrorMessage(error: unknown) {
  return error instanceof Error
    ? `Could not load this progress portfolio: ${error.message}`
    : 'Could not load this progress portfolio. Please try again.';
}

function MetricCard({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricDetail}>{detail}</Text>
    </View>
  );
}

function EmptyState({ children }: { children: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.mutedText}>{children}</Text>
    </View>
  );
}

export default function ProgressPortfolioScreen() {
  const router = useRouter();
  const { userId: routeUserId, planId: returnPlanId } = useLocalSearchParams<{
    userId?: string;
    planId?: string;
  }>();
  const userId = typeof routeUserId === 'string' ? routeUserId : undefined;
  const planId = typeof returnPlanId === 'string' ? returnPlanId : undefined;
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    loadPortfolio(userId)
      .then((data) => {
        if (!isMounted) return;
        setLoadState(
          data ? { status: 'loaded', userId, data } : { status: 'not-found', userId },
        );
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setLoadState({
            status: 'error',
            userId,
            message: getLoadErrorMessage(error),
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [userId, retryCount]);

  const routeState: LoadState =
    loadState.userId === userId ? loadState : { status: 'loading', userId };
  const data = routeState.status === 'loaded' ? routeState.data : undefined;
  const completedMilestones =
    data?.milestones.filter(({ milestone }) => milestone.status === 'completed').length ?? 0;
  const inProgressMilestones =
    data?.milestones.filter(({ milestone }) => milestone.status === 'in_progress').length ?? 0;
  const pendingMilestones =
    data?.milestones.filter(({ milestone }) => milestone.status === 'upcoming').length ?? 0;
  const completedTasks =
    data?.tasks.filter(({ task }) => task.status === 'done').length ?? 0;
  const submittedTasks =
    data?.tasks.filter(({ task }) => getTaskStatus(task) === 'Submitted').length ?? 0;
  const pendingTasks = data?.tasks.filter(({ task }) => task.status === 'todo').length ?? 0;
  const inProgressTasks =
    data?.tasks.filter(({ task }) => getTaskStatus(task) === 'In Progress').length ?? 0;
  const totalActivities = (data?.milestones.length ?? 0) + (data?.tasks.length ?? 0);
  const completedActivities = completedMilestones + completedTasks;
  const overallProgress =
    totalActivities > 0 ? Math.round((completedActivities / totalActivities) * 100) : 0;

  function retryLoad() {
    setLoadState({ status: 'loading', userId });
    setRetryCount((count) => count + 1);
  }

  function goBack() {
    if (planId) {
      router.replace({ pathname: '/workspace/[id]', params: { id: planId } });
      return;
    }

    router.replace('/(tabs)/home');
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <AppHeader
            backLabel={planId ? 'Back to Learning Workspace' : 'Back to Discover'}
            onBackPress={goBack}
            subtitle="A record of your goals, practice, and learning with peers."
            title="Progress Portfolio"
          />

          {routeState.status === 'loading' ? (
            <View accessibilityRole="progressbar" style={styles.stateCard}>
              <ActivityIndicator color={Colors.light.primary} size="large" />
              <Text style={styles.stateTitle}>Loading your learning portfolio...</Text>
            </View>
          ) : routeState.status === 'error' ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>Portfolio unavailable</Text>
              <Text style={styles.mutedText}>{routeState.message}</Text>
              <Button onPress={retryLoad} title="Try again" />
            </View>
          ) : routeState.status === 'not-found' || !data ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>Portfolio not found</Text>
              <Text style={styles.mutedText}>
                This student is not available in the current demo data.
              </Text>
              <Button onPress={goBack} title="Go back" variant="secondary" />
            </View>
          ) : (
            <>
              <View style={styles.heroCard}>
                <Text style={styles.eyebrow}>Your learning journey</Text>
                <Text style={styles.userName}>{data.user.displayName}</Text>
                <Text style={styles.summaryText}>
                  {completedMilestones} of {data.milestones.length} milestones and {completedTasks}{' '}
                  of {data.tasks.length} practical tasks completed across {data.plans.length}{' '}
                  learning {data.plans.length === 1 ? 'plan' : 'plans'}.
                </Text>
              </View>

              <View style={styles.panel}>
                <View style={styles.panelHeading}>
                  <Text style={styles.panelTitle}>Overall progress</Text>
                  <Text style={styles.progressValue}>{overallProgress}%</Text>
                </View>
                <View
                  accessibilityLabel={`Overall progress ${overallProgress}%`}
                  accessibilityRole="progressbar"
                  accessibilityValue={{ min: 0, max: 100, now: overallProgress }}
                  style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${overallProgress}%` }]} />
                </View>
                <Text style={styles.mutedText}>
                  {completedActivities} of {totalActivities} milestones and tasks completed
                </Text>
                <View style={styles.metricGrid}>
                  <MetricCard
                    detail="Across your learning plans"
                    label="Total milestones"
                    value={data.milestones.length}
                  />
                  <MetricCard
                    detail="Goals achieved"
                    label="Completed"
                    value={completedMilestones}
                  />
                  <MetricCard
                    detail="Currently underway"
                    label="In progress"
                    value={inProgressMilestones}
                  />
                  <MetricCard
                    detail="Still to get started"
                    label="Pending"
                    value={pendingMilestones}
                  />
                </View>
              </View>

              <View style={styles.panel}>
                <View style={styles.panelHeading}>
                  <Text style={styles.panelTitle}>Completed milestones</Text>
                  <Text style={styles.mutedText}>{completedMilestones} completed</Text>
                </View>
                {completedMilestones > 0 ? (
                  <View style={styles.itemList}>
                    {data.milestones
                      .filter(({ milestone }) => milestone.status === 'completed')
                      .map(({ milestone, skillName, partnerName }) => (
                        <View key={milestone.id} style={styles.itemCard}>
                          <View style={styles.itemHeading}>
                            <Text style={styles.itemTitle}>{milestone.title}</Text>
                            <Text style={[styles.statusBadge, styles.completedBadge]}>
                              Completed
                            </Text>
                          </View>
                          <Text style={styles.bodyText}>{milestone.description}</Text>
                          <View style={styles.metaRow}>
                            <SkillChip skill={skillName} tone="learning" />
                            <Text style={styles.mutedText}>With {partnerName}</Text>
                          </View>
                          <Text style={styles.mutedText}>
                            Completed {formatDate(milestone.completedAt ?? milestone.dueDate)}
                          </Text>
                        </View>
                      ))}
                  </View>
                ) : (
                  <EmptyState>No milestones have been completed yet.</EmptyState>
                )}
              </View>

              <View style={styles.panel}>
                <View style={styles.panelHeading}>
                  <Text style={styles.panelTitle}>Learning history</Text>
                  <Text style={styles.mutedText}>{data.history.length} activities</Text>
                </View>
                {data.history.length > 0 ? (
                  <View style={styles.itemList}>
                    {data.history.map((activity) => (
                      <View key={activity.id} style={styles.itemCard}>
                        <View style={styles.itemHeading}>
                          <Text style={styles.itemTitle}>{activity.title}</Text>
                          <Text style={styles.activityType}>{activity.type}</Text>
                        </View>
                        <Text style={styles.bodyText}>{activity.description}</Text>
                        <View style={styles.metaRow}>
                          <SkillChip skill={activity.skillName} tone="learning" />
                          <Text style={styles.mutedText}>With {activity.partnerName}</Text>
                        </View>
                        <Text style={styles.mutedText}>{formatDate(activity.date)}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <EmptyState>No completed learning activities are available yet.</EmptyState>
                )}
              </View>

              <View style={styles.panel}>
                <View style={styles.panelHeading}>
                  <Text style={styles.panelTitle}>Task progress</Text>
                  <Text style={styles.mutedText}>
                    {pendingTasks} pending · {submittedTasks} submitted · {completedTasks} completed
                    {inProgressTasks > 0 ? ` · ${inProgressTasks} in progress` : ''}
                  </Text>
                </View>
                {data.tasks.length > 0 ? (
                  <View style={styles.itemList}>
                    {data.tasks.map(({ task, skillName, partnerName }) => {
                      const status = getTaskStatus(task);

                      return (
                        <View key={task.id} style={styles.itemCard}>
                          <View style={styles.itemHeading}>
                            <Text style={styles.itemTitle}>{task.title}</Text>
                            <Text style={[styles.statusBadge, statusStyle(status)]}>{status}</Text>
                          </View>
                          <Text style={styles.bodyText}>{task.description}</Text>
                          <View style={styles.metaRow}>
                            <SkillChip skill={skillName} tone="learning" />
                            <Text style={styles.mutedText}>With {partnerName}</Text>
                          </View>
                          {task.submittedText ? (
                            <View style={styles.submissionCard}>
                              <Text style={styles.submissionTitle}>Submitted note</Text>
                              <Text style={styles.bodyText}>{task.submittedText}</Text>
                              {task.submittedAt ? (
                                <Text style={styles.mutedText}>
                                  Submitted {formatDate(task.submittedAt)}
                                </Text>
                              ) : null}
                            </View>
                          ) : null}
                          {task.status === 'done' && task.completedAt ? (
                            <Text style={styles.mutedText}>
                              Completed {formatDate(task.completedAt)}
                            </Text>
                          ) : null}
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <EmptyState>No practical tasks have been assigned yet.</EmptyState>
                )}
              </View>

              <View style={styles.panel}>
                <View style={styles.panelHeading}>
                  <Text style={styles.panelTitle}>Received feedback</Text>
                  <Text style={styles.mutedText}>{data.receivedFeedback.length} notes</Text>
                </View>
                {data.receivedFeedback.length > 0 ? (
                  <View style={styles.itemList}>
                    {data.receivedFeedback.map(({ feedback: note, partnerName, skillName }) => (
                      <View key={note.id} style={styles.feedbackCard}>
                        <Text style={styles.itemTitle}>From {partnerName}</Text>
                        <Text style={styles.bodyText}>{note.comment}</Text>
                        {skillName ? (
                          <View style={styles.metaRow}>
                            <SkillChip skill={skillName} tone="learning" />
                          </View>
                        ) : null}
                        <Text style={styles.mutedText}>{formatDate(note.createdAt)}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <EmptyState>No feedback has been received yet.</EmptyState>
                )}
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Platform.OS === 'web' ? Spacing.six : Spacing.three,
  },
  content: {
    width: '100%',
    maxWidth: 760,
    gap: Spacing.three,
  },
  heroCard: {
    gap: Spacing.two,
    padding: Spacing.four,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.primary,
  },
  eyebrow: {
    color: Colors.light.onPrimary,
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.85,
  },
  userName: {
    color: Colors.light.onPrimary,
    fontSize: 24,
    fontWeight: '700',
  },
  summaryText: {
    color: Colors.light.onPrimary,
    fontSize: 14,
    lineHeight: 21,
    opacity: 0.95,
  },
  panel: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.backgroundElement,
  },
  panelHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  panelTitle: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '700',
  },
  progressValue: {
    color: Colors.light.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  progressTrack: {
    height: 10,
    overflow: 'hidden',
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundSelected,
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.primary,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  metricCard: {
    flexGrow: 1,
    flexBasis: '45%',
    minWidth: 130,
    gap: Spacing.one,
    padding: Spacing.three,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.background,
  },
  metricValue: {
    color: Colors.light.primary,
    fontSize: 22,
    fontWeight: '700',
  },
  metricLabel: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
  },
  metricDetail: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  itemList: {
    gap: Spacing.two,
  },
  itemCard: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.backgroundElement,
  },
  itemHeading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  itemTitle: {
    flex: 1,
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '700',
  },
  activityType: {
    color: Colors.light.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  bodyText: {
    color: Colors.light.text,
    fontSize: 14,
    lineHeight: 21,
  },
  mutedText: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.two,
  },
  statusBadge: {
    overflow: 'hidden',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    fontSize: 12,
    fontWeight: '700',
  },
  completedBadge: {
    color: Colors.light.success,
    backgroundColor: '#F0FDF4',
  },
  submittedBadge: {
    color: Colors.light.primary,
    backgroundColor: Colors.light.backgroundSelected,
  },
  inProgressBadge: {
    color: Colors.light.warning,
    backgroundColor: '#FFFBEB',
  },
  pendingBadge: {
    color: Colors.light.textSecondary,
    backgroundColor: Colors.light.background,
  },
  submissionCard: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.backgroundSelected,
  },
  submissionTitle: {
    color: Colors.light.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  feedbackCard: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.background,
  },
  emptyState: {
    padding: Spacing.three,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.background,
  },
  stateCard: {
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.five,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.backgroundElement,
  },
  stateTitle: {
    color: Colors.light.text,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
});
