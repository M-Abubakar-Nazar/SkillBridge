import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { Skill } from '@/types';

export interface SkillChipProps {
  skill: Skill | string;
  level?: string;
}

export function SkillChip({ skill, level }: SkillChipProps) {
  const label = typeof skill === 'string' ? skill : skill.name;
  const skillLevel = level ?? (typeof skill === 'string' ? undefined : skill.level);

  return (
    <View
      accessibilityLabel={skillLevel ? `${label}, ${skillLevel}` : label}
      accessibilityRole="text"
      style={styles.chip}>
      <Text style={styles.label}>{label}</Text>
      {skillLevel ? <Text style={styles.level}>{skillLevel}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundSelected,
  },
  label: {
    color: Colors.light.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  level: {
    color: Colors.light.textSecondary,
    fontSize: 11,
    textTransform: 'capitalize',
  },
});
