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
import { LinearGradient } from 'expo-linear-gradient';
import { AroponIcon } from '@/components/icons/AroponIcon';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { DashboardSummary, Transaction } from '@/types/schema';
import { brand, colors, spacing, typography } from '@/constants/theme';
import { formatTaka, toBnDigits } from '@/utils/bn-numerals';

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
  const { business } = useAuth();
  const { repo, syncState, refreshSync } = useRepository();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!business) return;
    const dash = await repo.getDashboard(business.id);
    const txs = await repo.getTransactions(business.id);
    setSummary(dash);
    setRecent(txs.slice(0, 5));
  }, [business, repo]);

  useEffect(() => {
    load();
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

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.appBar}>
        <View>
          <Text style={styles.shopName}>{business?.name ?? 'আরোপন'}</Text>
          <Text style={styles.date}>{today}</Text>
        </View>
        <View style={styles.appBarRight}>
          <View style={[styles.syncDot, { backgroundColor: syncColor }]} />
          <AroponIcon name="bell" size={26} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} />}
      >
        <LinearGradient colors={[brand.primary, brand.dark, brand.darker]} style={styles.hero}>
          <Text style={styles.heroLabel}>নগদ আছে</Text>
          <TakaAmount amount={summary?.cashInHand ?? 0} size="hero" color={colors.white} />
          <View style={styles.deltaPill}>
            <Text style={styles.deltaText}>
              আজ {formatTaka(summary?.todayDelta ?? 0, { showSign: true })}
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.balanceRow}>
          <Card style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>🟢 পাবেন</Text>
            <TakaAmount amount={summary?.totalReceivable ?? 0} color={colors.receive} size="card" />
          </Card>
          <Card style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>🔴 দিবেন</Text>
            <TakaAmount amount={summary?.totalPayable ?? 0} color={colors.pay} size="card" />
          </Card>
        </View>

        <Card style={styles.snapshot}>
          {[
            { label: 'বিক্রি', val: summary?.todaySales ?? 0, color: colors.receive },
            { label: 'ক্রয়', val: summary?.todayPurchases ?? 0, color: colors.mutedDark },
            { label: 'আদায়', val: summary?.todayCollections ?? 0, color: colors.receive },
            { label: 'খরচ', val: summary?.todayExpenses ?? 0, color: colors.pay },
          ].map((s, i) => (
            <View key={s.label} style={[styles.snapItem, i < 3 && styles.snapBorder]}>
              <Text style={styles.snapLabel}>{s.label}</Text>
              <TakaAmount amount={s.val} color={s.color} size="sm" />
            </View>
          ))}
        </Card>

        <View style={styles.grid}>
          {QUICK_ACTIONS.map((a) => (
            <Pressable
              key={a.label}
              style={[styles.actionTile, { backgroundColor: a.bg }]}
              onPress={() => router.push(a.route as never)}
            >
              <AroponIcon name={a.icon} size={27} />
              <Text style={styles.actionLabel}>{a.label}</Text>
            </Pressable>
          ))}
        </View>

        {(summary?.dueInstallmentCount ?? 0) > 0 ? (
          <Pressable style={styles.alert}>
            <Text style={styles.alertText}>
              ⚠️ {toBnDigits(summary?.dueInstallmentCount ?? 0)}টি কিস্তি আজ পরিশোধের তারিখ
            </Text>
          </Pressable>
        ) : null}

        <Text style={styles.sectionTitle}>সাম্প্রতিক লেনদেন</Text>
        {recent.map((tx) => (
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
        ))}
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
  shopName: { ...typography.screenTitle, color: colors.white },
  date: { ...typography.bodySm, color: '#ffffffcc' },
  appBarRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  syncDot: { width: 10, height: 10, borderRadius: 5 },
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: 100 },
  hero: { borderRadius: 20, padding: spacing.xl, gap: spacing.sm },
  heroLabel: { ...typography.body, color: '#ffffffcc' },
  deltaPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff25',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    marginTop: spacing.sm,
  },
  deltaText: { ...typography.bodySm, color: colors.white },
  balanceRow: { flexDirection: 'row', gap: spacing.md },
  balanceCard: { flex: 1 },
  balanceLabel: { ...typography.label, color: colors.mutedDark, marginBottom: spacing.xs },
  snapshot: { flexDirection: 'row', padding: 0, overflow: 'hidden' },
  snapItem: { flex: 1, alignItems: 'center', padding: spacing.md },
  snapBorder: { borderRightWidth: 1, borderRightColor: colors.border },
  snapLabel: { ...typography.caption, color: colors.muted, marginBottom: 4 },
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
  sectionTitle: { ...typography.sectionTitle, color: colors.ink },
  txRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  txTitle: { ...typography.bodySm, color: colors.ink },
  txSub: { ...typography.caption, color: colors.muted },
});
