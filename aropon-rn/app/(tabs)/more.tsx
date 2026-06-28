import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AroponIcon, type IconName } from '@/components/icons/AroponIcon';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { toBnDigits } from '@/utils/bn-numerals';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

function MenuRow({
  icon,
  label,
  badge,
  onPress,
}: {
  icon: IconName;
  label: string;
  badge?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable style={styles.menuRow} onPress={onPress}>
      <AroponIcon name={icon} size={28} />
      <Text style={styles.menuLabel}>{label}</Text>
      {badge ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business, logout } = useAuth();
  const { repo } = useRepository();
  const [activeLoanCount, setActiveLoanCount] = useState(0);

  const load = useCallback(async () => {
    if (!business) return;
    const loans = await repo.getLoans(business.id, 'active');
    setActiveLoanCount(loans.length);
  }, [business, repo]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!business) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient
        colors={[brand.primary, brand.dark]}
        style={[styles.appBar, { paddingTop: insets.top + 8 }]}
      >
        <View style={styles.profile}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>{business.name.charAt(0)}</Text>
          </View>
          <View>
            <Text style={styles.shopName}>{business.name}</Text>
            <Text style={styles.owner}>{business.owner_name}</Text>
          </View>
          <View style={styles.proBadge}>
            <Text style={styles.proText}>প্রো</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 100 }}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>অ্যাকাউন্ট</Text>
          <MenuRow
            icon="profit"
            label="লোন ও কিস্তি"
            badge={activeLoanCount > 0 ? toBnDigits(activeLoanCount) : undefined}
            onPress={() => router.push('/loans')}
          />
          <MenuRow icon="profit" label="রিপোর্ট" onPress={() => router.push('/reports')} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ব্যবসা</Text>
          <MenuRow icon="book" label="ব্যবসা শিক্ষা" badge="নতুন" onPress={() => router.push('/learning')} />
          <MenuRow icon="staff" label="স্টাফ" onPress={() => router.push('/staff')} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>অ্যাকাউন্ট ও সেটিংস</Text>
          <MenuRow icon="backup" label="ব্যাকআপ ও রিস্টোর" onPress={() => router.push('/backup')} />
          <MenuRow icon="settings" label="সেটিংস" onPress={() => router.push('/settings')} />
          <MenuRow icon="profile" label="প্রোফাইল" onPress={() => router.push('/profile')} />
          <MenuRow icon="help" label="সাহায্য" onPress={() => router.push('/help')} />
        </View>

        <Button label="লগ আউট" variant="danger" onPress={logout} />
        <Text style={styles.version}>আরোপন · সংস্করণ ১.০</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: {
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: { fontFamily: fonts.bengaliBold, fontSize: 22, color: colors.white },
  shopName: { ...typography.screenTitle, color: colors.white },
  owner: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  proBadge: {
    marginLeft: 'auto',
    backgroundColor: colors.amber,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  proText: { ...typography.caption, color: colors.white, fontFamily: fonts.bengaliSemiBold },
  section: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: { ...typography.label, color: colors.muted, marginBottom: spacing.xs },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuLabel: { ...typography.body, color: colors.ink, flex: 1 },
  badge: { backgroundColor: colors.amber, paddingHorizontal: spacing.sm, borderRadius: radius.pill },
  badgeText: { ...typography.caption, color: colors.white },
  chevron: { fontSize: 22, color: colors.muted },
  version: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
