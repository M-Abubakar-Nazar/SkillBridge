import type { ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
} from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  helperText?: string;
  rightAccessory?: ReactNode;
  style?: StyleProp<TextStyle>;
}

export function Input({
  label,
  error,
  helperText,
  rightAccessory,
  style,
  ...textInputProps
}: InputProps) {
  const supportingText = error ?? helperText;

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View>
        <TextInput
          {...textInputProps}
          accessibilityLabel={textInputProps.accessibilityLabel ?? label}
          accessibilityHint={error ?? helperText ?? textInputProps.accessibilityHint}
          placeholderTextColor={Colors.light.textSecondary}
          style={[
            styles.input,
            rightAccessory ? styles.inputWithAccessory : undefined,
            error ? styles.inputError : undefined,
            style,
          ]}
        />
        {rightAccessory ? <View style={styles.rightAccessory}>{rightAccessory}</View> : null}
      </View>
      {supportingText ? (
        <Text style={[styles.supportingText, error ? styles.errorText : undefined]}>
          {supportingText}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
  label: {
    color: Colors.light.text,
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.backgroundElement,
    color: Colors.light.text,
    fontSize: 16,
  },
  inputError: {
    borderColor: Colors.light.danger,
  },
  inputWithAccessory: {
    paddingRight: 56,
  },
  rightAccessory: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportingText: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    lineHeight: 18,
  },
  errorText: {
    color: Colors.light.danger,
  },
});
