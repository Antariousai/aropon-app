import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { goBackOr } from '@/lib/navigation';
import type { PartyType } from '@/types/schema';
import { colors, spacing } from '@/constants/theme';

export default function NewPartyScreen() {
  const params = useLocalSearchParams<{ type?: string }>();
  const type = (params.type === 'dealer' ? 'dealer' : 'customer') as PartyType;
  const insets = useSafeAreaInsets();
  const { business } = useAuth();
  const { repo } = useRepository();
  const { showSuccess, showError } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('01');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!business || !name.trim()) {
      showError('নাম দিন');
      return;
    }
    setLoading(true);
    try {
      await repo.createParty({
        business_id: business.id,
        name: name.trim(),
        phone: phone.trim() || null,
        type,
      });
      showSuccess('যোগ হয়েছে');
      goBackOr('/khata');
    } catch {
      showError('সংরক্ষণ ব্যর্থ');
    }
    setLoading(false);
  };

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <ScreenHeader title={type === 'customer' ? 'নতুন খদ্দের' : 'নতুন ডিলার'} backFallback="/khata" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Input label="নাম" value={name} onChangeText={setName} />
        <Input label="মোবাইল" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Button label="সংরক্ষণ করুন" onPress={submit} loading={loading} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: spacing.md },
});
