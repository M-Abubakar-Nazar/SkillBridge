import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { ProgressCard } from '@/components/ProgressCard';
import { SkillChip } from '@/components/SkillChip';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { mockSkillBridgeServices } from '@/services';
import type {
  Feedback,
  LearningPlan,
  Milestone,
  Session,
  SessionMode,
  Skill,
  SkillBridgeTask,
  User,
} from '@/types';

interface WorkspaceData {
  plan: LearningPlan;
  learner: User;
  partner: User;
  learningSkill: Skill;
  reciprocalSkill?: Skill;
  milestones: Milestone[];
  sessions: Session[];
  tasks: SkillBridgeTask[];
  feedback: Feedback[];
}

type LoadState =
  | { status: 'loading'; planId?: string }
  | { status: 'not-found'; planId?: string }
  | { status: 'error'; planId?: string; message: string }
  | { status: 'loaded'; planId: string; data: WorkspaceData };

interface SessionDraft {
  date: string;
  time: string;
  mode: SessionMode;
  location: string;
}

interface SessionDraftState {
  planId: string;
  fields: SessionDraft;
}

interface TaskWork {
  draft: string;
  submittedText?: string;
}

const sessionModes: SessionMode[] = ['Online', 'Offline'];

async function loadWorkspace(planId?: string): Promise<WorkspaceData | undefined> {
  if (!planId) return undefined;

  const plan = await mockSkillBridgeServices.learningPlans.getById(planId);
  if (!plan) return undefined;

  const [users, skills, milestones, sessions, tasks, feedback] = await Promise.all([
    mockSkillBridgeServices.users.list(),
    mockSkillBridgeServices.skills.list(),
    mockSkillBridgeServices.milestones.list(),
    mockSkillBridgeServices.sessions.list(),
    mockSkillBridgeServices.tasks.list(),
    mockSkillBridgeServices.feedback.list(),
  ]);

  const learner = users.find((user) => user.id === plan.learnerId);
  const partner = users.find((user) => user.id === plan.partnerId);
  const skillById = new Map(skills.map((skill) => [skill.id, skill]));
  const learningSkill = skillById.get(plan.skillId);

  if (!learner || !partner || !learningSkill) return undefined;

  const reciprocalSkillId = learner.skillsToTeach.find((skillId) =>
    partner.skillsToLearn.includes(skillId),
  );
  const sessionIds = new Set(
    sessions
      .filter((session) => session.learningPlanId === plan.id)
      .map((session) => session.id),
  );

  return {
    plan,
    learner,
    partner,
    learningSkill,
    reciprocalSkill: reciprocalSkillId ? skillById.get(reciprocalSkillId) : undefined,
    milestones: milestones.filter((milestone) => milestone.learningPlanId === plan.id),
    sessions: sessions.filter((session) => sessionIds.has(session.id)),
    tasks: tasks.filter((task) => task.learningPlanId === plan.id),
    feedback: feedback.filter(
      (note) =>
        note.authorId === partner.id &&
        note.recipientId === learner.id &&
        sessionIds.has(note.sessionId),
    ),
  };
}

function getLoadErrorMessage(error: unknown) {
  return error instanceof Error
    ? `Could not load this learning workspace: ${error.message}`
    : 'Could not load this learning workspace. Please try again.';
}

function getSessionDraft(session?: Session): SessionDraft {
  if (!session) {
    return { date: '', time: '', mode: 'Online', location: '' };
  }

  const scheduledAt = new Date(session.scheduledAt);
  if (Number.isNaN(scheduledAt.getTime())) {
    return {
      date: '',
      time: '',
      mode: session.mode ?? 'Online',
      location: session.location,
    };
  }

  const pad = (value: number) => String(value).padStart(2, '0');
  return {
    date: `${scheduledAt.getFullYear()}-${pad(scheduledAt.getMonth() + 1)}-${pad(
      scheduledAt.getDate(),
    )}`,
    time: `${pad(scheduledAt.getHours())}:${pad(scheduledAt.getMinutes())}`,
    mode: session.mode ?? 'Online',
    location: session.location,
  };
}

function isValidDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function isValidTime(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

function formatSessionDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Schedule not set';

  return `${date.toLocaleDateString()} at ${date.toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  })}`;
}

