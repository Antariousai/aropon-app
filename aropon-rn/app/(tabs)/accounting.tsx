import { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Party, Transaction } from '@/types/schema';
import { todayISO, toBnDigits } from '@/utils/bn-numerals';
import { brand, colors, fonts, radius, spacing, typography } from '@/constants/theme';

const SEGMENTS = ['ক্যাশবুক', 'আয়-ব্যয়', 'বাকি', 'রিপোর্ট'];

const TYPE_LABELS: Record<string, string> = {
  sale: 'বিক্রি',
  purchase: 'ক্রয়',
  payment_in: 'আদায়',
  payment_out: 'পরিশোধ',
  expense: 'খরচ',
};

export default function AccountingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { business } = useAuth();
  const { repo, refreshSync } = useRepository();
  const { showSuccess, showError } = useToast();
  const [segment, setSegment] = useState(0);
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [parties, setParties] = useState<Party[]>([]);
  const [cash, setCash] = useState(0);
  const [loading, setLoading] = useState(true);
  const [closeOpen, setCloseOpen] = useState(false);
  const [counted, setCounted] = useState('');
  const [dayLocked, setDayLocked] = useState(false);
  const [closing, setClosing] = useState(false);

  const load = useCallback(async () => {
    if (!business) return;
    setLoading(true);
    const [transactions, dash, allParties, locked] = await Promise.all([
      repo.getTransactions(business.id),
      repo.getDashboard(business.id),
      repo.getParties(business.id),
      repo.isDayLocked(business.id, todayISO()),
    ]);
    setTxns(transactions);
    setCash(dash.cashInHand);
    setParties(allParties);
    setDayLocked(locked);
    setLoading(false);
  }, [business, repo]);

  useEffect(() => {
    void load();
  }, [load]);

  const income = txns
    .filter((t) => t.type === 'sale' || t.type === 'payment_in')
    .reduce((s, t) => s + t.amount, 0);
  const expense = txns
    .filter((t) => ['expense', 'purchase', 'payment_out'].includes(t.type))
    .reduce((s, t) => s + t.amount, 0);
  const incomeTxns = txns.filter((t) => t.type === 'sale' || t.type === 'payment_in');
  const expenseTxns = txns.filter((t) => ['expense', 'purchase', 'payment_out'].includes(t.type));
  const totalReceivable = parties.filter((p) => p.balance > 0).reduce((s, p) => s + p.balance, 0);
  const totalPayable = parties.filter((p) => p.balance < 0).reduce((s, p) => s + Math.abs(p.balance), 0);
  const topDebtors = [...parties]
    .filter((p) => p.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 5);

  const countedCash = Number(counted) || 0;
  const diff = countedCash - cash;

  const openDayClose = () => {
    if (dayLocked) {
      showError('আজকের হিসাব ইতিমধ্যে লক করা হয়েছে');
      return;
    }
    setCounted('');
    setCloseOpen(true);
  };

  const dayClose = async () => {
    if (!business || dayLocked) return;
    setClosing(true);
    try {
      await repo.createDayClose(business.id, cash, countedCash);
      setCloseOpen(false);
      setDayLocked(true);
      await refreshSync();
      showSuccess('দিন শেষের হিসাব লক হয়েছে');
      const summary = `দিন শেষ · প্রত্যাশিত ৳${toBnDigits(cash)} · গণনা ৳${toBnDigits(countedCash)} · পার্থক্য ৳${toBnDigits(diff)}`;
      await Share.share({ message: summary }).catch(() => {});
      await load();
    } catch {
      showError('দিন শেষ ব্যর্থ');
    }
    setClosing(false);
  };

  if (!business) return null;

  let running = 0;

  const renderCashbook = () => (
    <>
      <View style={styles.chips}>
        <View style={[styles.chip, { backgroundColor: '#E8F5E9' }]}>
          <Text style={styles.chipLabel}>জমা</Text>
          <TakaAmount amount={income} color={colors.receive} size="sm" />
        </View>
        <View style={[styles.chip, { backgroundColor: '#FFEBEE' }]}>
          <Text style={styles.chipLabel}>খরচ</Text>
          <TakaAmount amount={expense} color={colors.pay} size="sm" />
        </View>
        <View style={[styles.chip, { backgroundColor: '#E3F2FD' }]}>
          <Text style={styles.chipLabel}>নিট</Text>
          <TakaAmount amount={income - expense} color={colors.brand} size="sm" />
        </View>
      </View>
      {txns.length === 0 ? (
        <EmptyState title="আজ কোনো লেনদেন নেই" icon="book" />
      ) : (
        txns.map((t) => {
          const delta = t.type === 'sale' || t.type === 'payment_in' ? t.amount : -t.amount;
          running += delta;
          return (
            <View key={t.id} style={styles.entry}>
              <View style={[styles.entryDot, { backgroundColor: delta >= 0 ? colors.receive : colors.pay }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.entryNote}>{t.note ?? TYPE_LABELS[t.type] ?? t.type}</Text>
                <Text style={styles.entryMeta}>
                  {t.transaction_date} · {t.payment_method}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <TakaAmount amount={t.amount} color={delta >= 0 ? colors.receive : colors.pay} showSign />
                <TakaAmount amount={Math.abs(running)} color={colors.muted} size="sm" />
              </View>
            </View>
          );
        })
      )}
    </>
  );

  const renderIncomeExpense = () => (
    <>
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: '#E8F5E9' }]}>
          <Text style={styles.summaryLabel}>মোট আয়</Text>
          <TakaAmount amount={income} color={colors.receive} />
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#FFEBEE' }]}>
          <Text style={styles.summaryLabel}>মোট ব্যয়</Text>
          <TakaAmount amount={expense} color={colors.pay} />
        </View>
      </View>
      <Text style={styles.subSection}>আয়</Text>
      {incomeTxns.length === 0 ? (
        <Text style={styles.emptyLine}>কোনো আয় নেই</Text>
      ) : (
        incomeTxns.map((t) => (
          <View key={t.id} style={styles.entry}>
            <Text style={styles.entryNote}>{t.note ?? TYPE_LABELS[t.type]}</Text>
            <TakaAmount amount={t.amount} color={colors.receive} />
          </View>
        ))
      )}
      <Text style={styles.subSection}>ব্যয়</Text>
      {expenseTxns.length === 0 ? (
        <Text style={styles.emptyLine}>কোনো ব্যয় নেই</Text>
      ) : (
        expenseTxns.map((t) => (
          <View key={t.id} style={styles.entry}>
            <Text style={styles.entryNote}>{t.note ?? TYPE_LABELS[t.type]}</Text>
            <TakaAmount amount={t.amount} color={colors.pay} />
          </View>
        ))
      )}
    </>
  );

  const renderDue = () => (
    <>
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: '#E8F5E9' }]}>
          <Text style={styles.summaryLabel}>মোট পাবেন</Text>
          <TakaAmount amount={totalReceivable} color={colors.receive} />
        </View>
        <View style={[styles.summaryCard, { backgroundColor: '#FFEBEE' }]}>
          <Text style={styles.summaryLabel}>মোট দিবেন</Text>
          <TakaAmount amount={totalPayable} color={colors.pay} />
        </View>
      </View>
      <Pressable style={styles.linkRow} onPress={() => router.push('/khata')}>
        <Text style={styles.linkText}>খাতা দেখুন</Text>
        <Text style={styles.chevron}>›</Text>
      </Pressable>
      <Text style={styles.subSection}>শীর্ষ বাকিদার</Text>
      {topDebtors.length === 0 ? (
        <Text style={styles.emptyLine}>কোনো বাকি নেই</Text>
      ) : (
        topDebtors.map((p) => (
          <Pressable
            key={p.id}
            style={styles.entry}
            onPress={() => router.push({ pathname: '/party/[id]', params: { id: p.id } })}
          >
            <Text style={styles.entryNote}>{p.name}</Text>
            <TakaAmount amount={p.balance} color={colors.receive} size="sm" />
          </Pressable>
        ))
      )}
    </>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.surface }}>
      <LinearGradient
        colors={[brand.primary, brand.dark]}
        style={[styles.appBar, { paddingTop: insets.top + 8 }]}
      >
        <Text style={styles.title}>হিসাব</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.segScroll}>
          {SEGMENTS.map((s, i) => (
            <Pressable
              key={s}
              onPress={() => {
                if (i === 3) {
                  router.push('/reports');
                  return;
                }
                setSegment(i);
              }}
              style={[styles.seg, segment === i && i !== 3 && styles.segActive]}
            >
              <Text style={[styles.segText, segment === i && i !== 3 && styles.segTextActive]}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </LinearGradient>

      {loading ? (
        <ScreenLoader />
      ) : (
        <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 120 }}>
          <Text style={styles.date}>{new Date().toLocaleDateString('bn-BD')}</Text>
          {segment === 0 && renderCashbook()}
          {segment === 1 && renderIncomeExpense()}
          {segment === 2 && renderDue()}
        </ScrollView>
      )}

      {segment === 0 ? (
        <Pressable
          style={[styles.dayCloseBtn, dayLocked && styles.dayCloseLocked]}
          onPress={openDayClose}
        >
          <Text style={styles.dayCloseText}>
            {dayLocked ? 'আজকের হিসাব লক করা হয়েছে' : 'দিন শেষের হিসাব মিলান'}
          </Text>
        </Pressable>
      ) : null}

      <Modal visible={closeOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>দিন শেষ</Text>
            <Text style={styles.modalLabel}>প্রত্যাশিত নগদ</Text>
            <TakaAmount amount={cash} />
            <TextInput
              style={styles.input}
              placeholder="গণনা করা নগদ"
              keyboardType="numeric"
              value={counted}
              onChangeText={setCounted}
            />
            {counted.length > 0 ? (
              <Text
                style={[
                  styles.diffText,
                  diff === 0 ? styles.diffMatch : styles.diffMismatch,
                ]}
              >
                পার্থক্য: ৳{toBnDigits(Math.abs(diff))} {diff === 0 ? '· মিলেছে ✓' : diff > 0 ? '· বেশি' : '· কম'}
              </Text>
            ) : null}
            <Button label="লক করুন" onPress={dayClose} loading={closing} disabled={dayLocked} />
            <Button
              label="বাতিল"
              variant="outline"
              onPress={() => setCloseOpen(false)}
              style={{ marginTop: spacing.sm }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  appBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  title: { ...typography.screenTitle, color: colors.white },
  segScroll: { marginTop: spacing.md },
  seg: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginRight: spacing.sm,
  },
  segActive: { backgroundColor: colors.white },
  segText: { ...typography.label, color: 'rgba(255,255,255,0.9)' },
  segTextActive: { color: colors.brand },
  date: { ...typography.body, color: colors.mutedDark },
  chips: { flexDirection: 'row', gap: spacing.sm },
  chip: { flex: 1, padding: spacing.md, borderRadius: radius.md, gap: 4 },
  chipLabel: { ...typography.caption, color: colors.mutedDark },
  entry: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.md,
    alignItems: 'center',
  },
  entryDot: { width: 10, height: 10, borderRadius: 5 },
  entryNote: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink, flex: 1 },
  entryMeta: { ...typography.caption, color: colors.muted },
  summaryRow: { flexDirection: 'row', gap: spacing.sm },
  summaryCard: { flex: 1, padding: spacing.lg, borderRadius: radius.lg, gap: spacing.xs },
  summaryLabel: { ...typography.label, color: colors.mutedDark },
  subSection: { ...typography.sectionTitle, color: colors.ink, marginTop: spacing.sm },
  emptyLine: { ...typography.bodySm, color: colors.muted, textAlign: 'center', paddingVertical: spacing.lg },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  linkText: { ...typography.body, color: colors.brand, flex: 1 },
  chevron: { fontSize: 22, color: colors.muted },
  dayCloseBtn: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    bottom: 90,
    borderWidth: 1.5,
    borderColor: colors.brand,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.white,
  },
  dayCloseLocked: { borderColor: colors.muted, opacity: 0.85 },
  dayCloseText: { ...typography.body, color: colors.brand, fontFamily: fonts.bengaliSemiBold },
  modalBackdrop: { flex: 1, backgroundColor: colors.scrim, justifyContent: 'flex-end' },
  modal: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xxl,
    gap: spacing.md,
  },
  modalTitle: { ...typography.screenTitle, color: colors.ink },
  modalLabel: { ...typography.caption, color: colors.muted },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    ...typography.body,
  },
  diffText: { ...typography.bodySm, textAlign: 'center' },
  diffMatch: { color: colors.receive },
  diffMismatch: { color: colors.pay },
});
