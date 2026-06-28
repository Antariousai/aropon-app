import { ActivityIndicator, StyleSheet, View, type ViewStyle } from 'react-native';
import { colors } from '@/constants/theme';

interface ScreenLoaderProps {
  style?: ViewStyle;
}

export function ScreenLoader({ style }: ScreenLoaderProps) {
  return (
    <View style={[styles.wrap, style]}>
      <ActivityIndicator size="large" color={colors.brand} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
});
