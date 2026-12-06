import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Skill } from '@/types';

export interface SkillChipProps {
  skill: Skill | string;
  level?: string;
  selected?: boolean;
  onPress?: () => void;
  tone?: 'default' | 'teaching' | 'learning';
}

export function SkillChip({
  skill,
  level,
  selected = false,
  onPress,
  tone = 'default',
}: SkillChipProps) {
  const label = typeof skill === 'string' ? skill : skill.name;
  const skillLevel = level ?? (typeof skill === 'string' ? undefined : skill.level);
  const toneChipStyle =
    tone === 'teaching'
      ? styles.teachingChip
      : tone === 'learning'
        ? styles.learningChip
        : undefined;
  const toneLabelStyle =
    tone === 'teaching'
      ? styles.teachingLabel
      : tone === 'learning'
        ? styles.learningLabel
        : undefined;

  return (
    <Pressable
      accessibilityLabel={skillLevel ? `${label}, ${skillLevel}` : label}
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked: selected } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        toneChipStyle,
        selected && styles.selectedChip,
        pressed && onPress && styles.pressed,
      ]}>
      <Text style={[styles.label, toneLabelStyle, selected && styles.selectedLabel]}>{label}</Text>
      {skillLevel ? (
        <Text style={[styles.level, toneLabelStyle, selected && styles.selectedLabel]}>
          {skillLevel}
        </Text>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundSelected,
  },
  selectedChip: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primary,
  },
  teachingChip: {
    borderColor: '#BBF7D0',
    backgroundColor: '#F0FDF4',
  },
  learningChip: {
    borderColor: '#DDD6FE',
    backgroundColor: '#F5F3FF',
  },
  label: {
    color: Colors.light.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  teachingLabel: {
    color: '#15803D',
  },
  learningLabel: {
    color: '#6D28D9',
  },
  selectedLabel: {
    color: Colors.light.onPrimary,
  },
  level: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    textTransform: 'capitalize',
  },
  pressed: {
    opacity: 0.75,
  },
});
