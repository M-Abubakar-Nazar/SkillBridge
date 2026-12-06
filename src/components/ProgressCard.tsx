import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import type { LearningPlan } from '@/types';

export interface ProgressCardProps {
  plan: Pick<LearningPlan, 'title' | 'progressPercent' | 'targetDate'>;
  style?: StyleProp<ViewStyle>;
}

export function ProgressCard({ plan, style }: ProgressCardProps) {
  const progress = Math.max(0, Math.min(100, plan.progressPercent));

  return (
    <View style={[styles.card, style]}>
      <View style={styles.heading}>
        <Text style={styles.title}>{plan.title}</Text>
        <Text style={styles.percentage}>{progress}%</Text>
      </View>
      <View
        accessibilityLabel={`Progress ${progress}%`}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: 100, now: progress }}
        style={styles.track}>
        <View style={[styles.fill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.target}>Target date: {plan.targetDate}</Text>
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
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  title: {
    flex: 1,
    color: Colors.light.text,
    fontSize: 16,
    fontWeight: '700',
  },
  percentage: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  track: {
    height: 8,
    overflow: 'hidden',
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.backgroundSelected,
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.light.primary,
  },
  target: {
    color: Colors.light.textSecondary,
    fontSize: 12,
  },
});
