import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

const FAQ = [
  { q: 'কিভাবে নতুন বিক্রি রেকর্ড করব?', a: 'নিচের + বাটনে চাপ দিয়ে "নতুন বিক্রি" বেছে নিন।' },
  { q: 'বাকি কিভাবে দেখব?', a: 'খাতা মেনু থেকে খদ্দের তালিকা দেখুন।' },
  { q: 'দিন শেষের হিসাব কোথায়?', a: 'হিসাব ট্যাব → দিন শেষের হিসাব মিলান।' },
];

export default function HelpScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <ScreenHeader title="সাহায্য" backFallback="/(tabs)/more" />
      <ScrollView contentContainerStyle={styles.content}>
        {FAQ.map((item) => (
          <View key={item.q} style={styles.card}>
            <Text style={styles.q}>{item.q}</Text>
            <Text style={styles.a}>{item.a}</Text>
          </View>
        ))}
        <Text style={styles.support} onPress={() => Linking.openURL('mailto:support@aropon.app')}>
          সাপোর্ট: support@aropon.app
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.xs },
  q: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  a: { ...typography.bodySm, color: colors.mutedDark, lineHeight: 22 },
  support: { ...typography.body, color: colors.brand, textAlign: 'center', marginTop: spacing.lg },
});
