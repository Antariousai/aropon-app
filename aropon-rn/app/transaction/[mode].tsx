import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { NumericKeypad } from '@/components/ui/NumericKeypad';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Party, PaymentMethod, TransactionType } from '@/types/schema';
import { colors, spacing, typography } from '@/constants/theme';
import { toBnDigits } from '@/utils/bn-numerals';

const BN_TO_EN: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

const METHODS: { key: PaymentMethod; label: string; color: string }[] = [
  { key: 'cash', label: 'নগদ', color: colors.receive },
  { key: 'bkash', label: 'বিকাশ', color: '#E2136E' },
  { key: 'nagad', label: 'নগদ', color: '#F6921E' },
  { key: 'rocket', label: 'রকেট', color: '#8B3F9E' },
];

interface AmountPadProps {
  title: string;
  type: TransactionType;
  defaultCredit?: boolean;
}

export default function TransactionScreen() {
  const params = useLocalSearchParams<{ partyId?: string; mode?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { business } = useAuth();
  const { repo } = useRepository();

  const mode = String(params.mode ?? 'sale');
  const config: Record<string, AmountPadProps> = {
    sale: { title: 'নতুন বিক্রি', type: 'sale', defaultCredit: false },
    purchase: { title: 'নতুন ক্রয়', type: 'purchase', defaultCredit: true },
    receive: { title: 'টাকা আদায়', type: 'payment_in' },
    pay: { title: 'টাকা দেওয়া', type: 'payment_out' },
    expense: { title: 'খরচ', type: 'expense' },
  };
  const { title, type, defaultCredit } = config[mode] ?? config.sale;

  const [amountStr, setAmountStr] = useState('');
  const [isCredit, setIsCredit] = useState(defaultCredit ?? false);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [parties, setParties] = useState<Party[]>([]);
  const [partyId, setPartyId] = useState<string | undefined>(params.partyId);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!business) return;
    repo.getParties(business.id, 'customer').then(setParties);
  }, [business, repo]);

  const onKey = (key: string) => {
    if (key === 'back') {
      setAmountStr((s) => s.slice(0, -1));
      return;
    }
    setAmountStr((s) => s + key);
  };

  const amount = Number(
    amountStr
      .split('')
      .map((c) => BN_TO_EN[c] ?? c)
      .join('') || '0',
  );

  const save = async () => {
    if (!business || amount <= 0) return;
    setSaving(true);
    await repo.createTransaction({
      business_id: business.id,
      party_id: partyId ?? null,
      type,
      amount,
      payment_method: method,
      is_credit: type === 'sale' ? isCredit : false,
      note: title,
    });
    setSaving(false);
    router.back();
  };

  const selectedParty = parties.find((p) => p.id === partyId);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </Pressable>
        <Text style={styles.title}>{title}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <TakaAmount amount={amount} size="hero" color={colors.brand} style={styles.amount} />

        {type === 'sale' && (
          <View style={styles.toggle}>
            {[
              { label: 'নগদ', val: false },
              { label: 'বাকি', val: true },
            ].map((t) => (
              <Pressable
                key={t.label}
                style={[styles.toggleBtn, isCredit === t.val && styles.toggleActive]}
                onPress={() => setIsCredit(t.val)}
              >
                <Text style={[styles.toggleText, isCredit === t.val && styles.toggleTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {(isCredit || type === 'payment_in' || type === 'payment_out') && (
          <Card style={styles.partyPicker}>
            <Text style={styles.partyLabel}>খদ্দের</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {parties.map((p) => (
                <Pressable
                  key={p.id}
                  style={[styles.partyChip, partyId === p.id && styles.partyChipActive]}
                  onPress={() => setPartyId(p.id)}
                >
                  <Text style={styles.partyChipText}>{p.name}</Text>
                </Pressable>
              ))}
            </ScrollView>
            {selectedParty ? <Text style={styles.selectedParty}>{selectedParty.name}</Text> : null}
          </Card>
        )}

        <View style={styles.methods}>
          {METHODS.map((m) => (
            <Pressable
              key={m.key}
              style={[styles.methodChip, method === m.key && styles.methodActive]}
              onPress={() => setMethod(m.key)}
            >
              <View style={[styles.methodDot, { backgroundColor: m.color }]} />
              <Text style={styles.methodText}>{m.label}</Text>
            </Pressable>
          ))}
        </View>

        <NumericKeypad onKey={onKey} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          label={`সংরক্ষণ করুন · ${toBnDigits(amount)}`}
          onPress={save}
          loading={saving}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, gap: spacing.md },
  back: { fontSize: 24, color: colors.brand },
  title: { ...typography.screenTitle, color: colors.ink },
  content: { padding: spacing.lg, gap: spacing.lg },
  amount: { textAlign: 'center' },
  toggle: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
  toggleBtn: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  toggleActive: { borderColor: colors.brand, backgroundColor: `${colors.brand}15` },
  toggleText: { ...typography.body, color: colors.mutedDark },
  toggleTextActive: { color: colors.brand },
  partyPicker: { gap: spacing.sm },
  partyLabel: { ...typography.label, color: colors.mutedDark },
  partyChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
  },
  partyChipActive: { backgroundColor: `${colors.brand}20`, borderWidth: 1, borderColor: colors.brand },
  partyChipText: { ...typography.bodySm, color: colors.ink },
  selectedParty: { ...typography.caption, color: colors.brand },
  methods: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'center' },
  methodChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  methodActive: { borderColor: colors.brand },
  methodDot: { width: 8, height: 8, borderRadius: 4 },
  methodText: { ...typography.bodySm, color: colors.ink },
  footer: { padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
});
