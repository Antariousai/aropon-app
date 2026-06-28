import { useCallback, useEffect, useState, type ReactElement } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { TabShell } from '@/components/nav/TabShell';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { AroponIcon } from '@/components/icons/AroponIcon';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { ReportSummary } from '@/types/schema';
import { toBnDigits } from '@/utils/bn-numerals';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

const RANGES = ['এই সপ্তাহ', 'এই মাস', 'এই বছর'];
const RANGE_DAYS = [7, 30, 365];

export default function ReportsScreen() {
  const { business } = useAuth();
  const { repo } = useRepository();
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [range, setRange] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!business) return;
    setLoading(true);
    setReport(await repo.getReport(business.id, RANGE_DAYS[range]));
    setLoading(false);
  }, [business, repo, range]);

  useEffect(() => {
    void load();
  }, [load]);

  const shareReport = async () => {
    if (!report || !business) return;
    const text = [
      `${business.name} — রিপোর্ট (${RANGES[range]})`,
      `লাভ: ৳${toBnDigits(report.profit)}`,
      `বিক্রি: ৳${toBnDigits(report.sales)} · ক্রয়: ৳${toBnDigits(report.purchases)} · খরচ: ৳${toBnDigits(report.expenses)}`,
    ].join('\n');
    await Share.share({ message: text, title: 'আরোপন রিপোর্ট' });
  };

  if (!business) return null;

  return (
    <TabShell active="more">
      <ScreenHeader
        title="রিপোর্ট"
        backFallback="/(tabs)/more"
        right={
          <Pressable onPress={shareReport} style={styles.shareBtn} disabled={!report}>
            <AroponIcon name="backup" size={22} />
          </Pressable>
        }
      >
        <View style={styles.rangeRow}>
          {RANGES.map((r, i) => (
            <Pressable
              key={r}
              onPress={() => setRange(i)}
              style={[styles.rangeChip, range === i && styles.rangeChipActive]}
            >
              <Text style={[styles.rangeText, range === i && styles.rangeTextActive]}>{r}</Text>
            </Pressable>
          ))}
        </View>
      </ScreenHeader>

      {loading || !report ? (
        <ScreenLoader />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: 100 }}>
          <View style={[styles.plCard, { backgroundColor: colors.receive }]}>
            <Text style={styles.plLabel}>লাভ</Text>
            <TakaAmount amount={report.profit} color={colors.white} size="lg" />
            <Text style={styles.plBreak}>
              বিক্রি ৳{toBnDigits(report.sales)} · ক্রয় ৳{toBnDigits(report.purchases)} · খরচ ৳
              {toBnDigits(report.expenses)}
            </Text>
          </View>

          <Text style={styles.section}>দৈনিক বিক্রি</Text>
          <View style={styles.chart}>
            {report.dailySales.map((d) => (
              <View key={d.label} style={styles.barWrap}>
                <View
                  style={[
                    styles.bar,
                    { height: Math.max(8, d.amount / 200), backgroundColor: colors.brand },
                  ]}
                />
                <Text style={styles.barLabel}>{d.label}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.section}>খরচ বিভাজন</Text>
          <View style={styles.pieRow}>
            <Svg width={120} height={120} viewBox="0 0 120 120">
              <G transform="rotate(-90, 60, 60)">
                {report.expenseBreakdown
                  .reduce<{ offset: number; els: ReactElement[] }>(
                    (acc, e, i) => {
                      const circ = 2 * Math.PI * 40;
                      const len = report.expenses > 0 ? (e.amount / report.expenses) * circ : 0;
                      acc.els.push(
                        <Circle
                          key={i}
                          cx={60}
                          cy={60}
                          r={40}
                          stroke={e.color}
                          strokeWidth={24}
                          fill="none"
                          strokeDasharray={`${len} ${circ - len}`}
                          strokeDashoffset={-acc.offset}
                        />,
                      );
                      acc.offset += len;
                      return acc;
                    },
                    { offset: 0, els: [] },
                  )
                  .els}
              </G>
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
      )}
    </TabShell>
  );
}

const styles = StyleSheet.create({
  shareBtn: { padding: spacing.xs },
  rangeRow: { flexDirection: 'row', gap: spacing.sm },
  rangeChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  rangeChipActive: { backgroundColor: colors.white },
  rangeText: { ...typography.label, color: 'rgba(255,255,255,0.9)' },
  rangeTextActive: { color: colors.brand },
  plCard: { borderRadius: radius.xl, padding: spacing.xxl, gap: spacing.sm },
  plLabel: { ...typography.body, color: 'rgba(255,255,255,0.9)' },
  plBreak: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  section: { ...typography.screenTitle, color: colors.ink },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  barWrap: { alignItems: 'center', gap: 4 },
  bar: { width: 16, borderRadius: 4 },
  barLabel: { ...typography.caption, color: colors.muted },
  pieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: radius.lg,
  },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { ...typography.caption, color: colors.ink },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  rank: { fontFamily: fonts.numeral, fontSize: 18, color: colors.brand, width: 24 },
  topName: { ...typography.body, flex: 1, color: colors.ink },
});
