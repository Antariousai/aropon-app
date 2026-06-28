import { useState, type ReactNode } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { BottomNavWithFab } from '@/components/nav/BottomNavWithFab';
import { QuickAddSheet } from '@/components/nav/QuickAddSheet';
import { colors } from '@/constants/theme';

const TAB_ROUTES: Record<string, string> = {
  home: '/(tabs)',
  accounting: '/(tabs)/accounting',
  inventory: '/(tabs)/inventory',
  more: '/(tabs)/more',
};

export type TabShellActive = 'home' | 'accounting' | 'inventory' | 'more';

interface TabShellProps {
  children: ReactNode;
  active: TabShellActive;
}

export function TabShell({ children, active }: TabShellProps) {
  const router = useRouter();
  const [fabOpen, setFabOpen] = useState(false);

  return (
    <View style={styles.root}>
      <View style={styles.content}>{children}</View>
      <BottomNavWithFab
        active={active}
        onTab={(key) => router.replace(TAB_ROUTES[key] as never)}
        onFab={() => setFabOpen(true)}
      />
      <QuickAddSheet visible={fabOpen} onClose={() => setFabOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flex: 1,
  },
});
