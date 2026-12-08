import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { SkillChip } from '@/components/SkillChip';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { mockLearningPlans, mockRecommendations } from '@/data/mock';
import { mockSkillBridgeServices } from '@/services';
import type { SessionPreference, Skill, User } from '@/types';

interface PartnerProfile {
  user: User;
  teachingSkills: Skill[];
  learningSkills: Skill[];
  compatibilityPercent: number;
  sessionPreference: SessionPreference;
}

type LoadState =
  | { status: 'loading'; partnerId?: string }
  | { status: 'not-found'; partnerId?: string }
  | { status: 'error'; partnerId?: string; message: string }
  | { status: 'loaded'; partnerId: string; profile: PartnerProfile };

async function loadPartnerProfile(partnerId?: string): Promise<PartnerProfile | undefined> {
  if (!partnerId) return undefined;

  const [user, skills] = await Promise.all([
    mockSkillBridgeServices.users.getById(partnerId),
    mockSkillBridgeServices.skills.list(),
  ]);
  const recommendation = mockRecommendations.find((item) => item.partnerId === partnerId);

  if (!user || !recommendation) return undefined;

  const skillById = new Map(skills.map((skill) => [skill.id, skill]));

  return {
    user,
    teachingSkills: user.skillsToTeach.flatMap((id) => {
      const skill = skillById.get(id);
      return skill ? [skill] : [];
    }),
    learningSkills: user.skillsToLearn.flatMap((id) => {
      const skill = skillById.get(id);
      return skill ? [skill] : [];
    }),
    compatibilityPercent: recommendation.compatibilityPercent,
    sessionPreference: recommendation.sessionPreference,
  };
}

function getLoadErrorMessage(error: unknown) {
  return error instanceof Error
    ? `Could not load this partner: ${error.message}`
    : 'Could not load this partner. Please try again.';
}

function SkillSection({
  title,
  skills,
  tone,
  showProficiency = false,
}: {
  title: string;
  skills: readonly Skill[];
  tone: 'teaching' | 'learning';
  showProficiency?: boolean;
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {skills.length > 0 ? (
        <View style={styles.skillList}>
          {skills.map((skill) => (
            <SkillChip
              key={skill.id}
              level={showProficiency ? skill.level : undefined}
              skill={skill.name}
              tone={tone}
            />
          ))}
        </View>
      ) : (
        <Text style={styles.mutedText}>No skills listed.</Text>
      )}
    </View>
  );
}

