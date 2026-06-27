import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Transaction } from '@/types/schema';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

const SEGMENTS = ['ক্যাশবুক', 'আয়-ব্যয়', 'বাকি', 'রিপোর্ট'];

export default function AccountingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business } = useAuth();
  const { repo, refreshSync } = useRepository();
  const [segment, setSegment] = useState(0);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [cash, setCash] = useState(0);
  const [closeOpen, setCloseOpen] = useState(false);
  const [counted, setCounted] = useState('');

  const load = useCallback(async () => {
    if (!business) return;
    setTxns(await repo.getTransactions(business.id));
    const dash = await repo.getDashboard(business.id);
    setCash(dash.cashInHand);
  }, [business, repo]);

  useEffect(() => { load(); }, [load]);

  const income = txns.filter((t) => t.type === 'sale' || t.type === 'payment_in').reduce((s, t) => s + t.amount, 0);
  const expense = txns.filter((t) => ['expense', 'purchase', 'payment_out'].includes(t.type)).reduce((s, t) => s + t.amount, 0);
  let running = 0;

  const dayClose = async () => {
    if (!business) return;
    const countedCash = Number(counted) || 0;
    await repo.createDayClose(business.id, cash, countedCash);
    setCloseOpen(false);
    await refreshSync();
  };

  if (!business) return null;

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient colors={[brand.primary, brand.dark]} style={[styles.appBar, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>হিসাব</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.segScroll}>
          {SEGMENTS.map((s, i) => (
            <Pressable
              key={s}
              onPress={() => (i === 3 ? router.push('/reports') : setSegment(i))}
              style={[styles.seg, segment === i && styles.segActive]}
            >
              <Text style={[styles.segText, segment === i && styles.segTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 120 }}>
        <Text style={styles.date}>{new Date().toLocaleDateString('bn-BD')}</Text>
        <View style={styles.chips}>
          <View style={[styles.chip, { backgroundColor: '#E8F5E9' }]}><Text style={styles.chipLabel}>জমা</Text><TakaAmount amount={income} color={colors.receive} size="sm" /></View>
          <View style={[styles.chip, { backgroundColor: '#FFEBEE' }]}><Text style={styles.chipLabel}>খরচ</Text><TakaAmount amount={expense} color={colors.pay} size="sm" /></View>
          <View style={[styles.chip, { backgroundColor: '#E3F2FD' }]}><Text style={styles.chipLabel}>নিট</Text><TakaAmount amount={income - expense} color={colors.brand} size="sm" /></View>
        </View>

        {txns.map((t) => {
          const delta = t.type === 'sale' || t.type === 'payment_in' ? t.amount : -t.amount;
          running += delta;
          return (
            <View key={t.id} style={styles.entry}>
              <View style={{ flex: 1 }}>
                <Text style={styles.entryNote}>{t.note ?? t.type}</Text>
                <Text style={styles.entryMeta}>{t.transaction_date} · {t.payment_method}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <TakaAmount amount={t.amount} color={delta >= 0 ? colors.receive : colors.pay} showSign />
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Pressable style={styles.dayCloseBtn} onPress={() => setCloseOpen(true)}>
        <Text style={styles.dayCloseText}>দিন শেষের হিসাব মিলান</Text>
      </Pressable>

      <Modal visible={closeOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>দিন শেষ</Text>
            <TakaAmount amount={cash} />
            <TextInput style={styles.input} placeholder="গণনা করা নগদ" keyboardType="numeric" value={counted} onChangeText={setCounted} />
            <Button label="লক করুন" onPress={dayClose} />
            <Button label="বাতিল" variant="outline" onPress={() => setCloseOpen(false)} style={{ marginTop: spacing.sm }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  title: { ...typography.screenTitle, color: colors.white },
  segScroll: { marginTop: spacing.md },
  seg: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.2)', marginRight: spacing.sm },
  segActive: { backgroundColor: colors.white },
  segText: { ...typography.label, color: 'rgba(255,255,255,0.9)' },
  segTextActive: { color: colors.brand },
  date: { ...typography.body, color: colors.mutedDark },
  chips: { flexDirection: 'row', gap: spacing.sm },
  chip: { flex: 1, padding: spacing.md, borderRadius: radius.md, gap: 4 },
  chipLabel: { ...typography.caption, color: colors.mutedDark },
  entry: { flexDirection: 'row', backgroundColor: colors.white, padding: spacing.md, borderRadius: radius.md, gap: spacing.md },
  entryNote: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  entryMeta: { ...typography.caption, color: colors.muted },
  dayCloseBtn: { position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: 90, borderWidth: 1.5, borderColor: colors.brand, borderRadius: radius.lg, padding: spacing.md, alignItems: 'center', backgroundColor: colors.white },
  dayCloseText: { ...typography.body, color: colors.brand, fontFamily: fonts.bengaliSemiBold },
  modalBackdrop: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end' },
  modal: { backgroundColor: colors.white, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.xxl, gap: spacing.md },
  modalTitle: { ...typography.screenTitle, color: colors.ink },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md, ...typography.body },
});
