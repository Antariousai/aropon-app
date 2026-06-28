import { Platform, Switch, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabShell } from '@/components/nav/TabShell';
import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import {
  getNotificationPref,
  setNotificationPref,
  type NotificationPrefKey,
} from '@/lib/notifications';
import type { Language } from '@/types/schema';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

const NOTIF_TOGGLES: { key: NotificationPrefKey; label: string }[] = [
  { key: 'kisti', label: 'কিস্তি সতর্কতা' },
  { key: 'lowStock', label: 'কম স্টক সতর্কতা' },
  { key: 'dayClose', label: 'দিন শেষ রিমাইন্ডার (৯টা)' },
];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business, language, setLanguage, profile } = useAuth();
  const { repo } = useRepository();
  const { showSuccess } = useToast();
  const [template, setTemplate] = useState(business?.reminder_sms_template ?? '');
  const [saving, setSaving] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<Record<NotificationPrefKey, boolean>>({
    kisti: true,
    lowStock: true,
    dayClose: true,
  });

  const loadPrefs = useCallback(async () => {
    const entries = await Promise.all(
      NOTIF_TOGGLES.map(async (t) => [t.key, await getNotificationPref(t.key)] as const),
    );
    setNotifPrefs(Object.fromEntries(entries) as Record<NotificationPrefKey, boolean>);
  }, []);

  useEffect(() => {
    void loadPrefs();
  }, [loadPrefs]);

  useEffect(() => {
    if (business?.reminder_sms_template) setTemplate(business.reminder_sms_template);
  }, [business?.reminder_sms_template]);

  const saveTemplate = async () => {
    if (!business) return;
    setSaving(true);
    await repo.updateBusiness(business.id, { reminder_sms_template: template });
    showSuccess('টেমপ্লেট সংরক্ষিত');
    setSaving(false);
  };

  const pickLang = async (lang: Language) => {
    setLanguage(lang);
    if (profile) {
      await repo.upsertProfile({ ...profile, language: lang });
    }
    await repo.setLanguage?.(lang);
    showSuccess('ভাষা পরিবর্তন হয়েছে');
  };

  const toggleNotif = async (key: NotificationPrefKey, value: boolean) => {
    setNotifPrefs((p) => ({ ...p, [key]: value }));
    await setNotificationPref(key, value);
  };

  return (
    <TabShell active="more">
      <ScreenHeader title="সেটিংস" backFallback="/(tabs)/more" />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}>
        <Text style={styles.section}>SMS টেমপ্লেট</Text>
        <TextInput
          style={styles.textarea}
          multiline
          value={template}
          onChangeText={setTemplate}
          placeholder="{{name}}, {{amount}}, {{shop}}"
        />
        <Button label="সংরক্ষণ করুন" onPress={saveTemplate} loading={saving} />

        <Text style={styles.section}>ভাষা</Text>
        <View style={styles.row}>
          {(['bn', 'en'] as Language[]).map((l) => (
            <Pressable
              key={l}
              style={[styles.chip, language === l && styles.chipActive]}
              onPress={() => pickLang(l)}
            >
              <Text style={[styles.chipText, language === l && styles.chipTextActive]}>
                {l === 'bn' ? 'বাংলা' : 'English'}
              </Text>
            </Pressable>
          ))}
        </View>

        {Platform.OS !== 'web' ? (
          <>
            <Text style={styles.section}>বিজ্ঞপ্তি</Text>
            {NOTIF_TOGGLES.map((t) => (
              <View key={t.key} style={styles.toggleRow}>
                <Text style={styles.toggleLabel}>{t.label}</Text>
                <Switch
                  value={notifPrefs[t.key]}
                  onValueChange={(v) => void toggleNotif(t.key, v)}
                  trackColor={{ true: colors.brand, false: colors.border }}
                />
              </View>
            ))}
          </>
        ) : null}

        <Text style={styles.section}>অন্যান্য</Text>
        {[
          { label: 'প্রোফাইল', route: '/profile' },
          { label: 'ব্যাকআপ', route: '/backup' },
          { label: 'সাহায্য', route: '/help' },
        ].map((item) => (
          <Pressable key={item.route} style={styles.link} onPress={() => router.push(item.route as never)}>
            <Text style={styles.linkText}>{item.label}</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>
        ))}
      </ScrollView>
    </TabShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  section: { ...typography.label, color: colors.muted, marginTop: spacing.sm },
  textarea: {
    minHeight: 100,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    ...typography.body,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { borderColor: colors.brand, backgroundColor: `${colors.brand}10` },
  chipText: { ...typography.bodySm, color: colors.mutedDark },
  chipTextActive: { color: colors.brand, fontFamily: fonts.bengaliSemiBold },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  toggleLabel: { ...typography.body, color: colors.ink, flex: 1 },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  linkText: { ...typography.body, color: colors.ink, flex: 1 },
  chevron: { fontSize: 22, color: colors.muted },
});
