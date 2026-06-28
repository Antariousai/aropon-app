import { type ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { TakaAmount } from '@/components/ui/TakaAmount';
import type { DashboardSummary } from '@/types/schema';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';
import { formatTaka, getBnMonthLocative } from '@/utils/bn-numerals';

interface DashboardSummarySectionProps {
  summary: DashboardSummary;
  ownerName: string;
  monthSales: number;
}

const RECEIVE = '#B8F5C0';
const PAY = '#FFB8B8';
const LABEL = 'rgba(255,255,255,0.72)';
const SECTION_TITLE = 'rgba(255,255,255,0.55)';

function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function MetricCell({
  label,
  amount,
  color = colors.white,
  bordered,
}: {
  label: string;
  amount: number;
  color?: string;
  bordered?: boolean;
}) {
  return (
    <View style={[styles.metricCell, bordered && styles.metricCellBorder]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, { color }]} numberOfLines={1}>
        {formatTaka(amount)}
      </Text>
    </View>
  );
}

export function DashboardSummarySection({ summary, ownerName, monthSales }: DashboardSummarySectionProps) {
  const delta = summary.todayDelta;
  const deltaPositive = delta >= 0;
  const monthLabel = getBnMonthLocative();

  return (
    <LinearGradient
      colors={[brand.primary, brand.dark, brand.darker]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={styles.decoLg} pointerEvents="none" />
      <View style={styles.decoSm} pointerEvents="none" />

      <Text style={styles.greeting} numberOfLines={1}>
        শুভ দিন, {ownerName} 🌿
      </Text>

      <View style={styles.cashBlock}>
        <View style={styles.cashTopRow}>
          <Text style={styles.cashLabel}>নগদ আছে</Text>
          <View style={[styles.deltaPill, deltaPositive ? styles.deltaUp : styles.deltaDown]}>
            <Text style={styles.deltaText}>আজ {formatTaka(delta, { showSign: true })}</Text>
          </View>
        </View>
        <TakaAmount amount={summary.cashInHand} size="hero" color={colors.white} style={styles.cashAmount} />
        <View style={styles.salesRow}>
          <View style={styles.salesItem}>
            <Text style={styles.salesLabel}>আজকের বিক্রি</Text>
            <Text style={styles.salesAmount}>{formatTaka(summary.todaySales)}</Text>
          </View>
          <View style={styles.salesDivider} />
          <View style={styles.salesItem}>
            <Text style={styles.salesLabel}>{monthLabel} বিক্রি</Text>
            <Text style={styles.salesAmount}>{formatTaka(monthSales)}</Text>
          </View>
        </View>
      </View>

      <SectionCard title="বকেয়া হিসাব">
        <View style={styles.balanceRow}>
          <View style={styles.balanceCell}>
            <View style={styles.balanceLabelRow}>
              <View style={[styles.dot, { backgroundColor: RECEIVE }]} />
              <Text style={styles.balanceLabel}>পাবেন</Text>
            </View>
            <Text style={[styles.balanceValue, { color: RECEIVE }]}>
              {formatTaka(summary.totalReceivable)}
            </Text>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceCell}>
            <View style={styles.balanceLabelRow}>
              <View style={[styles.dot, { backgroundColor: PAY }]} />
              <Text style={styles.balanceLabel}>দিবেন</Text>
            </View>
            <Text style={[styles.balanceValue, { color: PAY }]}>
              {formatTaka(summary.totalPayable)}
            </Text>
          </View>
        </View>
      </SectionCard>

      <SectionCard title="আজকের হিসাব">
        <View style={styles.todayRow}>
          <MetricCell label="বিক্রি" amount={summary.todaySales} color={RECEIVE} />
          <MetricCell label="ক্রয়" amount={summary.todayPurchases} bordered />
        </View>
        <View style={styles.todayRowDivider} />
        <View style={styles.todayRow}>
          <MetricCell label="আদায়" amount={summary.todayCollections} color={RECEIVE} />
          <MetricCell label="খরচ" amount={summary.todayExpenses} color={PAY} bordered />
        </View>
      </SectionCard>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
    overflow: 'hidden',
    position: 'relative',
  },
  decoLg: {
    position: 'absolute',
    right: -48,
    top: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  decoSm: {
    position: 'absolute',
    right: 28,
    bottom: 72,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  greeting: {
    ...typography.bodySm,
    color: 'rgba(255,255,255,0.92)',
    fontFamily: fonts.bengaliMedium,
  },
  cashBlock: {
    gap: spacing.xs,
    paddingBottom: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.15)',
  },
  cashTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cashLabel: {
    ...typography.label,
    color: LABEL,
  },
  cashAmount: {
    marginTop: 2,
    marginBottom: spacing.sm,
  },
  salesRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    marginTop: spacing.xs,
  },
  salesItem: {
    flex: 1,
    gap: 4,
  },
  salesDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: spacing.md,
    marginVertical: 2,
  },
  salesLabel: {
    ...typography.bodySm,
    color: 'rgba(255,255,255,0.78)',
    fontFamily: fonts.bengaliMedium,
  },
  salesAmount: {
    fontFamily: fonts.numeral,
    fontSize: 20,
    lineHeight: 26,
    color: colors.white,
  },
  deltaPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    flexShrink: 0,
  },
  deltaUp: { backgroundColor: 'rgba(46,125,50,0.45)' },
  deltaDown: { backgroundColor: 'rgba(211,47,47,0.45)' },
  deltaText: {
    ...typography.caption,
    color: colors.white,
    fontFamily: fonts.bengaliSemiBold,
  },
  sectionCard: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    padding: spacing.md,
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.caption,
    color: SECTION_TITLE,
    fontFamily: fonts.bengaliSemiBold,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  balanceCell: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.xs,
  },
  balanceDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 4,
  },
  balanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  balanceLabel: {
    ...typography.caption,
    color: LABEL,
    fontFamily: fonts.bengaliSemiBold,
  },
  balanceValue: {
    fontFamily: fonts.numeral,
    fontSize: 24,
    lineHeight: 30,
  },
  todayRow: {
    flexDirection: 'row',
  },
  todayRowDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    marginHorizontal: spacing.xs,
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: 4,
  },
  metricCellBorder: {
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.12)',
  },
  metricLabel: {
    ...typography.caption,
    color: LABEL,
    textAlign: 'center',
  },
  metricValue: {
    fontFamily: fonts.numeral,
    fontSize: 17,
    lineHeight: 22,
    color: colors.white,
    textAlign: 'center',
  },
});
