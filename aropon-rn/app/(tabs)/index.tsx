import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DashboardSummarySection } from '@/components/home/DashboardSummarySection';
import { AroponIcon } from '@/components/icons/AroponIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { DashboardSummary, Transaction } from '@/types/schema';
import { brand, colors, spacing, typography } from '@/constants/theme';
import { toBnDigits } from '@/utils/bn-numerals';

const QUICK_ACTIONS = [
  { label: 'নতুন বিক্রি', icon: 'orders' as const, route: '/transaction/sale', bg: '#eef7fc' },
  { label: 'নতুন ক্রয়', icon: 'grocery' as const, route: '/transaction/purchase', bg: '#fff4eb' },
  { label: 'টাকা আদায়', icon: 'income' as const, route: '/transaction/receive', bg: '#eafaf3' },
  { label: 'নতুন খদ্দের', icon: 'customers' as const, route: '/khata', bg: '#fdeef1' },
  { label: 'খরচ', icon: 'expense' as const, route: '/transaction/expense', bg: '#fdeef1' },
  { label: 'স্টক', icon: 'inventory' as const, route: '/(tabs)/inventory', bg: '#f5efe8' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business, session } = useAuth();
  const { repo, syncState, refreshSync } = useRepository();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [monthSales, setMonthSales] = useState(0);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!business) {
      setSummary(null);
      setRecent([]);
      setMonthSales(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    const dash = await repo.getDashboard(business.id);
    const report = await repo.getReport(business.id, 30);
    const txs = await repo.getTransactions(business.id);
    setSummary(dash);
    setMonthSales(report.sales);
    setRecent(txs.slice(0, 5));
    setLoading(false);
  }, [business, repo]);

  useEffect(() => {
    void load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshSync();
    await load();
    setRefreshing(false);
  };

  const syncColor =
    syncState === 'online' ? colors.syncOnline : syncState === 'pending' ? colors.syncPending : colors.syncOffline;

  const today = new Date().toLocaleDateString('bn-BD', { day: 'numeric', month: 'long' });
  const alertCount =
    (summary?.dueInstallmentCount ?? 0) + (summary?.lowStockCount ?? 0);

  if (!session || !business) {
    return null;
  }

  if (loading && !summary) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <ScreenLoader />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.appBar}>
        <View style={styles.appBarLeft}>
          <View style={styles.shopLogoTile}>
            <Text style={styles.shopLogoText}>{(business?.name ?? 'আ').charAt(0)}</Text>
            <View style={[styles.logoSyncDot, { backgroundColor: syncColor }]} />
          </View>
          <View>
            <Text style={styles.shopName}>{business?.name ?? 'আরোপন'}</Text>
            <Text style={styles.date}>{today}</Text>
          </View>
        </View>
        <Pressable
          style={styles.bellBtn}
          onPress={() => router.push('/notifications')}
          accessibilityLabel="বিজ্ঞপ্তি"
          hitSlop={8}
        >
          <AroponIcon name="bellHeader" size={28} />
          {alertCount > 0 ? (
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>
                {alertCount > 9 ? '৯+' : toBnDigits(alertCount)}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} />}
      >
        {summary ? (
          <DashboardSummarySection
            summary={summary}
            ownerName={business?.owner_name ?? 'মালিক'}
            monthSales={monthSales}
          />
        ) : null}

        <View style={styles.sectionHeader}>
          <AroponIcon name="flash" size={22} />
          <Text style={styles.sectionTitle}>দ্রুত কাজ</Text>
        </View>
        <View style={styles.grid}>
          {QUICK_ACTIONS.map((a) => (
            <Pressable
              key={a.label}
              style={[styles.actionTile, { backgroundColor: a.bg }]}
              onPress={() => router.push(a.route as never)}
            >
              <AroponIcon name={a.icon} size={32} />
              <Text style={styles.actionLabel}>{a.label}</Text>
            </Pressable>
          ))}
        </View>

        {(summary?.dueInstallmentCount ?? 0) > 0 ? (
          <Pressable style={styles.alert} onPress={() => router.push('/loans')}>
            <Text style={styles.alertText}>
              ⚠️ {toBnDigits(summary?.dueInstallmentCount ?? 0)}টি কিস্তি আজ পরিশোধের তারিখ
            </Text>
          </Pressable>
        ) : null}

        <Text style={styles.sectionTitle}>সাম্প্রতিক লেনদেন</Text>
        {recent.length === 0 ? (
          <EmptyState title="এখনো কোনো লেনদেন নেই" icon="orders" />
        ) : (
          recent.map((tx) => (
            <Card key={tx.id} style={styles.txRow}>
              <View style={styles.txLeft}>
                <AroponIcon name={tx.type === 'expense' ? 'expense' : 'orders'} size={20} />
                <View>
                  <Text style={styles.txTitle}>{tx.note ?? tx.type}</Text>
                  <Text style={styles.txSub}>{tx.transaction_date}</Text>
                </View>
              </View>
              <TakaAmount
                amount={tx.amount}
                color={['sale', 'payment_in'].includes(tx.type) ? colors.receive : colors.pay}
              />
            </Card>
          ))
        )}
      </ScrollView>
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
  appBarLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  shopLogoTile: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoSyncDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.brand,
  },
  shopLogoText: { fontFamily: 'HindSiliguri_700Bold', fontSize: 18, color: colors.white },
  shopName: { ...typography.screenTitle, color: colors.white },
  date: { ...typography.bodySm, color: '#ffffffcc' },
  bellBtn: {
    position: 'relative',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.amber,
    borderWidth: 1.5,
    borderColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  bellBadgeText: {
    fontFamily: 'Outfit_700Bold',
    fontSize: 9,
    color: colors.white,
    lineHeight: 11,
  },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: 100 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  actionTile: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  actionLabel: { ...typography.caption, color: colors.ink, textAlign: 'center' },
  alert: {
    backgroundColor: `${colors.amber}20`,
    borderRadius: 14,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: `${colors.amber}50`,
  },
  alertText: { ...typography.bodySm, color: colors.ink },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  sectionTitle: { ...typography.sectionTitle, color: colors.ink },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  txTitle: { ...typography.bodySm, color: colors.ink },
  txSub: { ...typography.caption, color: colors.muted },
});
