import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/AppHeader';
import { AuthScreen } from '@/components/AuthScreen';
import { Button } from '@/components/Button';
import { Colors, Radius, Spacing } from '@/constants/theme';

export default function DiscoverPlaceholderScreen() {
  const router = useRouter();

  return (
    <AuthScreen>
      <View style={styles.card}>
        <AppHeader
          subtitle="The Discover experience will be built in a later step."
          title="Discover"
        />
        <Text style={styles.message}>
          Profile setup is complete for this demo. Your profile details are not stored yet.
        </Text>
        <Button
          fullWidth
          onPress={() => router.replace('/profile-setup')}
          title="Edit profile"
          variant="secondary"
        />
      </View>
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
    padding: Spacing.three,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: Radius.large,
    backgroundColor: Colors.light.backgroundElement,
  },
  message: {
    color: Colors.light.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    paddingHorizontal: Spacing.three,
  },
});

