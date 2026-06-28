import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { ScreenLoader } from '@/components/ui/ScreenLoader';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { useRepository } from '@/context/RepositoryContext';
import type { LearningItem } from '@/types/schema';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

export default function LearningScreen() {
  const insets = useSafeAreaInsets();
  const { language } = useAuth();
  const { repo } = useRepository();
  const [items, setItems] = useState<LearningItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    setLoading(true);
    setItems(await repo.getLearningItems());
    setLoading(false);
  }, [repo]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = items.filter((i) => !dismissed.has(i.id));

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom }]}>
      <ScreenHeader title="ব্যবসা শিক্ষা" backFallback="/(tabs)/more" />
      {loading ? (
        <ScreenLoader />
      ) : visible.length === 0 ? (
        <EmptyState icon="book" title="শীঘ্রই নতুন টিপস আসছে" />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {visible.map((item) => {
            const title = language === 'en' ? item.title_en : item.title_bn;
            const summary = language === 'en' ? item.summary_en : item.summary_bn;
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.chip}>
                    <Text style={styles.chipText}>{item.category}</Text>
                  </View>
                  {item.is_new ? (
                    <View style={styles.newBadge}>
                      <Text style={styles.newText}>নতুন</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.body}>{summary}</Text>
                <Pressable onPress={() => setDismissed((s) => new Set(s).add(item.id))}>
                  <Text style={styles.dismiss}>পড়েছি</Text>
                </Pressable>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  content: { padding: spacing.lg, gap: spacing.md },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: `${colors.brand}15`,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  chipText: { ...typography.caption, color: colors.brand },
  newBadge: { backgroundColor: colors.amber, paddingHorizontal: spacing.sm, borderRadius: radius.pill },
  newText: { ...typography.caption, color: colors.white },
  title: { ...typography.body, fontFamily: fonts.bengaliSemiBold, color: colors.ink },
  body: { ...typography.bodySm, color: colors.mutedDark, lineHeight: 22 },
  dismiss: { ...typography.caption, color: colors.brand, marginTop: spacing.xs },
});
