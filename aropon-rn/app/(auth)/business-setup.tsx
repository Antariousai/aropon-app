import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable, Alert } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { uploadBusinessLogo } from '@/lib/storage/businessLogo';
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

const DEFAULT_SMS =
  'প্রিয় {{name}}, আপনার বাকি ৳{{amount}}। দয়া করে পরিশোধ করুন। — {{shop}}';

export default function BusinessSetupScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { session, setBusiness, setProfile, language, profile: authProfile } = useAuth();
  const { repo } = useRepository();
  const [step, setStep] = useState(1);
  const [shopName, setShopName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [bizType, setBizType] = useState<BusinessType>('grocery');
  const [district, setDistrict] = useState('');
  const [smsTemplate, setSmsTemplate] = useState(DEFAULT_SMS);
  const [logoUri, setLogoUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [ownerError, setOwnerError] = useState('');

  const pickLogo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('অনুমতি প্রয়োজন', 'লোগো আপলোড করতে গ্যালারি অনুমতি দিন।');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setLogoUri(result.assets[0].uri);
    }
  };

  const nextFromStep1 = () => {
    if (!shopName.trim()) {
      Alert.alert('দোকানের নাম দিন');
      return;
    }
    setStep(2);
  };

  const nextFromStep2 = () => {
    if (!ownerName.trim()) {
      setOwnerError('মালিকের নাম দিন');
      return;
    }
    setOwnerError('');
    setStep(3);
  };

  const submit = async () => {
    if (!session?.user || !shopName.trim() || !ownerName.trim()) {
      setOwnerError('মালিকের নাম দিন');
      return;
    }
    setLoading(true);

    let logoUrl: string | null = null;
    if (logoUri) {
      logoUrl = await uploadBusinessLogo(session.user.id, logoUri);
    }

    await repo.upsertProfile({
      user_id: session.user.id,
      language,
      phone: session.user.phone,
      full_name: ownerName.trim(),
      username: authProfile?.username ?? null,
    });
    const profile = await repo.getProfile(session.user.id);
    if (profile) setProfile(profile);

    const biz = await repo.createBusiness(session.user.id, {
      name: shopName.trim(),
      owner_name: ownerName.trim(),
      business_type: bizType,
      district: district.trim() || '—',
      logo_url: logoUrl,
      reminder_sms_template: smsTemplate.trim() || DEFAULT_SMS,
    });

    await supabase.from('businesses').upsert({
      id: biz.id,
      owner_id: session.user.id,
      name: biz.name,
      owner_name: biz.owner_name,
      business_type: biz.business_type,
      district: biz.district,
      logo_url: logoUrl,
      reminder_sms_template: biz.reminder_sms_template,
      cash_in_hand: 0,
    });

    setBusiness({ ...biz, logo_url: logoUrl });
    setLoading(false);
    router.replace('/(tabs)');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.appBar}>
        <Text style={styles.appBarTitle}>দোকান সেটআপ</Text>
        <View style={styles.progress}>
          {[1, 2, 3].map((s) => (
            <View key={s} style={[styles.progressSeg, step >= s && styles.progressSegActive]} />
          ))}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {step === 1 && (
          <>
            <Text style={styles.stepHint}>ধাপ ১ · দোকান</Text>
            <Pressable style={styles.logoUpload} onPress={pickLogo}>
              {logoUri ? (
                <Image source={{ uri: logoUri }} style={styles.logoImage} contentFit="cover" />
              ) : (
                <>
                  <Text style={styles.camera}>📷</Text>
                  <Text style={styles.uploadHint}>লোগো আপলোড</Text>
                </>
              )}
            </Pressable>
            <Input label="দোকানের নাম" value={shopName} onChangeText={setShopName} placeholder="আপনার দোকান" />
          </>
        )}

        {step === 2 && (
          <>
            <Text style={styles.stepHint}>ধাপ ২ · মালিক</Text>
            <Input
              label="মালিকের নাম"
              value={ownerName}
              onChangeText={setOwnerName}
              placeholder="আপনার নাম"
              error={ownerError}
            />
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
          </>
        )}

        {step === 3 && (
          <>
            <Text style={styles.stepHint}>ধাপ ৩ · শেষ</Text>
            <Input label="জেলা" value={district} onChangeText={setDistrict} placeholder="যেমন: ঢাকা" />
            <Input
              label="SMS টেমপ্লেট (ডিফল্ট)"
              value={smsTemplate}
              onChangeText={setSmsTemplate}
              multiline
              numberOfLines={3}
            />
          </>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        {step < 3 ? (
          <Button
            label={step === 1 ? 'পরবর্তী →' : 'পরবর্তী →'}
            onPress={step === 1 ? nextFromStep1 : nextFromStep2}
          />
        ) : (
          <Button label="শুরু করুন →" onPress={submit} loading={loading} />
        )}
        {step > 1 ? (
          <Button label="← পেছনে" variant="outline" onPress={() => setStep((s) => s - 1)} style={{ marginTop: spacing.sm }} />
        ) : null}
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
  progress: { flexDirection: 'row', gap: spacing.xs },
  progressSeg: { width: 28, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  progressSegActive: { backgroundColor: colors.white },
  content: { padding: spacing.xl, gap: spacing.md },
  stepHint: { ...typography.label, color: colors.muted },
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
    overflow: 'hidden',
  },
  logoImage: { width: 100, height: 100 },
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
