import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Button } from '@/components/Button';
import { Colors, Radius, Spacing } from '@/constants/theme';
import type { SessionPreference, Skill, User } from '@/types';
import { SkillChip } from './SkillChip';

export interface PartnerCardProps {
  user: User;
  teachingSkills: readonly Skill[];
  learningSkills: readonly Skill[];
  compatibilityPercent: number;
  sessionPreference: SessionPreference;
  onViewProfile: () => void;
  style?: StyleProp<ViewStyle>;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function PartnerCard({
  user,
  teachingSkills,
  learningSkills,
  compatibilityPercent,
  sessionPreference,
  onViewProfile,
  style,
}: PartnerCardProps) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarLabel}>{getInitials(user.displayName)}</Text>
        </View>
        <View style={styles.identity}>
          <Text style={styles.name}>{user.displayName}</Text>
          <Text style={styles.school}>{user.university}</Text>
        </View>
        <View accessibilityLabel={`${compatibilityPercent}% compatibility`} style={styles.matchBadge}>
          <Text style={styles.matchValue}>{compatibilityPercent}%</Text>
          <Text style={styles.matchLabel}>match</Text>
        </View>
      </View>

      <Text numberOfLines={3} style={styles.bio}>
        {user.bio}
      </Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Teaches</Text>
        <View style={styles.skills}>
          {teachingSkills.map((skill) => (
            <SkillChip key={skill.id} skill={skill.name} tone="teaching" />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Wants to learn</Text>
        <View style={styles.skills}>
          {learningSkills.map((skill) => (
            <SkillChip key={skill.id} skill={skill.name} tone="learning" />
          ))}
        </View>
      </View>

      <View style={styles.preference}>
        <Text style={styles.preferenceLabel}>Sessions</Text>
        <Text style={styles.preferenceValue}>{sessionPreference}</Text>
      </View>

      <Button fullWidth onPress={onViewProfile} title="View Profile" />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundSelected,
  },
  avatarLabel: {
    color: Colors.light.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  identity: {
    flex: 1,
    gap: Spacing.one,
  },
  name: {
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
  },
  school: {
    color: Colors.light.textSecondary,
    fontSize: 13,
  },
  matchBadge: {
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.medium,
    backgroundColor: '#EFF6FF',
  },
  matchValue: {
    color: Colors.light.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  matchLabel: {
    color: Colors.light.textSecondary,
    fontSize: 10,
  },
  bio: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    gap: Spacing.two,
  },
  sectionTitle: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '700',
  },
  skills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  preference: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  preferenceLabel: {
    color: Colors.light.textSecondary,
    fontSize: 13,
  },
  preferenceValue: {
    color: Colors.light.text,
    fontSize: 13,
    fontWeight: '600',
  },
});
