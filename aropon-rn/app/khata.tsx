import { useCallback, useEffect, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Party, PartyType } from '@/types/schema';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

export default function KhataScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business } = useAuth();
  const { repo } = useRepository();
  const [segment, setSegment] = useState<PartyType>('customer');
  const [parties, setParties] = useState<Party[]>([]);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    if (!business) return;
    setParties(await repo.getParties(business.id, segment));
  }, [business, repo, segment]);

  useEffect(() => { load(); }, [load]);

  if (!business) return null;

  const totalRecv = parties.filter((p) => p.balance > 0).reduce((s, p) => s + p.balance, 0);
  const filtered = parties.filter((p) => p.name.includes(query));

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient colors={[brand.primary, brand.dark]} style={[styles.appBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>←</Text></Pressable>
        <Text style={styles.title}>খাতা</Text>
        <View style={styles.segments}>
          {(['customer', 'dealer'] as PartyType[]).map((s) => (
            <Pressable key={s} onPress={() => setSegment(s)} style={[styles.seg, segment === s && styles.segActive]}>
              <Text style={[styles.segText, segment === s && styles.segTextActive]}>{s === 'customer' ? 'খদ্দের' : 'ডিলার'}</Text>
            </Pressable>
          ))}
        </View>
      </LinearGradient>

      <View style={styles.recvCard}>
        <Text style={styles.recvLabel}>মোট পাবেন</Text>
        <TakaAmount amount={totalRecv} color={colors.receive} />
      </View>

      <TextInput placeholder="খুঁজুন..." value={query} onChangeText={setQuery} style={styles.search} placeholderTextColor={colors.muted} />

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: 40 }}
        renderItem={({ item }) => {
          const color = item.balance > 0 ? colors.receive : item.balance < 0 ? colors.pay : colors.muted;
          return (
            <Pressable style={styles.tile} onPress={() => router.push({ pathname: '/party/[id]', params: { id: item.id } })}>
              <View style={[styles.avatar, { backgroundColor: color + '33' }]}>
                <Text style={[styles.avatarText, { color }]}>{item.name.charAt(0)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.activity}>{item.last_activity_at?.slice(0, 10) ?? '—'}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <TakaAmount amount={Math.abs(item.balance)} color={color} size="sm" />
                {item.balance > 0 && item.phone ? (
                  <Pressable onPress={() => Linking.openURL(`sms:${item.phone}?body=${encodeURIComponent(`বাকি ৳${item.balance} — ${business.name}`)}`)}>
                    <Text style={styles.remind}>মনে করান</Text>
                  </Pressable>
                ) : null}
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: { paddingHorizontal: spacing.xxl, paddingBottom: spacing.lg, borderBottomLeftRadius: 24, borderBottomRightRadius: 24, gap: spacing.sm },
  back: { fontSize: 24, color: colors.white },
  title: { ...typography.screenTitle, color: colors.white },
  segments: { flexDirection: 'row', gap: spacing.sm },
  seg: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.2)' },
  segActive: { backgroundColor: colors.white },
  segText: { ...typography.label, color: 'rgba(255,255,255,0.9)' },
  segTextActive: { color: colors.brand },
  recvCard: { margin: spacing.lg, backgroundColor: '#E8F5E9', padding: spacing.lg, borderRadius: radius.lg, gap: spacing.xs },
  recvLabel: { ...typography.label, color: colors.receive },
  search: { marginHorizontal: spacing.lg, backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, ...typography.body, borderWidth: 1, borderColor: colors.border },
  tile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.lg },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.bengaliBold, fontSize: 20 },
  name: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  activity: { ...typography.caption, color: colors.muted },
  remind: { ...typography.caption, color: colors.brand },
});
