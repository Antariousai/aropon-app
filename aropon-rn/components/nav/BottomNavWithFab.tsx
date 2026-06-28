import { View, Text, Pressable, StyleSheet } from 'react-native';
import { AroponIcon, type IconName } from '@/components/icons/AroponIcon';
import { FabButton } from '@/components/nav/QuickAddSheet';
import { colors, spacing, typography } from '@/constants/theme';

interface TabItem {
  key: string;
  label: string;
  icon: IconName;
}

const LEFT: TabItem[] = [
  { key: 'home', label: 'হোম', icon: 'home' },
  { key: 'accounting', label: 'হিসাব', icon: 'ledger' },
];
const RIGHT: TabItem[] = [
  { key: 'inventory', label: 'মালামাল', icon: 'inventory' },
  { key: 'more', label: 'আরো', icon: 'more' },
];

interface BottomNavWithFabProps {
  active: string;
  onTab: (key: string) => void;
  onFab: () => void;
}

function TabButton({
  item,
  active,
  onPress,
}: {
  item: TabItem;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.tab, !active && styles.tabInactive]} onPress={onPress}>
      <AroponIcon name={item.icon} size={30} />
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{item.label}</Text>
    </Pressable>
  );
}

export function BottomNavWithFab({ active, onTab, onFab }: BottomNavWithFabProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.side}>
        {LEFT.map((t) => (
          <TabButton key={t.key} item={t} active={active === t.key} onPress={() => onTab(t.key)} />
        ))}
      </View>
      <View style={styles.fabSlot}>
        <FabButton onPress={onFab} />
      </View>
      <View style={styles.side}>
        {RIGHT.map((t) => (
          <TabButton key={t.key} item={t} active={active === t.key} onPress={() => onTab(t.key)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: spacing.md,
    paddingTop: spacing.md,
    alignItems: 'flex-end',
  },
  side: { flex: 1, flexDirection: 'row', justifyContent: 'space-around' },
  fabSlot: { width: 80, alignItems: 'center' },
  tab: { alignItems: 'center', gap: 4, minWidth: 60, paddingVertical: 4 },
  tabInactive: { opacity: 0.55 },
  tabLabel: { ...typography.caption, color: colors.muted },
  tabLabelActive: { color: colors.brand, fontFamily: typography.sectionTitle.fontFamily, opacity: 1 },
});
