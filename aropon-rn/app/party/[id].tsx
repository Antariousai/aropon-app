import { useCallback, useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Party, Transaction } from '@/types/schema';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

export default function PartyLedgerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { business } = useAuth();
  const { repo } = useRepository();
  const [party, setParty] = useState<Party | null>(null);
  const [txns, setTxns] = useState<Transaction[]>([]);

  const load = useCallback(async () => {
    if (!id || !business) return;
    setParty(await repo.getParty(String(id)));
    setTxns(await repo.getTransactions(business.id, String(id)));
  }, [business, id, repo]);

  useEffect(() => { load(); }, [load]);

  if (!party || !business) return null;
  const balanceColor = party.balance > 0 ? colors.receive : party.balance < 0 ? colors.pay : colors.muted;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient colors={[brand.primary, brand.dark]} style={[styles.appBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>←</Text></Pressable>
        <Text style={styles.name}>{party.name}</Text>
      </LinearGradient>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>{party.balance >= 0 ? 'আপনি পাবেন' : 'আপনি দিবেন'}</Text>
        <TakaAmount amount={Math.abs(party.balance)} color={balanceColor} size="lg" />
        <View style={styles.remindRow}>
          <Button label="SMS" variant="outline" onPress={() => party.phone && Linking.openURL(`sms:${party.phone}?body=${encodeURIComponent(`বাকি ৳${party.balance} — ${business.name}`)}`)} style={{ flex: 1 }} />
          <Button label="WhatsApp" variant="outline" onPress={() => party.phone && Linking.openURL(`whatsapp://send?phone=88${party.phone.replace(/^0/, '')}&text=${encodeURIComponent(`বাকি ৳${party.balance}`)}`)} style={{ flex: 1 }} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm, paddingBottom: 120 }}>
        {txns.map((t) => (
          <View key={t.id} style={styles.txRow}>
            <View style={[styles.dot, { backgroundColor: t.type === 'sale' || t.type === 'payment_in' ? colors.receive : colors.pay }]} />
            <View style={{ flex: 1 }}>
              <Text style={styles.txNote}>{t.note ?? t.type}</Text>
              <Text style={styles.txMeta}>{t.transaction_date}</Text>
            </View>
            <TakaAmount amount={t.amount} color={t.type === 'sale' || t.type === 'payment_in' ? colors.receive : colors.pay} />
          </View>
        ))}
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
        <Button label="দিলাম −" variant="danger" onPress={() => router.push({ pathname: '/transaction/pay', params: { partyId: party.id } })} style={{ flex: 1 }} />
        <Button label="পেলাম +" onPress={() => router.push({ pathname: '/transaction/receive', params: { partyId: party.id } })} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: { paddingHorizontal: spacing.xxl, paddingBottom: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  back: { fontSize: 24, color: colors.white },
  name: { ...typography.screenTitle, color: colors.white, flex: 1 },
  balanceCard: { margin: spacing.lg, backgroundColor: colors.white, padding: spacing.lg, borderRadius: radius.lg, gap: spacing.sm },
  balanceLabel: { ...typography.label, color: colors.mutedDark },
  remindRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  txRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.md },
  dot: { width: 10, height: 10, borderRadius: 5 },
  txNote: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  txMeta: { ...typography.caption, color: colors.muted },
  actions: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: 0, flexDirection: 'row', gap: spacing.md },
});
