import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { supabase } from '@/lib/supabase';
import type { BusinessType } from '@/types/schema';
import { colors, spacing, typography } from '@/constants/theme';

const BIZ_TYPES: { key: BusinessType; label: string }[] = [
  { key: 'grocery', label: 'মুদি দোকান' },
  { key: 'pharmacy', label: 'ফার্মেসি' },
  { key: 'garment', label: 'কাপড়' },
  { key: 'food', label: 'খাবার' },
  { key: 'other', label: 'অন্যান্য' },
];

export default function BusinessSetupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, setBusiness, setProfile, language } = useAuth();
  const { repo } = useRepository();
  const [step] = useState(1);
  const [shopName, setShopName] = useState('করিম স্টোর');
  const [ownerName, setOwnerName] = useState('');
  const [bizType, setBizType] = useState<BusinessType>('grocery');
  const [district, setDistrict] = useState('ঢাকা');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!session?.user || !shopName || !ownerName) return;
    setLoading(true);
    await repo.upsertProfile({
      user_id: session.user.id,
      language,
      phone: session.user.phone,
      full_name: ownerName,
    });
    const profile = await repo.getProfile(session.user.id);
    if (profile) setProfile(profile);

    const biz = await repo.createBusiness(session.user.id, {
      name: shopName,
      owner_name: ownerName,
      business_type: bizType,
      district,
    });

    await supabase.from('businesses').upsert({
      id: biz.id,
      owner_id: session.user.id,
      name: biz.name,
      owner_name: biz.owner_name,
      business_type: biz.business_type,
      district: biz.district,
      reminder_sms_template: biz.reminder_sms_template,
      cash_in_hand: 0,
    });

    setBusiness(biz);
    setLoading(false);
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>দোকান সেটআপ</Text>
        <Text style={styles.step}>ধাপ {step}/৩</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logoUpload}>
          <Text style={styles.camera}>📷</Text>
          <Text style={styles.uploadHint}>লোগো আপলোড</Text>
        </View>
        <Input label="দোকানের নাম" value={shopName} onChangeText={setShopName} />
        <Input label="মালিকের নাম" value={ownerName} onChangeText={setOwnerName} />
        <Text style={styles.chipLabel}>ব্যবসার ধরন</Text>
        <View style={styles.chips}>
          {BIZ_TYPES.map((b) => (
            <Pressable
              key={b.key}
              style={[styles.chip, bizType === b.key && styles.chipActive]}
              onPress={() => setBizType(b.key)}
            >
              <Text style={[styles.chipText, bizType === b.key && styles.chipTextActive]}>
                {b.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <Input label="জেলা" value={district} onChangeText={setDistrict} />
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button label="পরবর্তী →" onPress={submit} loading={loading} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  appBar: {
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appBarTitle: { ...typography.screenTitle, color: colors.white },
  step: { ...typography.bodySm, color: colors.white },
  content: { padding: spacing.xl, gap: spacing.md },
  logoUpload: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.brand,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  camera: { fontSize: 28 },
  uploadHint: { ...typography.caption, color: colors.muted },
  chipLabel: { ...typography.label, color: colors.mutedDark },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: { borderColor: colors.brand, backgroundColor: `${colors.brand}15` },
  chipText: { ...typography.bodySm, color: colors.mutedDark },
  chipTextActive: { color: colors.brand },
  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, backgroundColor: colors.white },
});
