import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onActionPress?: () => void;
  backLabel?: string;
  onBackPress?: () => void;
}

export function AppHeader({
  title,
  subtitle,
  actionLabel,
  onActionPress,
  backLabel,
  onBackPress,
}: AppHeaderProps) {
  return (
    <View style={styles.container}>
      {backLabel && onBackPress ? (
        <Pressable accessibilityRole="button" onPress={onBackPress} style={styles.backButton}>
          <Text style={styles.backLabel}>{backLabel}</Text>
        </Pressable>
      ) : null}
      <View style={styles.titleGroup}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {actionLabel && onActionPress ? (
        <Pressable accessibilityRole="button" onPress={onActionPress} style={styles.actionButton}>
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: Spacing.one,
  },
  backLabel: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  titleGroup: {
    gap: Spacing.one,
  },
  title: {
    color: Colors.light.text,
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  actionButton: {
    alignSelf: 'flex-start',
    paddingVertical: Spacing.one,
  },
  actionLabel: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});
