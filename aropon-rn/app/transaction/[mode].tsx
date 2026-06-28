import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { goBackOr } from '@/lib/navigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { NumericKeypad } from '@/components/ui/NumericKeypad';
import { TakaAmount } from '@/components/ui/TakaAmount';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { Party, PaymentMethod, TransactionType } from '@/types/schema';
import { colors, fonts, spacing, typography } from '@/constants/theme';
import { toBnDigits } from '@/utils/bn-numerals';

const BN_TO_EN: Record<string, string> = {
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

const METHODS: { key: PaymentMethod; label: string }[] = [
  { key: 'cash',   label: 'নগদ' },
  { key: 'bkash',  label: 'বিকাশ' },
  { key: 'nagad',  label: 'নগদ' },
  { key: 'rocket', label: 'রকেট' },
];

function PaymentMethodIcon({ method, size = 22 }: { method: PaymentMethod; size?: number }) {
  const r = Math.round(size * 0.28);
  const fs = Math.round(size * 0.52);
  const lh = size;

  if (method === 'cash') {
    return (
      <View style={{ width: size, height: size }}>
        <View style={{
          position: 'absolute', right: 0, bottom: 0,
          width: size * 0.84, height: size * 0.62,
          backgroundColor: '#1B5E20', borderRadius: r, opacity: 0.55,
        }} />
        <View style={{
          position: 'absolute', left: 0, top: size * 0.18,
          width: size * 0.84, height: size * 0.62,
          backgroundColor: '#388E3C', borderRadius: r,
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Text style={{ color: '#fff', fontSize: fs - 2, fontFamily: fonts.bengaliBold, lineHeight: lh * 0.65 }}>৳</Text>
        </View>
      </View>
    );
  }

  const configs: Record<string, { bg: string; label: string; round?: boolean }> = {
    bkash:  { bg: '#E2136E', label: 'b',  round: false },
    nagad:  { bg: '#F6921E', label: 'ন',  round: true  },
    rocket: { bg: '#8B2FC9', label: '🚀', round: false },
  };
  const c = configs[method];
  return (
    <View style={{
      width: size, height: size,
      borderRadius: c.round ? size / 2 : r,
      backgroundColor: c.bg,
      alignItems: 'center', justifyContent: 'center',
    }}>
      <Text style={{ color: '#fff', fontSize: fs, fontFamily: fonts.latinBold, lineHeight: lh }}>{c.label}</Text>
    </View>
  );
}

interface AmountPadProps {
  title: string;
  type: TransactionType;
  defaultCredit?: boolean;
  needsParty?: boolean;
  partyType?: 'customer' | 'dealer';
}

export default function TransactionScreen() {
  const params = useLocalSearchParams<{ partyId?: string; mode?: string }>();
  const insets = useSafeAreaInsets();
  const { business } = useAuth();
  const { repo } = useRepository();
  const { showSuccess, showError } = useToast();

  const mode = String(params.mode ?? 'sale');
  const config: Record<string, AmountPadProps> = {
    sale: { title: 'নতুন বিক্রি', type: 'sale', defaultCredit: false, needsParty: false, partyType: 'customer' },
    purchase: { title: 'নতুন ক্রয়', type: 'purchase', defaultCredit: true, needsParty: true, partyType: 'dealer' },
    receive: { title: 'টাকা আদায়', type: 'payment_in', needsParty: true, partyType: 'customer' },
    pay: { title: 'টাকা দেওয়া', type: 'payment_out', needsParty: true, partyType: 'dealer' },
    expense: { title: 'খরচ', type: 'expense' },
  };
  const { title, type, defaultCredit, needsParty, partyType } = config[mode] ?? config.sale;

  const [amountStr, setAmountStr] = useState('');
  const [isCredit, setIsCredit] = useState(defaultCredit ?? false);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [parties, setParties] = useState<Party[]>([]);
  const [partyId, setPartyId] = useState<string | undefined>(params.partyId);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!business) return;
    const loadType = partyType ?? 'customer';
    repo.getParties(business.id, loadType).then(setParties);
  }, [business, repo, partyType]);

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

  const partyRequired =
    (type === 'sale' && isCredit) ||
    type === 'payment_in' ||
    type === 'payment_out' ||
    (type === 'purchase' && isCredit);

  const save = async () => {
    if (!business || amount <= 0) {
      showError('সঠিক পরিমাণ দিন');
      return;
    }
    if (partyRequired && !partyId) {
      showError(partyType === 'dealer' ? 'ডিলার বেছে নিন' : 'খদ্দের বেছে নিন');
      return;
    }
    setSaving(true);
    try {
      await repo.createTransaction({
        business_id: business.id,
        party_id: partyId ?? null,
        type,
        amount,
        payment_method: method,
        is_credit: type === 'sale' || type === 'purchase' ? isCredit : false,
        note: title,
      });
      showSuccess('সংরক্ষিত হয়েছে');
      goBackOr('/(tabs)');
    } catch {
      showError('সংরক্ষণ ব্যর্থ');
    }
    setSaving(false);
  };

  const selectedParty = parties.find((p) => p.id === partyId);
  const showPartyPicker =
    (type === 'sale' && isCredit) ||
    type === 'payment_in' ||
    type === 'payment_out' ||
    type === 'purchase';

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Pressable onPress={() => goBackOr('/(tabs)')}>
          <Text style={styles.back}>←</Text>
        </Pressable>
        <Text style={styles.title}>{title}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <TakaAmount amount={amount} size="hero" color={colors.brand} style={styles.amount} />

        {(type === 'sale' || type === 'purchase') && (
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

        {showPartyPicker && (
          <Card style={styles.partyPicker}>
            <Text style={styles.partyLabel}>{partyType === 'dealer' ? 'ডিলার' : 'খদ্দের'}</Text>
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
              <PaymentMethodIcon method={m.key} size={22} />
              <Text style={styles.methodText}>{m.label}</Text>
            </Pressable>
          ))}
        </View>

        <NumericKeypad onKey={onKey} />
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          label={`সংরক্ষণ করুন · ৳ ${toBnDigits(amount)}`}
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
  methodText: { ...typography.bodySm, color: colors.ink },
  footer: { padding: spacing.lg, borderTopWidth: 1, borderTopColor: colors.border },
});
