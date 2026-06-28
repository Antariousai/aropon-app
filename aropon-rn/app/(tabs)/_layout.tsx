import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Redirect, Slot, usePathname, useRouter } from 'expo-router';
import { BottomNavWithFab } from '@/components/nav/BottomNavWithFab';
import { QuickAddSheet } from '@/components/nav/QuickAddSheet';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/constants/theme';

const TAB_ROUTES: Record<string, string> = {
  home: '/(tabs)',
  accounting: '/(tabs)/accounting',
  inventory: '/(tabs)/inventory',
  more: '/(tabs)/more',
};

function activeTab(pathname: string) {
  if (pathname.includes('/accounting')) return 'accounting';
  if (pathname.includes('/inventory')) return 'inventory';
  if (pathname.includes('/more')) return 'more';
  if (pathname.includes('/khata')) return 'home';
  return 'home';
}

export default function TabsLayout() {
  const pathname = usePathname();
  const router = useRouter();
  const { session, loading } = useAuth();
  const [fabOpen, setFabOpen] = useState(false);
  const active = activeTab(pathname);

  if (loading) {
    return (
      <View style={styles.root}>
        <ScreenLoader />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <View style={styles.root}>
      <Slot />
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
  root: { flex: 1, backgroundColor: colors.surface },
});
