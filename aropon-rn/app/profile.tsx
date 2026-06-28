import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { goBackOr } from '@/lib/navigation';
import { uploadBusinessLogo } from '@/lib/storage/businessLogo';
import type { BusinessType } from '@/types/schema';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

const BIZ_TYPES: { key: BusinessType; label: string }[] = [
  { key: 'grocery', label: 'মুদি' },
  { key: 'pharmacy', label: 'ফার্মেসি' },
  { key: 'garment', label: 'কাপড়' },
  { key: 'food', label: 'খাবার' },
  { key: 'other', label: 'অন্যান্য' },
];

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { business, profile, session, setBusiness, setProfile } = useAuth();
  const { repo } = useRepository();
  const { showSuccess, showError } = useToast();
  const [shopName, setShopName] = useState(business?.name ?? '');
  const [ownerName, setOwnerName] = useState(business?.owner_name ?? '');
  const [district, setDistrict] = useState(business?.district ?? '');
  const [bizType, setBizType] = useState<BusinessType>(business?.business_type ?? 'grocery');
  const [logoUri, setLogoUri] = useState<string | null>(business?.logo_url ?? null);
  const [loading, setLoading] = useState(false);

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

  const submit = async () => {
    if (!business || !profile) return;
    setLoading(true);
    try {
      let logoUrl = business.logo_url;
      if (logoUri && logoUri !== business.logo_url && session?.user) {
        logoUrl = await uploadBusinessLogo(session.user.id, logoUri);
      }
      const updated = await repo.updateBusiness(business.id, {
        name: shopName,
        owner_name: ownerName,
        district,
        business_type: bizType,
        logo_url: logoUrl,
      });
      const prof = await repo.upsertProfile({
        user_id: profile.user_id,
        full_name: ownerName,
        username: profile.username,
        language: profile.language,
        phone: profile.phone,
      });
      setBusiness(updated);
      setProfile(prof);
      showSuccess('প্রোফাইল আপডেট হয়েছে');
      goBackOr('/settings');
    } catch {
      showError('সংরক্ষণ ব্যর্থ');
    }
    setLoading(false);
  };

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <ScreenHeader title="প্রোফাইল" backFallback="/settings" />
      <ScrollView contentContainerStyle={styles.content}>
        <Pressable style={styles.logoUpload} onPress={pickLogo}>
          {logoUri ? (
            <Image source={{ uri: logoUri }} style={styles.logoImage} contentFit="cover" />
          ) : (
            <Text style={styles.logoPlaceholder}>{shopName.charAt(0) || '?'}</Text>
          )}
        </Pressable>
        <Input label="ইউজারনেম" value={profile?.username ?? ''} editable={false} />
        <Input label="মোবাইল" value={profile?.phone ?? ''} editable={false} />
        <Input label="দোকানের নাম" value={shopName} onChangeText={setShopName} />
        <Input label="মালিকের নাম" value={ownerName} onChangeText={setOwnerName} />
        <Input label="জেলা" value={district} onChangeText={setDistrict} />
        <Text style={styles.chipLabel}>ব্যবসার ধরন</Text>
        <View style={styles.chips}>
          {BIZ_TYPES.map((b) => (
            <Pressable
              key={b.key}
              style={[styles.chip, bizType === b.key && styles.chipActive]}
              onPress={() => setBizType(b.key)}
            >
              <Text style={[styles.chipText, bizType === b.key && styles.chipTextActive]}>{b.label}</Text>
            </Pressable>
          ))}
        </View>
        <Button label="সংরক্ষণ করুন" onPress={submit} loading={loading} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: spacing.md },
  logoUpload: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.brand,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },
  logoImage: { width: 80, height: 80 },
  logoPlaceholder: { fontFamily: fonts.bengaliBold, fontSize: 28, color: colors.brand },
  chipLabel: { ...typography.label, color: colors.mutedDark },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { borderColor: colors.brand, backgroundColor: `${colors.brand}10` },
  chipText: { ...typography.bodySm, color: colors.mutedDark },
  chipTextActive: { color: colors.brand, fontFamily: fonts.bengaliSemiBold },
});
