import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AroponLogo } from '@/components/brand/AroponLogo';
import { sendOtp } from '@/lib/supabase';
import { authErrorMessage } from '@/lib/authErrors';
import { devBypassSignIn, isDevBypassOtpEnabled } from '@/lib/devAuth';
import { goBackOr } from '@/lib/navigation';
import { brand, colors, radius, spacing } from '@/constants/theme';

export default function PhoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('01');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const devBypass = isDevBypassOtpEnabled();

  const devSkip = async () => {
    setLoading(true);
    setError('');
    const { error: err } = await devBypassSignIn(phone);
    setLoading(false);
    if (err) {
      setError(authErrorMessage(err.message) + ' (Dashboard → Auth → Phone → Test numbers এ নম্বর + OTP যোগ করুন)');
      return;
    }
    router.replace('/(auth)/set-credentials');
  };

  const submit = async () => {
    if (phone.replace(/\D/g, '').length < 11) { setError('সঠিক মোবাইল নম্বর দিন'); return; }
    setLoading(true);
    setError('');
    const { error: err } = await sendOtp(phone);
    setLoading(false);
    if (err) { setError(authErrorMessage(err.message)); return; }
    router.push({ pathname: '/(auth)/otp', params: { phone } });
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
        <Pressable onPress={() => goBackOr('/(auth)/login')} style={styles.back}>
          <Text style={styles.backText}>←</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <AroponLogo size={56} />
          <View>
            <Text style={styles.headerTitle}>নিবন্ধন</Text>
            <Text style={styles.headerSub}>নতুন দোকান হিসাব তৈরি করুন</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.form, { paddingBottom: insets.bottom + 32 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.formCard}>
          <View style={styles.stepRow}>
            <View style={styles.stepBadge}><Text style={styles.stepText}>১</Text></View>
            <Text style={styles.stepLabel}>মোবাইল নম্বর দিন</Text>
          </View>
          <Text style={styles.stepDesc}>
            আপনার ফোনে একটি OTP কোড পাঠানো হবে
          </Text>

          <Input
            label="ফোন নম্বর"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="01XXXXXXXXX"
            error={error}
          />

          <Button label="OTP পাঠান →" onPress={submit} loading={loading} />
        </View>

        {devBypass ? (
          <Pressable onPress={devSkip} disabled={loading} style={styles.devSkip}>
            <Text style={styles.devSkipText}>Dev: OTP ছাড়াই ঢুকুন →</Text>
          </Pressable>
        ) : null}

        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>আগে থেকে অ্যাকাউন্ট আছে?</Text>
          <View style={styles.dividerLine} />
        </View>

        <Pressable style={styles.altCard} onPress={() => router.replace('/(auth)/login')}>
          <Text style={styles.altLabel}>লগইন করুন</Text>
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
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: `${colors.brand}18`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepText: {
    fontFamily: 'HindSiliguri_700Bold',
    fontSize: 14,
    color: colors.brand,
  },
  stepLabel: {
    fontFamily: 'HindSiliguri_600SemiBold',
    fontSize: 16,
    color: '#22332A',
  },
  stepDesc: {
    fontFamily: 'HindSiliguri_400Regular',
    fontSize: 13,
    color: colors.muted,
    marginBottom: 4,
  },

  // ── Dev skip ──
  devSkip: { alignItems: 'center', paddingVertical: spacing.xs },
  devSkipText: {
    fontFamily: 'Outfit_400Regular',
    fontSize: 12,
    color: colors.muted,
    textDecorationLine: 'underline',
  },

  // ── Divider ──
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    fontFamily: 'HindSiliguri_400Regular',
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
  },

  // ── Alt action ──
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
