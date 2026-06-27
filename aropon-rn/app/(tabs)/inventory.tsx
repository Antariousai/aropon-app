import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AroponIcon } from '@/components/icons/AroponIcon';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Product } from '@/types/schema';
import { toBnDigits } from '@/utils/bn-numerals';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

export default function InventoryScreen() {
  const insets = useSafeAreaInsets();
  const { business } = useAuth();
  const { repo } = useRepository();
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    if (!business) return;
    setProducts(await repo.getProducts(business.id));
  }, [business, repo]);

  useEffect(() => { load(); }, [load]);

  if (!business) return null;

  const stockValue = products.reduce((s, p) => s + p.sell_price * p.qty, 0);
  const lowCount = products.filter((p) => p.qty <= p.low_stock_threshold).length;
  const filtered = products.filter((p) => p.name.includes(query));

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient colors={[brand.primary, brand.dark]} style={[styles.appBar, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>মালামাল</Text>
        <View style={styles.banner}>
          <Text style={styles.bannerLabel}>স্টক মূল্য</Text>
          <TakaAmount amount={stockValue} color={colors.white} />
        </View>
        {lowCount > 0 ? <Text style={styles.lowAlert}>{toBnDigits(lowCount)} পণ্যের স্টক কম</Text> : null}
      </LinearGradient>

      <TextInput placeholder="খুঁজুন..." value={query} onChangeText={setQuery} style={styles.search} placeholderTextColor={colors.muted} />

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: 100 }}
        renderItem={({ item }) => {
          const low = item.qty <= item.low_stock_threshold;
          return (
            <View style={styles.row}>
              <View style={styles.thumb}><AroponIcon name="grocery" size={28} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={[styles.qty, low && { color: colors.pay }]}>
                  {toBnDigits(item.qty)} {item.unit}{low ? ' · স্টক কম' : ''}
                </Text>
              </View>
              <TakaAmount amount={item.sell_price} size="sm" />
            </View>
          );
        }}
      />

      <Pressable style={styles.fab}><Text style={styles.fabText}>+ পণ্য</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: { paddingHorizontal: spacing.xxl, paddingBottom: spacing.lg, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, gap: spacing.sm },
  title: { ...typography.screenTitle, color: colors.white },
  banner: { backgroundColor: 'rgba(255,255,255,0.15)', padding: spacing.md, borderRadius: radius.md, gap: 4 },
  bannerLabel: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
  lowAlert: { ...typography.caption, color: colors.amber, backgroundColor: 'rgba(249,168,37,0.2)', alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: radius.pill },
  search: { margin: spacing.lg, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: colors.border, ...typography.body },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.lg },
  thumb: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: '#FFF3E0', alignItems: 'center', justifyContent: 'center' },
  name: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  qty: { ...typography.caption, color: colors.mutedDark },
  fab: { position: 'absolute', right: spacing.lg, bottom: 90, backgroundColor: colors.brand, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderRadius: radius.pill },
  fabText: { ...typography.label, color: colors.white },
});
