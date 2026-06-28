import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { AroponIcon } from '@/components/icons/AroponIcon';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { buildReminderSms, reminderSmsUrl } from '@/lib/smsTemplate';
import type { Party, Transaction } from '@/types/schema';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

const TYPE_LABELS: Record<string, string> = {
  sale: 'বিক্রি',
  purchase: 'ক্রয়',
  payment_in: 'আদায়',
  payment_out: 'পরিশোধ',
  expense: 'খরচ',
};

function computeRunningBalances(txns: Transaction[]) {
  const sorted = [...txns].sort((a, b) => a.transaction_date.localeCompare(b.transaction_date));
  let running = 0;
  const rows = sorted.map((tx) => {
    let delta = 0;
    if (tx.type === 'sale' && tx.is_credit) delta = tx.amount;
    if (tx.type === 'purchase' && tx.is_credit) delta = -tx.amount;
    if (tx.type === 'payment_in') delta = -tx.amount;
    if (tx.type === 'payment_out') delta = tx.amount;
    running += delta;
    return { tx, running };
  });
  return rows.reverse();
}

export default function PartyLedgerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { business } = useAuth();
  const { repo } = useRepository();
  const [party, setParty] = useState<Party | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!id || !business) return;
    setLoading(true);
    setParty(await repo.getParty(String(id)));
    setTxns(await repo.getTransactions(business.id, String(id)));
    setLoading(false);
  }, [business, id, repo]);

  useEffect(() => {
    void load();
  }, [load]);

  const ledgerRows = useMemo(() => computeRunningBalances(txns), [txns]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.surface }}>
        <ScreenHeader title="খাতা" backFallback="/khata" />
        <ScreenLoader />
      </View>
    );
  }

  if (!party || !business) return null;

  const balanceColor = party.balance > 0 ? colors.receive : party.balance < 0 ? colors.pay : colors.muted;
  const smsBody = buildReminderSms(business.reminder_sms_template, {
    name: party.name,
    amount: party.balance,
    shop: business.name,
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <ScreenHeader
        title={party.name}
        backFallback="/khata"
        right={
          party.phone ? (
            <Pressable onPress={() => Linking.openURL(`tel:${party.phone}`)} style={styles.callBtn}>
              <AroponIcon name="mobilepay" size={22} />
            </Pressable>
          ) : undefined
        }
      />

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>{party.balance >= 0 ? 'আপনি পাবেন' : 'আপনি দিবেন'}</Text>
        <TakaAmount amount={Math.abs(party.balance)} color={balanceColor} size="lg" />
        <View style={styles.remindRow}>
          <Button
            label="SMS"
            variant="outline"
            onPress={() => party.phone && Linking.openURL(reminderSmsUrl(party.phone, smsBody))}
            style={{ flex: 1 }}
          />
          <Button
            label="WhatsApp"
            variant="outline"
            onPress={() =>
              party.phone &&
              Linking.openURL(
                `whatsapp://send?phone=88${party.phone.replace(/^0/, '')}&text=${encodeURIComponent(smsBody)}`,
              )
            }
            style={{ flex: 1 }}
          />
        </View>
      </View>

      {txns.length === 0 ? (
        <EmptyState title="কোনো লেনদেন নেই" icon="book" />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: 120 }}>
          {ledgerRows.map(({ tx, running }) => (
            <View key={tx.id} style={styles.txRow}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: tx.type === 'sale' || tx.type === 'payment_in' ? colors.receive : colors.pay },
                ]}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.txNote}>{tx.note ?? TYPE_LABELS[tx.type] ?? tx.type}</Text>
                <Text style={styles.txMeta}>
                  {tx.transaction_date} · {TYPE_LABELS[tx.type] ?? tx.type}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <TakaAmount
                  amount={tx.amount}
                  color={tx.type === 'sale' || tx.type === 'payment_in' ? colors.receive : colors.pay}
                />
                <TakaAmount amount={Math.abs(running)} color={colors.muted} size="sm" />
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          label="দিলাম −"
          variant="danger"
          onPress={() => router.push({ pathname: '/transaction/pay', params: { partyId: party.id } } as never)}
          style={{ flex: 1 }}
        />
        <Button
          label="পেলাম +"
          onPress={() =>
            router.push({ pathname: '/transaction/receive', params: { partyId: party.id } } as never)
          }
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  callBtn: {
    padding: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceCard: {
    margin: spacing.lg,
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: radius.lg,
    gap: spacing.sm,
  },
  balanceLabel: { ...typography.label, color: colors.mutedDark },
  remindRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  txNote: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  txMeta: { ...typography.caption, color: colors.muted },
  actions: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 0,
    flexDirection: 'row',
    gap: spacing.md,
  },
});
