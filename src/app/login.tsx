import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';

import { AuthScreen } from '@/components/AuthScreen';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { PasswordInput } from '@/components/PasswordInput';
import { Colors, Radius, Spacing } from '@/constants/theme';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string>();
  const [passwordError, setPasswordError] = useState<string>();
  const [resetNotice, setResetNotice] = useState('');

  function handleLogin() {
    const trimmedEmail = email.trim();
    const nextEmailError = !trimmedEmail
      ? 'Enter your email address.'
      : !emailPattern.test(trimmedEmail)
        ? 'Enter a valid email address.'
        : undefined;
    const nextPasswordError = password ? undefined : 'Enter your password.';

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setResetNotice('');

    if (nextEmailError || nextPasswordError) return;

    router.replace('/(tabs)/home');
  }

  function handleForgotPassword() {
    setResetNotice(
      emailPattern.test(email.trim())
        ? 'Password reset is demo-only; no email was sent.'
        : 'Enter your email address above to see reset instructions.',
    );
  }

  return (
    <AuthScreen>
      <View style={styles.card}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>WELCOME BACK</Text>
          <Text style={styles.title}>Log in to SkillBridge</Text>
          <Text style={styles.subtitle}>Pick up where your learning journey left off.</Text>
        </View>

        <View style={styles.fields}>
          <Input
            autoCapitalize="none"
            autoComplete="email"
            error={emailError}
            keyboardType="email-address"
            label="Email address"
            onChangeText={(value) => {
              setEmail(value);
              setEmailError(undefined);
            }}
            rightAccessory={
              <SymbolView
                accessible={false}
                name={{ ios: 'envelope', android: 'mail', web: 'mail' }}
                size={19}
                tintColor={Colors.light.textSecondary}
              />
            }
            returnKeyType="next"
            textContentType="emailAddress"
            value={email}
          />
          <PasswordInput
            autoComplete="current-password"
            error={passwordError}
            label="Password"
            onChangeText={(value) => {
              setPassword(value);
              setPasswordError(undefined);
            }}
            onSubmitEditing={handleLogin}
            returnKeyType="done"
            textContentType="password"
            value={password}
          />
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={handleForgotPassword}
          style={({ pressed }) => [styles.forgotButton, pressed && styles.pressed]}>
          <Text style={styles.forgotText}>Forgot password?</Text>
        </Pressable>

        {resetNotice ? (
          <Text accessibilityRole="alert" style={styles.notice}>
            {resetNotice}
          </Text>
        ) : null}

        <Button fullWidth onPress={handleLogin} title="Log in" />

        <View style={styles.signupPrompt}>
          <Text style={styles.promptText}>New to SkillBridge?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/signup')}
            style={({ pressed }) => pressed && styles.pressed}>
            <Text style={styles.linkText}>Create an account</Text>
          </Pressable>
        </View>
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.four,
    padding: Spacing.four,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.backgroundElement,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
  },
  heading: {
    gap: Spacing.two,
  },
  eyebrow: {
    color: Colors.light.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: Colors.light.text,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  fields: {
    gap: Spacing.three,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    paddingVertical: Spacing.one,
  },
  forgotText: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  notice: {
    padding: Spacing.three,
    borderRadius: Radius.medium,
    backgroundColor: Colors.light.backgroundSelected,
    color: Colors.light.primary,
    fontSize: 13,
    lineHeight: 19,
  },
  signupPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  promptText: {
    color: Colors.light.textSecondary,
    fontSize: 14,
  },
  linkText: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
});
