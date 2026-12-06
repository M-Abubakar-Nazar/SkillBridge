import { Pressable, StyleSheet, Text } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Skill } from '@/types';

export interface SkillChipProps {
  skill: Skill | string;
  level?: string;
  selected?: boolean;
  onPress?: () => void;
}

export function SkillChip({ skill, level, selected = false, onPress }: SkillChipProps) {
  const label = typeof skill === 'string' ? skill : skill.name;
  const skillLevel = level ?? (typeof skill === 'string' ? undefined : skill.level);

  return (
    <Pressable
      accessibilityLabel={skillLevel ? `${label}, ${skillLevel}` : label}
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked: selected } : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selectedChip,
        pressed && onPress && styles.pressed,
      ]}>
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
      {skillLevel ? (
        <Text style={[styles.level, selected && styles.selectedLabel]}>{skillLevel}</Text>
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
  label: {
    color: Colors.light.primary,
    fontSize: 13,
    fontWeight: '600',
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
