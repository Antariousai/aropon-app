import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { AroponIcon, type IconName } from '@/components/icons/AroponIcon';
import { brand, colors, radius, spacing, typography } from '@/constants/theme';

const ACTIONS: { label: string; icon: IconName; route: string }[] = [
  { label: 'নতুন বিক্রি', icon: 'orders', route: '/transaction/sale' },
  { label: 'নতুন ক্রয়', icon: 'grocery', route: '/transaction/purchase' },
  { label: 'টাকা আদায়', icon: 'income', route: '/transaction/receive' },
  { label: 'টাকা দেওয়া', icon: 'expense', route: '/transaction/pay' },
  { label: 'খরচ', icon: 'wallet', route: '/transaction/expense' },
];

interface QuickAddSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function QuickAddSheet({ visible, onClose }: QuickAddSheetProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  if (!visible) return null;

  return (
    <Pressable style={styles.overlay} onPress={onClose}>
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 80 }]}>
        <View style={styles.handle} />
        <Text style={styles.title}>দ্রুত যোগ করুন</Text>
        {ACTIONS.map((a) => (
          <Pressable
            key={a.route}
            style={styles.row}
            onPress={() => {
              onClose();
              router.push(a.route as never);
            }}
          >
            <AroponIcon name={a.icon} size={34} />
            <Text style={styles.rowLabel}>{a.label}</Text>
          </Pressable>
        ))}
      </View>
    </Pressable>
  );
}

export function FabButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable style={styles.fabWrap} onPress={onPress}>
      <LinearGradient
        colors={[brand.fabStart, brand.fabEnd]}
        style={styles.fab}
      >
        <Text style={styles.fabIcon}>＋</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
    justifyContent: 'flex-end',
    zIndex: 100,
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.sm,
  },
  title: { ...typography.screenTitle, color: colors.ink, marginBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    minHeight: spacing.touchMin,
  },
  rowLabel: { ...typography.body, color: colors.ink },
  fabWrap: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 28,
    zIndex: 10,
  },
  fab: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 5,
    borderColor: colors.white,
    shadowColor: brand.fabStart,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabIcon: { fontSize: 34, color: colors.white, lineHeight: 38 },
});
