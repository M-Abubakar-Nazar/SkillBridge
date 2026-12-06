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

export default function SignupScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  function handleSignup() {
    const nextErrors = {
      name: name.trim() ? undefined : 'Enter your name.',
      email: !email.trim()
        ? 'Enter your email address.'
        : !emailPattern.test(email.trim())
          ? 'Enter a valid email address.'
          : undefined,
      password:
        password.length >= 8 ? undefined : 'Use at least 8 characters for your password.',
      confirmPassword:
        confirmPassword && confirmPassword === password
          ? undefined
          : 'Enter the same password again.',
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    router.replace('/profile-setup');
  }

  return (
    <AuthScreen>
      <View style={styles.card}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/login')}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
            size={17}
            tintColor={Colors.light.primary}
          />
          <Text style={styles.backText}>Back to login</Text>
        </Pressable>

        <View style={styles.heading}>
          <Text style={styles.eyebrow}>START LEARNING TOGETHER</Text>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>Meet peers, share your skills, and grow together.</Text>
        </View>

        <View style={styles.fields}>
          <Input
            autoCapitalize="words"
            autoComplete="name"
            error={errors.name}
            label="Full name"
            onChangeText={(value) => {
              setName(value);
              setErrors((current) => ({ ...current, name: undefined }));
            }}
            rightAccessory={
              <SymbolView
                accessible={false}
                name={{ ios: 'person', android: 'person', web: 'person' }}
                size={19}
                tintColor={Colors.light.textSecondary}
              />
            }
            textContentType="name"
            value={name}
          />
          <Input
            autoCapitalize="none"
            autoComplete="email"
            error={errors.email}
            keyboardType="email-address"
            label="Email address"
            onChangeText={(value) => {
              setEmail(value);
              setErrors((current) => ({ ...current, email: undefined }));
            }}
            rightAccessory={
              <SymbolView
                accessible={false}
                name={{ ios: 'envelope', android: 'mail', web: 'mail' }}
                size={19}
                tintColor={Colors.light.textSecondary}
              />
            }
            textContentType="emailAddress"
            value={email}
          />
          <PasswordInput
            autoComplete="new-password"
            error={errors.password}
            label="Password"
            onChangeText={(value) => {
              setPassword(value);
              setErrors((current) => ({ ...current, password: undefined }));
            }}
            textContentType="newPassword"
            value={password}
          />
          <PasswordInput
            autoComplete="new-password"
            error={errors.confirmPassword}
            label="Confirm password"
            onChangeText={(value) => {
              setConfirmPassword(value);
              setErrors((current) => ({ ...current, confirmPassword: undefined }));
            }}
            onSubmitEditing={handleSignup}
            returnKeyType="done"
            textContentType="newPassword"
            value={confirmPassword}
          />
        </View>

        <Button fullWidth onPress={handleSignup} title="Create account" />

        <View style={styles.loginPrompt}>
          <Text style={styles.promptText}>Already have an account?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/login')}
            style={({ pressed }) => pressed && styles.pressed}>
            <Text style={styles.linkText}>Log in</Text>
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
  backButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 36,
  },
  backText: {
    color: Colors.light.primary,
    fontSize: 14,
    fontWeight: '600',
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
  loginPrompt: {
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
