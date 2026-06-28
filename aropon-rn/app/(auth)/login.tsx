import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AroponLogo } from '@/components/brand/AroponLogo';
import { authErrorMessage } from '@/lib/authErrors';
import { goBackOr } from '@/lib/navigation';
import { signInWithUsername } from '@/lib/supabase';
import { brand, colors, radius, spacing } from '@/constants/theme';

const DEMO_USERNAME = process.env.EXPO_PUBLIC_DEMO_USERNAME ?? '';
const DEMO_PASSWORD = process.env.EXPO_PUBLIC_DEMO_PASSWORD ?? 'demo1234';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (!username.trim()) { setError('ইউজারনেম দিন'); return; }
    if (!password) { setError('পাসওয়ার্ড দিন'); return; }
    setLoading(true);
    setError('');
    const { error: err } = await signInWithUsername(username, password);
    setLoading(false);
    if (err) { setError(authErrorMessage(err.message)); return; }
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Brand header */}
      <LinearGradient
        colors={[brand.darker, brand.primary]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 16 }]}
      >
        <Pressable onPress={() => goBackOr('/(auth)/language')} style={styles.back}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <AroponLogo size={56} />
          <View>
            <Text style={styles.headerTitle}>লগইন</Text>
            <Text style={styles.headerSub}>আপনার দোকানের হিসাবে ফিরে আসুন</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Form card */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.form, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formCard}>
          <Input
            label="ইউজারনেম"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="dokan123"
          />
          <Input
            label="পাসওয়ার্ড"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
            error={error}
          />

          <Button label="লগইন →" onPress={submit} loading={loading} style={styles.submit} />
          {__DEV__ && DEMO_USERNAME ? (
            <Pressable
              style={styles.demoChip}
              onPress={() => {
                setUsername(DEMO_USERNAME);
                setPassword(DEMO_PASSWORD);
                setError('');
              }}
            >
              <Text style={styles.demoChipText}>
                ডেমো: {DEMO_USERNAME} / {DEMO_PASSWORD}
              </Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => router.push('/(auth)/forgot-password')}>
            <Text style={styles.forgot}>পাসওয়ার্ড ভুলে গেছেন?</Text>
          </Pressable>
        </View>

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>অথবা</Text>
          <View style={styles.dividerLine} />
        </View>

        <Pressable style={styles.altCard} onPress={() => router.push('/(auth)/phone')}>
          <Text style={styles.altLabel}>নতুন অ্যাকাউন্ট তৈরি করুন</Text>
          <Text style={styles.altArrow}>→</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },

  // ── Header ──
  header: {
    paddingHorizontal: spacing.xl,
    paddingBottom: 28,
    gap: 16,
  },
  back: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  backText: { fontFamily: 'Outfit_700Bold', fontSize: 22, color: 'rgba(255,255,255,0.9)' },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  headerTitle: {
    fontFamily: 'HindSiliguri_700Bold',
    fontSize: 22,
    color: colors.white,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontFamily: 'HindSiliguri_400Regular',
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    marginTop: 2,
  },

  // ── Form ──
  scroll: { flex: 1 },
  form: { padding: spacing.lg, gap: spacing.lg },
  formCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: spacing.xl,
    gap: spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  submit: { marginTop: 4 },
  demoChip: {
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: `${colors.brand}12`,
    borderWidth: 1,
    borderColor: `${colors.brand}30`,
  },
  demoChipText: {
    fontFamily: 'HindSiliguri_500Medium',
    fontSize: 14,
    color: colors.brand,
    textAlign: 'center',
  },
  forgot: { fontFamily: 'HindSiliguri_500Medium', fontSize: 14, color: colors.brand, textAlign: 'center', marginTop: spacing.sm },

  // ── Divider ──
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 13,
    color: colors.muted,
  },

  // ── Alt action card ──
  altCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  altLabel: {
    fontFamily: 'HindSiliguri_600SemiBold',
    fontSize: 15,
    color: colors.ink,
  },
  altArrow: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 18,
    color: colors.brand,
  },
});
