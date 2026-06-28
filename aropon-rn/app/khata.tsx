import { useCallback, useEffect, useState } from 'react';
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabShell } from '@/components/nav/TabShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { SearchField } from '@/components/ui/SearchField';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { buildReminderSms, reminderSmsUrl } from '@/lib/smsTemplate';
import type { Party, PartyType } from '@/types/schema';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

function matchesQuery(name: string, query: string) {
  return name.toLowerCase().includes(query.trim().toLowerCase());
}

export default function KhataScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business } = useAuth();
  const { repo } = useRepository();
  const [segment, setSegment] = useState<PartyType>('customer');
  const [parties, setParties] = useState<Party[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (!business) return;
    setLoading(true);
    setError('');
    try {
      setParties(await repo.getParties(business.id, segment));
    } catch {
      setError('ডেটা লোড করা যায়নি');
    }
    setLoading(false);
  }, [business, repo, segment]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!business) return null;

  const totalRecv = parties.filter((p) => p.balance > 0).reduce((s, p) => s + p.balance, 0);
  const filtered = parties.filter((p) => matchesQuery(p.name, query));
  const noResults = query.trim().length > 0 && filtered.length === 0;

  return (
    <TabShell active="home">
      <ScreenHeader title="খাতা" backFallback="/(tabs)">
        <View style={styles.segments}>
          {(['customer', 'dealer'] as PartyType[]).map((s) => (
            <Pressable
              key={s}
              onPress={() => setSegment(s)}
              style={[styles.seg, segment === s && styles.segActive]}
            >
              <Text style={[styles.segText, segment === s && styles.segTextActive]}>
                {s === 'customer' ? 'খদ্দের' : 'ডিলার'}
              </Text>
            </Pressable>
          ))}
          <Pressable
            style={styles.addPill}
            onPress={() => router.push({ pathname: '/party/new', params: { type: segment } })}
          >
            <Text style={styles.addPillText}>+ নতুন</Text>
          </Pressable>
        </View>
      </ScreenHeader>

      <View style={styles.recvCard}>
        <Text style={styles.recvLabel}>মোট পাবেন</Text>
        <TakaAmount amount={totalRecv} color={colors.receive} />
      </View>

      <SearchField value={query} onChangeText={setQuery} noResults={noResults} />

      {error ? (
        <Pressable style={styles.errorBanner} onPress={() => void load()}>
          <Text style={styles.errorText}>{error} · আবার চেষ্টা করুন</Text>
        </Pressable>
      ) : null}

      {loading ? (
        <ScreenLoader />
      ) : parties.length === 0 ? (
        <EmptyState
          icon="customers"
          title={segment === 'customer' ? 'কোনো খদ্দের নেই' : 'কোনো ডিলার নেই'}
          ctaLabel="+ নতুন যোগ করুন"
          onCta={() => router.push({ pathname: '/party/new', params: { type: segment } })}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: insets.bottom + 100 }}
          renderItem={({ item }) => {
            const color = item.balance > 0 ? colors.receive : item.balance < 0 ? colors.pay : colors.muted;
            return (
              <Pressable
                style={styles.tile}
                onPress={() => router.push({ pathname: '/party/[id]', params: { id: item.id } })}
              >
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
                    <Pressable
                      onPress={() =>
                        Linking.openURL(
                          reminderSmsUrl(
                            item.phone!,
                            buildReminderSms(business.reminder_sms_template, {
                              name: item.name,
                              amount: item.balance,
                              shop: business.name,
                            }),
                          ),
                        )
                      }
                    >
                      <Text style={styles.remind}>মনে করান</Text>
                    </Pressable>
                  ) : null}
                </View>
              </Pressable>
            );
          }}
        />
      )}
    </TabShell>
  );
}

const styles = StyleSheet.create({
  segments: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap', alignItems: 'center' },
  seg: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  segActive: { backgroundColor: colors.white },
  segText: { ...typography.label, color: 'rgba(255,255,255,0.9)' },
  segTextActive: { color: colors.brand },
  addPill: {
    marginLeft: 'auto',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  addPillText: { ...typography.caption, color: colors.white, fontFamily: fonts.bengaliSemiBold },
  recvCard: {
    margin: spacing.lg,
    backgroundColor: '#E8F5E9',
    padding: spacing.lg,
    borderRadius: radius.lg,
    gap: spacing.xs,
  },
  recvLabel: { ...typography.label, color: colors.receive },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  avatar: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.bengaliBold, fontSize: 20 },
  name: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  activity: { ...typography.caption, color: colors.muted },
  remind: { ...typography.caption, color: colors.brand },
  errorBanner: {
    marginHorizontal: spacing.lg,
    backgroundColor: `${colors.pay}15`,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  errorText: { ...typography.caption, color: colors.pay, textAlign: 'center' },
});
