import { View, StyleSheet, type ViewProps } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';

interface CardProps extends ViewProps {
  padded?: boolean;
}

export function Card({ children, style, padded = true, ...props }: CardProps) {
  return (
    <View style={[styles.card, padded && styles.padded, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#1e3c28',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  padded: { padding: spacing.lg },
});
