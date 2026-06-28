import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AroponIcon } from '@/components/icons/AroponIcon';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { SearchField } from '@/components/ui/SearchField';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Product } from '@/types/schema';
import { toBnDigits } from '@/utils/bn-numerals';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

function matchesQuery(name: string, query: string) {
  return name.toLowerCase().includes(query.trim().toLowerCase());
}

export default function InventoryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business } = useAuth();
  const { repo } = useRepository();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!business) return;
    setLoading(true);
    setError('');
    try {
      setProducts(await repo.getProducts(business.id));
    } catch {
      setError('ডেটা লোড করা যায়নি');
    }
    setLoading(false);
  }, [business, repo]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!business) return null;

  const stockValue = products.reduce((s, p) => s + p.sell_price * p.qty, 0);
  const lowCount = products.filter((p) => p.qty <= p.low_stock_threshold).length;
  const filtered = products
    .filter((p) => matchesQuery(p.name, query))
    .filter((p) => !lowOnly || p.qty <= p.low_stock_threshold);
  const noResults = (query.trim().length > 0 || lowOnly) && filtered.length === 0;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient
        colors={[brand.primary, brand.dark]}
        style={[styles.appBar, { paddingTop: insets.top + 8 }]}
      >
        <Text style={styles.title}>মালামাল</Text>
        <View style={styles.banner}>
          <Text style={styles.bannerLabel}>স্টক মূল্য</Text>
          <TakaAmount amount={stockValue} color={colors.white} />
        </View>
        {lowCount > 0 ? (
          <Pressable onPress={() => setLowOnly((v) => !v)}>
            <Text style={[styles.lowAlert, lowOnly && styles.lowAlertActive]}>
              {toBnDigits(lowCount)} পণ্যের স্টক কম {lowOnly ? '· ফিল্টার চালু' : ''}
            </Text>
          </Pressable>
        ) : null}
      </LinearGradient>

      <SearchField value={query} onChangeText={setQuery} noResults={noResults} />

      {error ? (
        <Pressable style={styles.errorBanner} onPress={() => void load()}>
          <Text style={styles.errorText}>{error} · আবার চেষ্টা করুন</Text>
        </Pressable>
      ) : null}

      {loading ? (
        <ScreenLoader />
      ) : products.length === 0 ? (
        <EmptyState
          icon="grocery"
          title="কোনো পণ্য নেই"
          ctaLabel="+ পণ্য যোগ করুন"
          onCta={() => router.push('/product/new')}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: 100 }}
          renderItem={({ item }) => {
            const low = item.qty <= item.low_stock_threshold;
            return (
              <Pressable
                style={styles.row}
                onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}
              >
                <View style={styles.thumb}>
                  <AroponIcon name="grocery" size={32} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={[styles.qty, low && { color: colors.pay }]}>
                    {toBnDigits(item.qty)} {item.unit}
                    {low ? ' · স্টক কম' : ''}
                  </Text>
                </View>
                <TakaAmount amount={item.sell_price} size="sm" />
              </Pressable>
            );
          }}
        />
      )}

      <Pressable style={styles.fab} onPress={() => router.push('/product/new')}>
        <Text style={styles.fabText}>+ পণ্য</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: {
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: spacing.sm,
  },
  title: { ...typography.screenTitle, color: colors.white },
  banner: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    padding: spacing.md,
    borderRadius: radius.md,
    gap: 4,
  },
  bannerLabel: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  lowAlert: {
    ...typography.caption,
    color: colors.amber,
    backgroundColor: 'rgba(249,168,37,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  lowAlertActive: { backgroundColor: colors.amber, color: colors.white },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  thumb: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: '#FFF3E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  qty: { ...typography.caption, color: colors.mutedDark },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: 90,
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
  },
  fabText: { ...typography.label, color: colors.white },
  errorBanner: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    backgroundColor: `${colors.pay}15`,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  errorText: { ...typography.caption, color: colors.pay, textAlign: 'center' },
});
