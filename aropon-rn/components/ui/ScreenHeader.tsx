import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Href } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { goBackOr } from '@/lib/navigation';
import { brand, colors, spacing, typography } from '@/constants/theme';

interface ScreenHeaderProps {
  title: string;
  showBack?: boolean;
  backFallback?: Href;
  right?: ReactNode;
  children?: ReactNode;
}

export function ScreenHeader({
  title,
  showBack = true,
  backFallback = '/(tabs)',
  right,
  children,
}: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={[brand.primary, brand.dark]}
      style={[styles.appBar, { paddingTop: insets.top + spacing.sm }]}
    >
      <View style={styles.row}>
        {showBack ? (
          <Pressable onPress={() => goBackOr(backFallback)} hitSlop={8} style={styles.backBtn}>
            <Text style={styles.back}>←</Text>
          </Pressable>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {right ?? <View style={styles.backPlaceholder} />}
      </View>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  appBar: {
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    minWidth: spacing.touchMin,
    minHeight: spacing.touchMin,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backPlaceholder: {
    width: spacing.touchMin,
  },
  back: {
    fontSize: 24,
    color: colors.white,
    lineHeight: 28,
  },
  title: {
    ...typography.screenTitle,
    color: colors.white,
    flex: 1,
    textAlign: 'center',
  },
});
