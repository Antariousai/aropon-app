import { View, Text, TextInput, StyleSheet } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  noResults?: boolean;
  noResultsText?: string;
}

export function SearchField({
  value,
  onChangeText,
  placeholder = 'খুঁজুন...',
  noResults,
  noResultsText = 'কিছু পাওয়া যায়নি',
}: SearchFieldProps) {
  return (
    <View style={styles.wrap}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={styles.input}
        autoCorrect={false}
      />
      {noResults ? <Text style={styles.noResults}>{noResultsText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  input: {
    marginHorizontal: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...typography.body,
    color: colors.ink,
  },
  noResults: {
    ...typography.caption,
    color: colors.muted,
    textAlign: 'center',
    marginHorizontal: spacing.lg,
  },
});
