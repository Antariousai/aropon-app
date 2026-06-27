import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { NumericKeypad } from '@/components/ui/NumericKeypad';
import { verifyOtp, sendOtp } from '@/lib/supabase';
import { formatBnPhone, formatBnTimer, toBnDigits } from '@/utils/bn-numerals';
import { colors, spacing, typography } from '@/constants/theme';

export default function OtpScreen() {
  const { phone = '' } = useLocalSearchParams<{ phone: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [digits, setDigits] = useState('');
  const [timer, setTimer] = useState(45);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [timer]);

  const onKey = (key: string) => {
    if (key === 'back') {
      setDigits((d) => d.slice(0, -1));
      return;
    }
    if (digits.length < 6) setDigits((d) => d + key);
  };

  const verify = async () => {
    if (digits.length < 6) {
      setError('৬ সংখ্যার OTP দিন');
      return;
    }
    setLoading(true);
    setError('');
    const token = digits.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d).toString());
    const { error: err } = await verifyOtp(phone, token);
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    router.replace('/(auth)/business-setup');
  };

  const resend = async () => {
    if (timer > 0) return;
    await sendOtp(phone);
    setTimer(45);
  };

  const boxes = Array.from({ length: 6 }, (_, i) => digits[i] ?? '');

  return (
    <View style={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom }]}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>←</Text>
      </Pressable>
      <Text style={styles.title}>যাচাই করুন</Text>
      <Text style={styles.phone}>{formatBnPhone(phone)}</Text>

      <View style={styles.otpRow}>
        {boxes.map((v, i) => (
          <View key={i} style={[styles.box, i === digits.length && styles.boxActive]}>
            <Text style={styles.boxText}>{toBnDigits(v)}</Text>
          </View>
        ))}
      </View>

      <Pressable onPress={resend} disabled={timer > 0}>
        <Text style={styles.resend}>
          {timer > 0 ? `পুনরায় পাঠান ${formatBnTimer(timer)}` : 'পুনরায় OTP পাঠান'}
        </Text>
      </Pressable>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button label="যাচাই করুন" onPress={verify} loading={loading} style={styles.verifyBtn} />
      <NumericKeypad onKey={onKey} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white, paddingHorizontal: spacing.xxl },
  back: { fontSize: 24, color: colors.brand, marginBottom: spacing.lg },
  title: { ...typography.screenTitle, color: colors.ink },
  phone: { ...typography.body, color: colors.brand, marginBottom: spacing.xl },
  otpRow: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center', marginBottom: spacing.lg },
  box: {
    width: 48,
    height: 58,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  boxActive: { borderColor: colors.brand },
  boxText: { ...typography.numeralLg, color: colors.ink },
  resend: { ...typography.bodySm, color: colors.mutedDark, textAlign: 'center', marginBottom: spacing.md },
  error: { ...typography.caption, color: colors.pay, textAlign: 'center' },
  verifyBtn: { marginVertical: spacing.md },
});
