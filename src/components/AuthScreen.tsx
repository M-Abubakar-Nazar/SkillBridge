import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';

import { Colors, Radius, Spacing } from '@/constants/theme';

interface AuthScreenProps {
  children: ReactNode;
}

export function AuthScreen({ children }: AuthScreenProps) {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={
          Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined
        }
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.brand}>
              <View style={styles.brandIcon}>
                <SymbolView
                  name={{ ios: 'arrow.left.arrow.right', android: 'swap_horiz', web: 'swap_horiz' }}
                  size={24}
                  tintColor={Colors.light.onPrimary}
                />
              </View>
              <View>
                <Text style={styles.brandName}>SkillBridge</Text>
                <Text style={styles.brandCaption}>Share what you know. Learn what you love.</Text>
              </View>
            </View>
            {children}
            <Text style={styles.footerNote}>A community built on learning together.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
  },
  content: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    gap: Spacing.four,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginBottom: Spacing.two,
  },
  brandIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.large,
    backgroundColor: Colors.light.primary,
  },
  brandName: {
    color: Colors.light.text,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  brandCaption: {
    marginTop: Spacing.one,
    color: Colors.light.textSecondary,
    fontSize: 12,
  },
  footerNote: {
    color: Colors.light.textSecondary,
    fontSize: 12,
    textAlign: 'center',
  },
});
