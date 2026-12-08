import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/AppHeader';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { SkillChip } from '@/components/SkillChip';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { mockSkills } from '@/data/mock/skills';
import type { SkillLevel } from '@/types';

const proficiencyOptions: SkillLevel[] = ['beginner', 'intermediate', 'advanced'];
const availabilityOptions = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
const sessionPreferences = ['Online', 'Offline', 'Both'] as const;

type SessionPreference = (typeof sessionPreferences)[number];

interface ProfileErrors {
  name?: string;
  bio?: string;
  teachingSkills?: string;
  learningSkills?: string;
  proficiency?: string;
  availability?: string;
  sessionPreference?: string;
}

function FormError({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <Text accessibilityRole="alert" style={styles.error}>
      {message}
    </Text>
  );
}

export default function ProfileSetupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [teachingSkillIds, setTeachingSkillIds] = useState<string[]>([]);
  const [learningSkillIds, setLearningSkillIds] = useState<string[]>([]);
  const [proficiencyBySkill, setProficiencyBySkill] = useState<Partial<Record<string, SkillLevel>>>(
    {},
  );
  const [availability, setAvailability] = useState<string[]>([]);
  const [sessionPreference, setSessionPreference] = useState<SessionPreference>();
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const selectedTeachingSkills = mockSkills.filter((skill) => teachingSkillIds.includes(skill.id));

  function toggleTeachingSkill(skillId: string) {
    const isSelected = teachingSkillIds.includes(skillId);
    setTeachingSkillIds((current) =>
      isSelected ? current.filter((id) => id !== skillId) : [...current, skillId],
    );

    if (isSelected) {
      setProficiencyBySkill((current) => {
        const next = { ...current };
        delete next[skillId];
        return next;
      });
    }

    setErrors((current) => ({ ...current, teachingSkills: undefined, proficiency: undefined }));
  }

  function toggleLearningSkill(skillId: string) {
    setLearningSkillIds((current) =>
      current.includes(skillId)
        ? current.filter((id) => id !== skillId)
        : [...current, skillId],
    );
    setErrors((current) => ({ ...current, learningSkills: undefined }));
  }

  function toggleAvailability(day: string) {
    setAvailability((current) =>
      current.includes(day) ? current.filter((item) => item !== day) : [...current, day],
    );
    setErrors((current) => ({ ...current, availability: undefined }));
  }

  async function handleSaveProfile() {
    const nextErrors: ProfileErrors = {
      name: name.trim() ? undefined : 'Please enter your name.',
      bio: bio.trim() ? undefined : 'Please add a short bio.',
      teachingSkills:
        teachingSkillIds.length > 0 ? undefined : 'Choose at least one skill you can teach.',
      learningSkills:
        learningSkillIds.length > 0 ? undefined : 'Choose at least one skill you want to learn.',
      proficiency: teachingSkillIds.every((id) => proficiencyBySkill[id])
        ? undefined
        : 'Choose a proficiency level for each skill you teach.',
      availability:
        availability.length > 0 ? undefined : 'Select at least one day you are available.',
      sessionPreference: sessionPreference ? undefined : 'Choose a session preference.',
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setIsSaving(true);
    await new Promise<void>((resolve) => setTimeout(resolve, 450));
    router.replace('/(tabs)/home');
  }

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
              subtitle="Tell us what you can share and what you hope to learn."
              title="Set up your profile"
            />

            <View style={styles.formCard}>
              <Input
                autoCapitalize="words"
                autoComplete="name"
                error={errors.name}
                label="Your name"
                maxLength={60}
                onChangeText={(value) => {
                  setName(value);
                  setErrors((current) => ({ ...current, name: undefined }));
                }}
                placeholder="e.g. Alex Morgan"
                textContentType="name"
                value={name}
              />

              <Input
                error={errors.bio}
                label="A little about you"
                maxLength={240}
                multiline
                numberOfLines={4}
                onChangeText={(value) => {
                  setBio(value);
                  setErrors((current) => ({ ...current, bio: undefined }));
                }}
                placeholder="Share a little about yourself and how you like to learn."
                style={styles.bioInput}
                value={bio}
              />

              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>Skills I Teach</Text>
                  <Text style={styles.helper}>Choose one or more</Text>
                </View>
                <View style={styles.chipList}>
                  {mockSkills.map((skill) => (
                    <SkillChip
                      key={skill.id}
                      onPress={() => toggleTeachingSkill(skill.id)}
                      selected={teachingSkillIds.includes(skill.id)}
                      skill={skill.name}
                    />
                  ))}
                </View>
                <FormError message={errors.teachingSkills} />
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>Proficiency</Text>
                  <Text style={styles.helper}>Set a level for each skill you teach</Text>
                </View>
                {selectedTeachingSkills.length > 0 ? (
                  selectedTeachingSkills.map((skill) => (
                    <View key={skill.id} style={styles.proficiencyRow}>
                      <Text style={styles.proficiencySkill}>{skill.name}</Text>
                      <View style={styles.chipList}>
                        {proficiencyOptions.map((level) => (
                          <SkillChip
                            key={level}
                            onPress={() => {
                              setProficiencyBySkill((current) => ({
                                ...current,
                                [skill.id]: level,
                              }));
                              setErrors((current) => ({ ...current, proficiency: undefined }));
                            }}
                            selected={proficiencyBySkill[skill.id] === level}
                            skill={level}
                          />
                        ))}
                      </View>
                    </View>
                  ))
                ) : (
                  <Text style={styles.helper}>Select a teaching skill to choose its level.</Text>
                )}
                <FormError message={errors.proficiency} />
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>Skills I Want to Learn</Text>
                  <Text style={styles.helper}>Choose one or more</Text>
                </View>
                <View style={styles.chipList}>
                  {mockSkills.map((skill) => (
                    <SkillChip
                      key={skill.id}
                      onPress={() => toggleLearningSkill(skill.id)}
                      selected={learningSkillIds.includes(skill.id)}
                      skill={skill.name}
                    />
                  ))}
                </View>
                <FormError message={errors.learningSkills} />
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>Availability</Text>
                  <Text style={styles.helper}>Select the days that work for you</Text>
                </View>
                <View style={styles.chipList}>
                  {availabilityOptions.map((day) => (
                    <SkillChip
                      key={day}
                      onPress={() => toggleAvailability(day)}
                      selected={availability.includes(day)}
                      skill={day}
                    />
                  ))}
                </View>
                <FormError message={errors.availability} />
              </View>

              <View style={styles.section}>
                <View style={styles.sectionHeading}>
                  <Text style={styles.sectionTitle}>Session preference</Text>
                  <Text style={styles.helper}>How would you like to meet?</Text>
                </View>
                <View style={styles.chipList}>
                  {sessionPreferences.map((preference) => (
                    <SkillChip
                      key={preference}
                      onPress={() => {
                        setSessionPreference(preference);
                        setErrors((current) => ({ ...current, sessionPreference: undefined }));
                      }}
                      selected={sessionPreference === preference}
                      skill={preference}
                    />
                  ))}
                </View>
                <FormError message={errors.sessionPreference} />
              </View>

              <Button
                fullWidth
                loading={isSaving}
                onPress={handleSaveProfile}
                title="Save profile"
              />
            </View>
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
    paddingVertical: Spacing.three,
  },
  content: {
    width: '100%',
    maxWidth: 560,
    gap: Spacing.three,
  },
  formCard: {
    gap: Spacing.four,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.backgroundElement,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 18,
    elevation: 2,
  },
  bioInput: {
    minHeight: 104,
    textAlignVertical: 'top',
  },
  section: {
    gap: Spacing.two,
  },
  sectionHeading: {
    gap: Spacing.one,
  },
  sectionTitle: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
  },
  helper: {
    color: Colors.light.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  chipList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  proficiencyRow: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.background,
  },
  proficiencySkill: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
  },
  error: {
    color: Colors.light.danger,
    fontSize: 13,
    lineHeight: 18,
  },
});
