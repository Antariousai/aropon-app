import { useCallback, useEffect, useState, type ReactElement } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { ReportSummary } from '@/types/schema';
import { toBnDigits } from '@/utils/bn-numerals';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business } = useAuth();
  const { repo } = useRepository();
  const [report, setReport] = useState<ReportSummary | null>(null);

  const load = useCallback(async () => {
    if (!business) return;
    setReport(await repo.getReport(business.id));
  }, [business, repo]);

  useEffect(() => { load(); }, [load]);

  if (!business || !report) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient colors={[brand.primary, brand.dark]} style={[styles.appBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>←</Text></Pressable>
        <Text style={styles.title}>রিপোর্ট</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 40 }}>
        <LinearGradient colors={[colors.profitStart, colors.profitEnd]} style={styles.plCard}>
          <Text style={styles.plLabel}>লাভ</Text>
          <TakaAmount amount={report.profit} color={colors.white} size="lg" />
          <Text style={styles.plBreak}>বিক্রি ৳{toBnDigits(report.sales)} · ক্রয় ৳{toBnDigits(report.purchases)} · খরচ ৳{toBnDigits(report.expenses)}</Text>
        </LinearGradient>

        <Text style={styles.section}>দৈনিক বিক্রি</Text>
        <View style={styles.chart}>
          {report.dailySales.map((d) => (
            <View key={d.label} style={styles.barWrap}>
              <View style={[styles.bar, { height: Math.max(8, d.amount / 200), backgroundColor: colors.brand }]} />
              <Text style={styles.barLabel}>{d.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.section}>খরচ বিভাজন</Text>
        <View style={styles.pieRow}>
          <Svg width={120} height={120} viewBox="0 0 120 120">
            {report.expenseBreakdown.reduce<{ offset: number; els: ReactElement[] }>((acc, e, i) => {
              const circ = 2 * Math.PI * 40;
              const len = report.expenses > 0 ? (e.amount / report.expenses) * circ : 0;
              acc.els.push(
                <Circle key={i} cx={60} cy={60} r={40} stroke={e.color} strokeWidth={24} fill="none"
                  strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-acc.offset} rotation={-90} origin="60,60" />
              );
              acc.offset += len;
              return acc;
            }, { offset: 0, els: [] }).els}
          </Svg>
          <View style={{ gap: spacing.sm }}>
            {report.expenseBreakdown.map((e) => (
              <View key={e.label} style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: e.color }]} />
                <Text style={styles.legendText}>{e.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <Text style={styles.section}>শীর্ষ খদ্দের</Text>
        {report.topCustomers.map((c, i) => (
          <View key={c.name} style={styles.topRow}>
            <Text style={styles.rank}>{toBnDigits(i + 1)}</Text>
            <Text style={styles.topName}>{c.name}</Text>
            <TakaAmount amount={c.amount} size="sm" />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: { paddingHorizontal: spacing.xxl, paddingBottom: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: { fontSize: 24, color: colors.white },
  title: { ...typography.screenTitle, color: colors.white },
  plCard: { borderRadius: radius.xl, padding: spacing.xxl, gap: spacing.sm },
  plLabel: { ...typography.body, color: 'rgba(255,255,255,0.9)' },
  plBreak: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  section: { ...typography.screenTitle, color: colors.ink },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 120, backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.lg },
  barWrap: { alignItems: 'center', gap: 4 },
  bar: { width: 16, borderRadius: 4 },
  barLabel: { ...typography.caption, color: colors.muted },
  pieRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, backgroundColor: colors.white, padding: spacing.lg, borderRadius: radius.lg },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { ...typography.caption, color: colors.ink },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.md },
  rank: { fontFamily: fonts.numeral, fontSize: 18, color: colors.brand, width: 24 },
  topName: { ...typography.body, flex: 1, color: colors.ink },
});
