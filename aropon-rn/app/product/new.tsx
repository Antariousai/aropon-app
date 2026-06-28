import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import { goBackOr } from '@/lib/navigation';
import { colors, spacing } from '@/constants/theme';

export default function NewProductScreen() {
  const insets = useSafeAreaInsets();
  const { business } = useAuth();
  const { repo } = useRepository();
  const { showSuccess, showError } = useToast();
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('পিস');
  const [qty, setQty] = useState('0');
  const [sellPrice, setSellPrice] = useState('');
  const [lowStock, setLowStock] = useState('5');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!business || !name.trim()) {
      showError('পণ্যের নাম দিন');
      return;
    }
    setLoading(true);
    try {
      await repo.createProduct(business.id, {
        name: name.trim(),
        unit,
        qty: Number(qty) || 0,
        sell_price: Number(sellPrice) || 0,
        low_stock_threshold: Number(lowStock) || 5,
      });
      showSuccess('পণ্য যোগ হয়েছে');
      goBackOr('/(tabs)/inventory');
    } catch {
      showError('সংরক্ষণ ব্যর্থ');
    }
    setLoading(false);
  };

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <ScreenHeader title="নতুন পণ্য" backFallback="/(tabs)/inventory" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Input label="পণ্যের নাম" value={name} onChangeText={setName} />
        <Input label="একক" value={unit} onChangeText={setUnit} />
        <Input label="পরিমাণ" value={qty} onChangeText={setQty} keyboardType="numeric" />
        <Input label="বিক্রয় মূল্য (৳)" value={sellPrice} onChangeText={setSellPrice} keyboardType="numeric" />
        <Input label="কম স্টক সতর্কতা" value={lowStock} onChangeText={setLowStock} keyboardType="numeric" />
        <Button label="সংরক্ষণ করুন" onPress={submit} loading={loading} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.xl, gap: spacing.md },
});