export default function PartnerDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const partnerId = typeof id === 'string' ? id : undefined;
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' });
  const [retryCount, setRetryCount] = useState(0);
  const [requestState, setRequestState] = useState<
    { partnerId: string; status: 'sending' | 'sent' } | undefined
  >();

  useEffect(() => {
    let isMounted = true;

    loadPartnerProfile(partnerId)
      .then((profile) => {
        if (!isMounted) return;
        setLoadState(
          profile && partnerId
            ? { status: 'loaded', partnerId, profile }
            : { status: 'not-found', partnerId },
        );
      })
      .catch((error: unknown) => {
        if (isMounted) {
          setLoadState({
            status: 'error',
            partnerId,
            message: getLoadErrorMessage(error),
          });
        }
      });

    return () => {
      isMounted = false;
    };
  }, [partnerId, retryCount]);

  const routeState: LoadState =
    loadState.partnerId === partnerId ? loadState : { status: 'loading', partnerId };
  const partner = routeState.status === 'loaded' ? routeState.profile : undefined;
  const learningPlan = partner
    ? mockLearningPlans.find((plan) => plan.partnerId === partner.user.id)
    : undefined;
  const requestIsSending =
    partner !== undefined &&
    requestState?.partnerId === partner.user.id &&
    requestState.status === 'sending';
  const requestIsSent =
    partner !== undefined &&
    requestState?.partnerId === partner.user.id &&
    requestState.status === 'sent';

  async function handleSendRequest() {
    if (!partner || requestIsSending || requestIsSent) return;

    setRequestState({ partnerId: partner.user.id, status: 'sending' });
    await new Promise<void>((resolve) => setTimeout(resolve, 350));
    setRequestState({ partnerId: partner.user.id, status: 'sent' });
  }

  function retryLoad() {
    setLoadState({ status: 'loading', partnerId });
    setRetryCount((count) => count + 1);
  }

  function goToDiscover() {
    router.replace('/(tabs)/home');
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <AppHeader
            backLabel="Back to Discover"
            onBackPress={goToDiscover}
            subtitle="Explore this student's skills and learning interests."
            title="Partner Details"
          />

          {routeState.status === 'loading' ? (
            <View accessibilityRole="progressbar" style={styles.stateCard}>
              <ActivityIndicator color={Colors.light.primary} size="large" />
              <Text style={styles.stateTitle}>Loading partner profile...</Text>
            </View>
          ) : routeState.status === 'error' ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>Partner profile unavailable</Text>
              <Text style={styles.mutedText}>{routeState.message}</Text>
              <Button onPress={retryLoad} title="Try again" />
            </View>
          ) : routeState.status === 'not-found' || !partner ? (
            <View style={styles.stateCard}>
              <Text style={styles.stateTitle}>Partner not found</Text>
              <Text style={styles.mutedText}>
                This partner is not available in the current demo data.
              </Text>
              <Button onPress={goToDiscover} title="Back to Discover" variant="secondary" />
            </View>
          ) : (
            <View style={styles.profileCard}>
              <View style={styles.profileHeader}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {partner.user.displayName
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part.charAt(0).toUpperCase())
                      .join('')}
                  </Text>
                </View>
                <View style={styles.identity}>
                  <Text style={styles.name}>{partner.user.displayName}</Text>
                  <Text style={styles.school}>
                    {partner.user.major} · {partner.user.university}
                  </Text>
                </View>
                <View
                  accessibilityLabel={`${partner.compatibilityPercent}% compatibility`}
                  style={styles.matchBadge}>
                  <Text style={styles.matchValue}>{partner.compatibilityPercent}%</Text>
                  <Text style={styles.matchLabel}>match</Text>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>About</Text>
                <Text style={styles.bio}>{partner.user.bio}</Text>
              </View>

              <SkillSection
                showProficiency
                skills={partner.teachingSkills}
                title="Teaches"
                tone="teaching"
              />
              <SkillSection
                skills={partner.learningSkills}
                title="Wants to Learn"
                tone="learning"
              />

              <View style={styles.preference}>
                <Text style={styles.preferenceLabel}>Session preference</Text>
                <Text style={styles.preferenceValue}>{partner.sessionPreference}</Text>
              </View>

              {requestIsSent ? (
                <View accessibilityRole="alert" style={styles.successCard}>
                  <Text style={styles.successTitle}>Exchange request sent!</Text>
                  <Text style={styles.successMessage}>
                    This is a demo confirmation. No request was saved or sent.
                  </Text>
                </View>
              ) : null}

              <Button
                fullWidth
                loading={requestIsSending}
                disabled={requestIsSent}
                onPress={handleSendRequest}
                title={requestIsSent ? 'Request Sent' : 'Send Exchange Request'}
              />
              {requestIsSent && learningPlan ? (
                <Button
                  fullWidth
                  onPress={() =>
                    router.push({
                      pathname: '/workspace/[id]',
                      params: { id: learningPlan.id },
                    })
                  }
                  title="Open Learning Workspace"
                  variant="secondary"
                />
              ) : null}
            </View>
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
    maxWidth: 620,
    gap: Spacing.three,
  },
  profileCard: {
    gap: Spacing.four,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.backgroundElement,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 2,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundSelected,
  },
  avatarText: {
    color: Colors.light.primary,
    fontSize: 18,
    fontWeight: '700',
  },
  identity: {
    flex: 1,
    gap: Spacing.one,
  },
  name: {
    color: Colors.light.text,
    fontSize: 20,
    fontWeight: '700',
  },
  school: {
    color: Colors.light.textSecondary,
    fontSize: 13,
  },
  matchBadge: {
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.backgroundSelected,
  },
  matchValue: {
    color: Colors.light.primary,
    fontSize: 17,
    fontWeight: '700',
  },
  matchLabel: {
    color: Colors.light.textSecondary,
    fontSize: 11,
  },
  section: {
    gap: Spacing.two,
  },
  sectionTitle: {
    color: Colors.light.text,
    fontSize: 15,
    fontWeight: '700',
  },
  bio: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  skillList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  mutedText: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  preference: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.three,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  preferenceLabel: {
    color: Colors.light.textSecondary,
    fontSize: 14,
  },
  preferenceValue: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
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
  successCard: {
    gap: Spacing.one,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: Radius.medium,
    backgroundColor: '#F0FDF4',
  },
  successTitle: {
    color: Colors.light.success,
    fontSize: 15,
    fontWeight: '700',
  },
  successMessage: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
});
