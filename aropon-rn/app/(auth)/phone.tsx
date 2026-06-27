import { useState } from 'react';
import { View, Text, StyleSheet, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { sendOtp } from '@/lib/supabase';
import { colors, spacing, typography } from '@/constants/theme';

export default function PhoneScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('01');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    if (phone.replace(/\D/g, '').length < 11) {
      setError('সঠিক মোবাইল নম্বর দিন');
      return;
    }
    setLoading(true);
    setError('');
    const { error: err } = await sendOtp(phone);
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    router.push({ pathname: '/(auth)/otp', params: { phone } });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top + 16 }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Pressable onPress={() => router.back()} style={styles.back}>
        <Text style={styles.backText}>←</Text>
      </Pressable>
      <Text style={styles.title}>মোবাইল নম্বর</Text>
      <Text style={styles.sub}>OTP পাঠানো হবে আপনার নম্বরে</Text>
      <Input
        label="ফোন"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        placeholder="01XXXXXXXXX"
        error={error}
      />
      <View style={styles.spacer} />
      <Button label="OTP পাঠান →" onPress={submit} loading={loading} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white, paddingHorizontal: spacing.xxl },
  back: { marginBottom: spacing.lg },
  backText: { fontSize: 24, color: colors.brand },
  title: { ...typography.screenTitle, color: colors.ink, marginBottom: spacing.xs },
  sub: { ...typography.body, color: colors.mutedDark, marginBottom: spacing.xl },
  spacer: { flex: 1 },
});
