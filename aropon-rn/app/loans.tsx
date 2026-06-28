import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabShell } from '@/components/nav/TabShell';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Loan } from '@/types/schema';
import { todayISO, toBnDigits } from '@/utils/bn-numerals';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

export default function LoansScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business } = useAuth();
  const { repo } = useRepository();
  const { showSuccess } = useToast();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [segment, setSegment] = useState<'active' | 'paid'>('active');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!business) return;
    setLoading(true);
    setLoans(await repo.getLoans(business.id));
    setLoading(false);
  }, [business, repo]);

  useEffect(() => { void load(); }, [load]);

  const today = todayISO();
  const filtered = loans.filter((l) => l.status === segment);

  const pay = async (loan: Loan) => {
    const remaining = loan.total_installments - loan.paid_installments;
    const amount = remaining > 0 ? loan.outstanding / remaining : loan.outstanding;
    await repo.payInstallment(loan.id, amount);
    showSuccess('কিস্তি পরিশোধ হয়েছে');
    await load();
  };

  return (
    <TabShell active="more">
      <ScreenHeader title="লোন ও কিস্তি" backFallback="/(tabs)/more" />
      {loading ? (
        <ScreenLoader />
      ) : (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}>
          <View style={styles.segments}>
            {(['active', 'paid'] as const).map((s) => (
              <Pressable key={s} onPress={() => setSegment(s)} style={[styles.seg, segment === s && styles.segActive]}>
                <Text style={[styles.segText, segment === s && styles.segTextActive]}>
                  {s === 'active' ? 'চলমান' : 'পরিশোধিত'}
                </Text>
              </Pressable>
            ))}
          </View>

          {filtered.length === 0 ? (
            <EmptyState
              icon="profit"
              title={segment === 'active' ? 'কোনো চলমান লোন নেই' : 'পরিশোধিত লোন নেই'}
              ctaLabel={segment === 'active' ? '+ নতুন লোন' : undefined}
              onCta={segment === 'active' ? () => router.push('/loan/new') : undefined}
            />
          ) : (
            filtered.map((loan) => {
              const pct = Math.round((loan.paid_installments / loan.total_installments) * 100);
              const dueToday = loan.next_due_date === today;
              return (
                <View key={loan.id} style={styles.card}>
                  <Text style={styles.lender}>{loan.lender_name}</Text>
                  <Text style={styles.type}>{loan.loan_type}</Text>
                  <TakaAmount amount={loan.outstanding} color={colors.pay} />
                  {loan.next_due_date ? (
                    <Text style={styles.due}>পরবর্তী কিস্তি: {loan.next_due_date}</Text>
                  ) : null}
                  <View style={styles.progressBg}>
                    <View style={[styles.progressFill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.progressText}>
                    {toBnDigits(loan.paid_installments)}/{toBnDigits(loan.total_installments)} · {toBnDigits(pct)}%
                  </Text>
                  {segment === 'active' ? (
                    <Button
                      label="কিস্তি পরিশোধ করুন"
                      variant={dueToday ? 'primary' : 'outline'}
                      onPress={() => pay(loan)}
                    />
                  ) : null}
                </View>
              );
            })
          )}

          <Pressable style={styles.addTile} onPress={() => router.push('/loan/new')}>
            <Text style={styles.addText}>+ নতুন লোন</Text>
          </Pressable>
        </ScrollView>
      )}
    </TabShell>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.md },
  segments: { flexDirection: 'row', gap: spacing.sm },
  seg: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: colors.surface },
  segActive: { backgroundColor: `${colors.brand}15` },
  segText: { ...typography.caption, color: colors.mutedDark },
  segTextActive: { color: colors.brand, fontFamily: fonts.bengaliSemiBold },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  lender: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  type: { ...typography.caption, color: colors.muted },
  due: { ...typography.caption, color: colors.brand },
  progressBg: { height: 8, backgroundColor: colors.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: colors.brand },
  progressText: { ...typography.caption, color: colors.muted },
  addTile: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.brand,
    borderRadius: radius.lg,
    padding: spacing.xl,
    alignItems: 'center',
  },
  addText: { ...typography.body, color: colors.brand, fontFamily: fonts.bengaliSemiBold },
});
