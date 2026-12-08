import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { PartnerCard } from '@/components/PartnerCard';
import { SkillChip } from '@/components/SkillChip';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { mockRecommendations } from '@/data/mock';
import { mockSkillBridgeServices } from '@/services';
import type { Skill, User } from '@/types';

async function fetchDiscoverData() {
  return Promise.all([
    mockSkillBridgeServices.users.list(),
    mockSkillBridgeServices.skills.list(),
  ]);
}

function getLoadErrorMessage(error: unknown) {
  return error instanceof Error
    ? `Could not load recommendations: ${error.message}`
    : 'Could not load recommendations. Please try again.';
}

export default function DiscoverScreen() {
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string>();

  const retryLoad = useCallback(async () => {
    setIsLoading(true);
    setLoadError(undefined);

    try {
      const [loadedUsers, loadedSkills] = await fetchDiscoverData();
      setUsers([...loadedUsers]);
      setSkills([...loadedSkills]);
    } catch (error) {
      setLoadError(getLoadErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    fetchDiscoverData()
      .then(([loadedUsers, loadedSkills]) => {
        if (isMounted) {
          setUsers([...loadedUsers]);
          setSkills([...loadedSkills]);
        }
      })
      .catch((error: unknown) => {
        if (isMounted) setLoadError(getLoadErrorMessage(error));
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const categories = useMemo(
    () => ['All', ...new Set(skills.map((skill) => skill.category))],
    [skills],
  );

  const visiblePartners = useMemo(() => {
    const skillById = new Map(skills.map((skill) => [skill.id, skill]));
    const normalizedSearch = searchText.trim().toLowerCase();

    return mockRecommendations.flatMap((recommendation) => {
      const user = users.find((candidate) => candidate.id === recommendation.partnerId);
      if (!user) return [];

      const teachingSkills = user.skillsToTeach.flatMap((id) => {
        const skill = skillById.get(id);
        return skill ? [skill] : [];
      });
      const learningSkills = user.skillsToLearn.flatMap((id) => {
        const skill = skillById.get(id);
        return skill ? [skill] : [];
      });
      const allSkills = [...teachingSkills, ...learningSkills];
      const searchableText = [
        user.displayName,
        user.bio,
        user.university,
        user.major,
        ...allSkills.flatMap((skill) => [skill.name, skill.category, skill.description]),
      ]
        .join(' ')
        .toLowerCase();
      const matchesSearch = !normalizedSearch || searchableText.includes(normalizedSearch);
      const matchesCategory =
        selectedCategory === 'All' ||
        allSkills.some((skill) => skill.category === selectedCategory);

      if (!matchesSearch || !matchesCategory) return [];

      return [
        {
          user,
          teachingSkills,
          learningSkills,
          compatibilityPercent: recommendation.compatibilityPercent,
          sessionPreference: recommendation.sessionPreference,
        },
      ];
    });
  }, [searchText, selectedCategory, skills, users]);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={
          Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined
        }
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <AppHeader
              subtitle="Find a student to learn with and exchange skills."
              title="Discover"
            />

            <Input
              accessibilityLabel="Search students and skills"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setSearchText}
              placeholder="Search students or skills"
              returnKeyType="search"
              rightAccessory={
                <SymbolView
                  accessible={false}
                  name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
                  size={19}
                  tintColor={Colors.light.textSecondary}
                />
              }
              value={searchText}
            />

            <ScrollView
              contentContainerStyle={styles.categoryList}
              horizontal
              showsHorizontalScrollIndicator={false}>
              {categories.map((category) => (
                <SkillChip
                  key={category}
                  onPress={() => setSelectedCategory(category)}
                  selected={selectedCategory === category}
                  skill={category}
                />
              ))}
            </ScrollView>

            <View style={styles.resultsHeading}>
              <Text style={styles.resultsTitle}>Recommended students</Text>
              {!isLoading && !loadError ? (
                <Text style={styles.resultsCount}>{visiblePartners.length}</Text>
              ) : null}
            </View>

            {isLoading ? (
              <View accessibilityRole="progressbar" style={styles.stateCard}>
                <ActivityIndicator color={Colors.light.primary} size="large" />
                <Text style={styles.stateTitle}>Finding students...</Text>
              </View>
            ) : loadError ? (
              <View style={styles.stateCard}>
                <Text style={styles.stateTitle}>Recommendations unavailable</Text>
                <Text style={styles.stateMessage}>{loadError}</Text>
                <Button onPress={() => void retryLoad()} title="Try again" />
              </View>
            ) : visiblePartners.length === 0 ? (
              <View style={styles.stateCard}>
                <Text style={styles.stateTitle}>No students found</Text>
                <Text style={styles.stateMessage}>
                  Try another name, skill, or category.
                </Text>
                <Button
                  onPress={() => {
                    setSearchText('');
                    setSelectedCategory('All');
                  }}
                  title="Clear search and filters"
                  variant="secondary"
                />
              </View>
            ) : (
              <View style={styles.partnerList}>
                {visiblePartners.map((partner) => (
                  <PartnerCard
                    key={partner.user.id}
                    compatibilityPercent={partner.compatibilityPercent}
                    learningSkills={partner.learningSkills}
                    onViewProfile={() =>
                      router.push({
                        pathname: '/partner/[id]',
                        params: { id: partner.user.id },
                      })
                    }
                    sessionPreference={partner.sessionPreference}
                    teachingSkills={partner.teachingSkills}
                    user={partner.user}
                  />
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  keyboardView: {
    flex: 1,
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
    maxWidth: 620,
    gap: Spacing.three,
  },
  categoryList: {
    gap: Spacing.two,
    paddingVertical: Spacing.one,
  },
  resultsHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.two,
  },
  resultsTitle: {
    color: Colors.light.text,
    fontSize: 18,
    fontWeight: '700',
  },
  resultsCount: {
    color: Colors.light.textSecondary,
    fontSize: 13,
  },
  partnerList: {
    gap: Spacing.three,
    paddingBottom: Spacing.five,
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
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  stateMessage: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
