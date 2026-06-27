import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AroponIcon, type IconName } from '@/components/icons/AroponIcon';
import { Button } from '@/components/ui/Button';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Loan } from '@/types/schema';
import { toBnDigits } from '@/utils/bn-numerals';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

function MenuRow({ icon, label, badge, onPress }: { icon: IconName; label: string; badge?: string; onPress?: () => void }) {
  return (
    <Pressable style={styles.menuRow} onPress={onPress}>
      <AroponIcon name={icon} size={24} />
      <Text style={styles.menuLabel}>{label}</Text>
      {badge ? <View style={styles.badge}><Text style={styles.badgeText}>{badge}</Text></View> : null}
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function MoreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business, logout } = useAuth();
  const { repo } = useRepository();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [segment, setSegment] = useState<'active' | 'paid'>('active');

  const load = useCallback(async () => {
    if (!business) return;
    setLoans(await repo.getLoans(business.id));
  }, [business, repo]);

  useEffect(() => { load(); }, [load]);

  if (!business) return null;
  const activeLoans = loans.filter((l) => l.status === 'active');

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient colors={[brand.primary, brand.dark]} style={[styles.appBar, { paddingTop: insets.top + 8 }]}>
        <View style={styles.profile}>
          <View style={styles.logo}><Text style={styles.logoText}>{business.name.charAt(0)}</Text></View>
          <View>
            <Text style={styles.shopName}>{business.name}</Text>
            <Text style={styles.owner}>{business.owner_name}</Text>
          </View>
          <View style={styles.proBadge}><Text style={styles.proText}>প্রো</Text></View>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 100 }}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>লোন ও কিস্তি</Text>
          <View style={styles.segments}>
            {(['active', 'paid'] as const).map((s) => (
              <Pressable key={s} onPress={() => setSegment(s)} style={[styles.seg, segment === s && styles.segActive]}>
                <Text style={[styles.segText, segment === s && styles.segTextActive]}>
                  {s === 'active' ? `চলমান (${toBnDigits(activeLoans.length)})` : 'পরিশোধিত'}
                </Text>
              </Pressable>
            ))}
          </View>
          {activeLoans.map((loan) => {
            const pct = Math.round((loan.paid_installments / loan.total_installments) * 100);
            return (
              <View key={loan.id} style={styles.loanCard}>
                <Text style={styles.lender}>{loan.lender_name}</Text>
                <TakaAmount amount={loan.outstanding} color={colors.pay} />
                <View style={styles.progressBg}><View style={[styles.progressFill, { width: `${pct}%` }]} /></View>
                <Text style={styles.progressText}>{toBnDigits(loan.paid_installments)}/{toBnDigits(loan.total_installments)} · {toBnDigits(pct)}%</Text>
                <Button label="কিস্তি পরিশোধ করুন" variant="outline" onPress={() => repo.payInstallment(loan.id, loan.outstanding / (loan.total_installments - loan.paid_installments || 1))} />
              </View>
            );
          })}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ব্যবসা</Text>
          <MenuRow icon="profit" label="রিপোর্ট" onPress={() => router.push('/reports')} />
          <MenuRow icon="book" label="ব্যবসা শিক্ষা" badge="নতুন" />
          <MenuRow icon="staff" label="স্টাফ" />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>অ্যাকাউন্ট ও সেটিংস</Text>
          <MenuRow icon="backup" label="ব্যাকআপ ও রিস্টোর" />
          <MenuRow icon="settings" label="সেটিংস" />
          <MenuRow icon="profile" label="প্রোফাইল" />
          <MenuRow icon="help" label="সাহায্য" />
        </View>

        <Button label="লগ আউট" variant="danger" onPress={logout} />
        <Text style={styles.version}>আরোপন · সংস্করণ ১.০</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: { paddingHorizontal: spacing.xxl, paddingBottom: spacing.lg, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  logo: { width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontFamily: fonts.bengaliBold, fontSize: 22, color: colors.white },
  shopName: { ...typography.screenTitle, color: colors.white },
  owner: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  proBadge: { marginLeft: 'auto', backgroundColor: colors.amber, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
  proText: { ...typography.caption, color: colors.white, fontFamily: fonts.bengaliSemiBold },
  section: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  sectionTitle: { ...typography.label, color: colors.muted, marginBottom: spacing.xs },
  segments: { flexDirection: 'row', gap: spacing.sm },
  seg: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.surface },
  segActive: { backgroundColor: `${colors.brand}15` },
  segText: { ...typography.caption, color: colors.mutedDark },
  segTextActive: { color: colors.brand, fontFamily: fonts.bengaliSemiBold },
  loanCard: { gap: spacing.sm, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, marginTop: spacing.sm },
  lender: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  progressBg: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.brand },
  progressText: { ...typography.caption, color: colors.muted },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuLabel: { ...typography.body, color: colors.ink, flex: 1 },
  badge: { backgroundColor: colors.amber, paddingHorizontal: spacing.sm, borderRadius: radius.pill },
  badgeText: { ...typography.caption, color: colors.white },
  chevron: { fontSize: 22, color: colors.muted },
  version: { ...typography.caption, color: colors.muted, textAlign: 'center' },
});
