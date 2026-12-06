import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { Colors } from '@/constants/theme';
import { Input, type InputProps } from './Input';

export type PasswordInputProps = Omit<InputProps, 'rightAccessory' | 'secureTextEntry'>;

export function PasswordInput({ style, ...inputProps }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...inputProps}
      secureTextEntry={!visible}
      style={[styles.input, style]}
      rightAccessory={
        <Pressable
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          accessibilityRole="button"
          accessibilityState={{ selected: visible }}
          hitSlop={8}
          onPress={() => setVisible((current) => !current)}>
          <SymbolView
            name={
              visible
                ? { ios: 'eye.slash', android: 'visibility_off', web: 'visibility_off' }
                : { ios: 'eye', android: 'visibility', web: 'visibility' }
            }
            size={20}
            tintColor={Colors.light.textSecondary}
          />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  input: {
    paddingRight: 52,
  },
});
