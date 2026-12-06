import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Skill, User } from '@/types';
import { SkillChip } from './skill-chip';

export interface PartnerCardProps {
  user: User;
  teachingSkills?: readonly Skill[];
  onPress?: () => void;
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

export function PartnerCard({ user, teachingSkills = [], onPress, style }: PartnerCardProps) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed, style]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarLabel}>{getInitials(user.displayName)}</Text>
        </View>
        <View style={styles.identity}>
          <Text style={styles.name}>{user.displayName}</Text>
          <Text style={styles.school}>{user.university}</Text>
        </View>
      </View>
      <Text numberOfLines={2} style={styles.bio}>
        {user.bio}
      </Text>
      {teachingSkills.length > 0 ? (
        <View style={styles.skills}>
          {teachingSkills.slice(0, 3).map((skill) => (
            <SkillChip key={skill.id} skill={skill} />
          ))}
        </View>
      ) : null}
    </Pressable>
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
  bio: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  skills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  pressed: {
    opacity: 0.85,
  },
});