function milestoneLabel(status: Milestone['status']) {
  if (status === 'completed') return 'Completed';
  if (status === 'in_progress') return 'In Progress';
  return 'Pending';
}

function taskStatusLabel(status: SkillBridgeTask['status']) {
  if (status === 'done') return 'Completed';
  if (status === 'submitted') return 'Submitted';
  if (status === 'in_progress') return 'In Progress';
  return 'Pending';
}

export default function LearningWorkspaceScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const planId = typeof id === 'string' ? id : undefined;
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);
  const [sessionDraftState, setSessionDraftState] = useState<SessionDraftState>();
  const [sessionErrors, setSessionErrors] = useState<Partial<Record<keyof SessionDraft, string>>>(
    {},
  );
  const [sessionSaveMessage, setSessionSaveMessage] = useState<string>();
  const [taskWork, setTaskWork] = useState<Record<string, TaskWork>>({});
  const [taskErrors, setTaskErrors] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    let isMounted = true;

    loadWorkspace(planId)
      .then((data) => {
        if (!isMounted) return;
        setLoadState(
          data && planId
            ? { status: 'loaded', planId, data }
            : { status: 'not-found', planId },
        );
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setLoadState({
            status: 'error',
            planId,
            message: getLoadErrorMessage(error),
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [planId, retryCount]);

  const routeState: LoadState =
    loadState.planId === planId ? loadState : { status: 'loading', planId };
  const workspace = routeState.status === 'loaded' ? routeState.data : undefined;
  const upcomingSession = workspace
    ? workspace.sessions
        .filter((session) => session.status === 'scheduled')
        .sort((first, second) => first.scheduledAt.localeCompare(second.scheduledAt))[0]
    : undefined;
  const defaultSessionDraft = getSessionDraft(upcomingSession);
  const sessionDraft =
    workspace && sessionDraftState?.planId === workspace.plan.id
      ? sessionDraftState.fields
      : defaultSessionDraft;
  const completedMilestones =
    workspace?.milestones.filter((milestone) => milestone.status === 'completed').length ?? 0;
  const progressPercent = workspace
    ? workspace.milestones.length > 0
      ? Math.round((completedMilestones / workspace.milestones.length) * 100)
      : workspace.plan.progressPercent
    : 0;

  function retryLoad() {
    setLoadState({ status: 'loading', planId });
    setRetryCount((count) => count + 1);
  }

  function markMilestoneComplete(milestoneId: string) {
    setLoadState((current) => {
      if (current.status !== 'loaded' || current.planId !== planId) return current;

      return {
        ...current,
        data: {
          ...current.data,
          milestones: current.data.milestones.map((milestone) =>
            milestone.id === milestoneId
              ? { ...milestone, status: 'completed', completedAt: new Date().toISOString() }
              : milestone,
          ),
        },
      };
    });
  }

  function updateSessionDraft(patch: Partial<SessionDraft>) {
    if (!workspace) return;

    setSessionDraftState((current) => ({
      planId: workspace.plan.id,
      fields: {
        ...(current?.planId === workspace.plan.id ? current.fields : defaultSessionDraft),
        ...patch,
      },
    }));
    setSessionErrors((current) => ({
      ...current,
      ...Object.keys(patch).reduce<Partial<Record<keyof SessionDraft, string>>>(
        (cleared, key) => ({ ...cleared, [key]: undefined }),
        {},
      ),
    }));
    setSessionSaveMessage(undefined);
  }

  function saveSession() {
    if (!workspace) return;

    const nextErrors: Partial<Record<keyof SessionDraft, string>> = {
      date: isValidDate(sessionDraft.date) ? undefined : 'Enter a valid date (YYYY-MM-DD).',
      time: isValidTime(sessionDraft.time) ? undefined : 'Enter a valid time (HH:MM).',
      location: sessionDraft.location.trim()
        ? undefined
        : 'Enter a meeting location or external link.',
    };
    setSessionErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    const scheduledAt = new Date(`${sessionDraft.date}T${sessionDraft.time}:00`).toISOString();
    const sessionId = upcomingSession?.id ?? `session-local-${workspace.plan.id}`;
    const updatedSession: Session = {
      id: sessionId,
      learningPlanId: workspace.plan.id,
      partnerId: workspace.partner.id,
      scheduledAt,
      durationMinutes: upcomingSession?.durationMinutes ?? 45,
      status: 'scheduled',
      mode: sessionDraft.mode,
      location: sessionDraft.location.trim(),
    };

    setLoadState((current) => {
      if (current.status !== 'loaded' || current.planId !== workspace.plan.id) return current;

      const sessions = [
        ...current.data.sessions.filter((session) => session.id !== sessionId),
        updatedSession,
      ];
      const sessionIds = current.data.plan.sessionIds.includes(sessionId)
        ? current.data.plan.sessionIds
        : [...current.data.plan.sessionIds, sessionId];

      return {
        ...current,
        data: {
          ...current.data,
          plan: { ...current.data.plan, sessionIds },
          sessions,
        },
      };
    });
    setSessionDraftState(undefined);
    setSessionSaveMessage('Session details updated locally.');
  }

  function updateTaskDraft(taskId: string, value: string) {
    setTaskWork((current) => ({
      ...current,
      [taskId]: { ...current[taskId], draft: value },
    }));
    setTaskErrors((current) => ({ ...current, [taskId]: undefined }));
  }

  function submitTaskWork(taskId: string) {
    const submittedText = taskWork[taskId]?.draft.trim() ?? '';
    if (!submittedText) {
      setTaskErrors((current) => ({ ...current, [taskId]: 'Write a short update before submitting.' }));
      return;
    }

    setTaskWork((current) => ({
      ...current,
      [taskId]: { ...current[taskId], draft: current[taskId]?.draft ?? '', submittedText },
    }));
    setTaskErrors((current) => ({ ...current, [taskId]: undefined }));
  }

  function goToDiscover() {
    router.replace('/(tabs)/home');
  }

  function goToPortfolio() {
    if (!workspace) return;

    router.push({
      pathname: '/portfolio',
      params: { userId: workspace.learner.id, planId: workspace.plan.id },
    });
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <AppHeader
            actionLabel={workspace ? 'Progress Portfolio' : undefined}
            backLabel="Back to Discover"
            onActionPress={goToPortfolio}
            onBackPress={goToDiscover}
            subtitle="Plan your next steps, sessions, and practice work."
            title="Learning Workspace"
          />

          {routeState.status === 'loading' ? (
            <View accessibilityRole="progressbar" style={styles.stateCard}>
              <ActivityIndicator color={Colors.light.primary} size="large" />
              <Text style={styles.stateTitle}>Loading learning plan...</Text>
            </View>
          ) : routeState.status === 'error' ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>Learning workspace unavailable</Text>
              <Text style={styles.mutedText}>{routeState.message}</Text>
              <Button onPress={retryLoad} title="Try again" />
            </View>
          ) : routeState.status === 'not-found' || !workspace ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>Learning plan not found</Text>
              <Text style={styles.mutedText}>
                This plan is not available in the current demo data.
              </Text>
              <Button onPress={goToDiscover} title="Back to Discover" variant="secondary" />
            </View>
          ) : (
            <>
              <View style={styles.overviewCard}>
                <Text style={styles.partnerName}>Learning with {workspace.partner.displayName}</Text>
                <Text style={styles.exchangeLabel}>Skill exchange</Text>
                <View style={styles.skillList}>
                  <SkillChip
                    skill={`Learning: ${workspace.learningSkill.name}`}
                    tone="learning"
                  />
                  {workspace.reciprocalSkill ? (
                    <SkillChip
                      skill={`Sharing: ${workspace.reciprocalSkill.name}`}
                      tone="teaching"
                    />
                  ) : null}
                </View>
                <View style={styles.planDescription}>
                  <Text style={styles.planTitle}>{workspace.plan.title}</Text>
                  <Text style={styles.bodyText}>{workspace.plan.description}</Text>
                  <Text style={styles.targetDate}>
                    Target date: {formatDate(workspace.plan.targetDate)}
                  </Text>
                </View>
              </View>

              <ProgressCard
                plan={{ ...workspace.plan, progressPercent }}
                style={styles.progressCard}
              />

              <View style={styles.panel}>
                <View style={styles.panelHeading}>
                  <Text style={styles.panelTitle}>Goals and milestones</Text>
                  <Text style={styles.mutedText}>
                    {completedMilestones} of {workspace.milestones.length} completed
                  </Text>
                </View>
                {workspace.milestones.length > 0 ? (
                  <View style={styles.itemList}>
                    {workspace.milestones.map((milestone) => (
                      <View key={milestone.id} style={styles.itemCard}>
                        <View style={styles.itemHeading}>
                          <Text style={styles.itemTitle}>{milestone.title}</Text>
                          <View
                            style={[
                              styles.statusBadge,
                              milestone.status === 'completed'
                                ? styles.completedBadge
                                : milestone.status === 'in_progress'
                                  ? styles.inProgressBadge
                                  : styles.pendingBadge,
                            ]}>
                            <Text
                              style={[
                                styles.statusText,
                                milestone.status === 'completed'
                                  ? styles.completedText
                                  : milestone.status === 'in_progress'
                                    ? styles.inProgressText
                                    : styles.pendingText,
                              ]}>
                              {milestoneLabel(milestone.status)}
                            </Text>
                          </View>
                        </View>
                        <Text style={styles.bodyText}>{milestone.description}</Text>
                        <Text style={styles.mutedText}>Due {formatDate(milestone.dueDate)}</Text>
                        {milestone.status !== 'completed' ? (
                          <Button
                            onPress={() => markMilestoneComplete(milestone.id)}
                            style={styles.inlineButton}
                            title="Mark completed"
                            variant="secondary"
                          />
                        ) : null}
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.mutedText}>No milestones have been added to this plan yet.</Text>
                )}
              </View>

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Session management</Text>
                {upcomingSession ? (
                  <View style={styles.sessionSummary}>
                    <Text style={styles.itemTitle}>Upcoming session</Text>
                    <Text style={styles.bodyText}>
                      {formatSessionDateTime(upcomingSession.scheduledAt)}
                    </Text>
                    <Text style={styles.bodyText}>
                      {upcomingSession.mode ?? 'Online'} · {upcomingSession.location}
                    </Text>
                    <Text style={styles.mutedText}>
                      {upcomingSession.durationMinutes} minutes with {workspace.partner.displayName}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.mutedText}>
                    No upcoming session yet. Add one using the details below.
                  </Text>
                )}

                <Input
                  error={sessionErrors.date}
                  label="Session date (YYYY-MM-DD)"
                  onChangeText={(date) => updateSessionDraft({ date })}
                  placeholder="2026-12-15"
                  value={sessionDraft.date}
                />
                <Input
                  error={sessionErrors.time}
                  label="Session time (24-hour HH:MM)"
                  onChangeText={(time) => updateSessionDraft({ time })}
                  placeholder="14:30"
                  value={sessionDraft.time}
                />
                <View style={styles.section}>
                  <Text style={styles.fieldLabel}>Session mode</Text>
                  <View style={styles.skillList}>
                    {sessionModes.map((mode) => (
                      <SkillChip
                        key={mode}
                        onPress={() => updateSessionDraft({ mode })}
                        selected={sessionDraft.mode === mode}
                        skill={mode}
                      />
                    ))}
                  </View>
                </View>
                <Input
                  error={sessionErrors.location}
                  label="Meeting location or external link"
                  onChangeText={(location) => updateSessionDraft({ location })}
                  placeholder="e.g. Student commons or meeting link"
                  value={sessionDraft.location}
                />
                {sessionSaveMessage ? (
                  <Text accessibilityRole="alert" style={styles.successText}>
                    {sessionSaveMessage}
                  </Text>
                ) : null}
                <Button
                  onPress={saveSession}
                  title={upcomingSession ? 'Update session details' : 'Add session'}
                  variant="secondary"
                />
              </View>

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Practical tasks</Text>
                {workspace.tasks.length > 0 ? (
                  <View style={styles.itemList}>
                    {workspace.tasks.map((task) => {
                      const work = taskWork[task.id] ?? {
                        draft: task.submittedText ?? '',
                        submittedText: task.submittedText,
                      };

                      return (
                        <View key={task.id} style={styles.itemCard}>
                          <View style={styles.itemHeading}>
                            <Text style={styles.itemTitle}>{task.title}</Text>
                            <View style={styles.statusBadge}>
                              <Text style={styles.statusText}>{taskStatusLabel(task.status)}</Text>
                            </View>
                          </View>
                          <Text style={styles.bodyText}>{task.description}</Text>
                          <Text style={styles.mutedText}>Due {formatDate(task.dueDate)}</Text>
                          <Input
                            error={taskErrors[task.id]}
                            label="Your work or progress update"
                            maxLength={600}
                            multiline
                            numberOfLines={4}
                            onChangeText={(value) => updateTaskDraft(task.id, value)}
                            placeholder="Write a short text update..."
                            style={styles.taskInput}
                            value={work.draft}
                          />
                          {work.submittedText ? (
                            <View style={styles.submissionCard}>
                              <Text style={styles.submissionTitle}>Submitted work</Text>
                              <Text style={styles.bodyText}>{work.submittedText}</Text>
                              <Text style={styles.successText}>Submission status: Submitted</Text>
                            </View>
                          ) : (
                            <Text style={styles.mutedText}>Submission status: Not submitted</Text>
                          )}
                          <Button
                            onPress={() => submitTaskWork(task.id)}
                            style={styles.inlineButton}
                            title={work.submittedText ? 'Update submission' : 'Submit work'}
                          />
                        </View>
                      );
                    })}
                  </View>
                ) : (
                  <Text style={styles.mutedText}>No practical tasks are assigned yet.</Text>
                )}
              </View>

              <View style={styles.panel}>
                <Text style={styles.panelTitle}>Feedback from {workspace.partner.displayName}</Text>
                {workspace.feedback.length > 0 ? (
                  <View style={styles.itemList}>
                    {workspace.feedback.map((note) => (
                      <View key={note.id} style={styles.feedbackCard}>
                        <Text style={styles.bodyText}>{note.comment}</Text>
                        <Text style={styles.mutedText}>
                          {formatDate(note.createdAt.slice(0, 10))}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.mutedText}>No feedback notes yet.</Text>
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
    paddingVertical: Spacing.three,
  },
  content: {
    width: '100%',
    maxWidth: 680,
    gap: Spacing.three,
  },
  overviewCard: {
    gap: Spacing.three,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.backgroundElement,
  },
  partnerName: {
    color: Colors.light.text,
    fontSize: 20,
    fontWeight: '700',
  },
  exchangeLabel: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  planDescription: {
    gap: Spacing.two,
    paddingTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  planTitle: {
    color: Colors.light.text,
    fontSize: 17,
    fontWeight: '700',
  },
  targetDate: {
    color: Colors.light.textSecondary,
    fontSize: 12,
  },
  progressCard: {
    borderColor: Colors.light.border,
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
    gap: Spacing.one,
  },
  panelTitle: {
    color: Colors.light.text,
    fontSize: 17,
    fontWeight: '700',
  },
  itemList: {
    gap: Spacing.three,
  },
  itemCard: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.background,
  },
  itemHeading: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  itemTitle: {
    flex: 1,
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '700',
  },
  statusBadge: {
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundSelected,
  },
  statusText: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  completedBadge: {
    backgroundColor: '#F0FDF4',
  },
  completedText: {
    color: Colors.light.success,
  },
  inProgressBadge: {
    backgroundColor: Colors.light.backgroundSelected,
  },
  inProgressText: {
    color: Colors.light.primary,
  },
  pendingBadge: {
    backgroundColor: '#FFFBEB',
  },
  pendingText: {
    color: Colors.light.warning,
  },
  bodyText: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  mutedText: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  inlineButton: {
    alignSelf: 'flex-start',
  },
  sessionSummary: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.background,
  },
  section: {
    gap: Spacing.two,
  },
  fieldLabel: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
  },
  skillList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  taskInput: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  submissionCard: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.backgroundSelected,
  },
  submissionTitle: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '700',
  },
  successText: {
    color: Colors.light.success,
    fontSize: 13,
    lineHeight: 19,
  },
  feedbackCard: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderLeftWidth: 3,
    borderLeftColor: Colors.light.primary,
    borderRadius: Radius.small,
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
