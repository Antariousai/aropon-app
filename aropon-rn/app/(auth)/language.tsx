import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { brand, colors, radius, spacing, typography } from '@/constants/theme';

export default function LanguageScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, setLanguage } = useAuth();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.hero}>
        <LinearGradient colors={[brand.primary, brand.dark, brand.darker]} style={styles.logoTile}>
          <Text style={styles.logoEmoji}>🏪</Text>
        </LinearGradient>
        <Text style={styles.appName}>আরোপন</Text>
        <Text style={styles.tagline}>দোকানের হিসাব, সহজে হাতের মুঠোয়</Text>
      </View>

      <View style={styles.cards}>
        {(['bn', 'en'] as const).map((lang) => (
          <Pressable
            key={lang}
            style={[styles.langCard, language === lang && styles.langCardActive]}
            onPress={() => setLanguage(lang)}
          >
            <Text style={styles.langTitle}>{lang === 'bn' ? 'বাংলা' : 'English'}</Text>
            <Text style={styles.langSub}>{lang === 'bn' ? 'Bangla' : 'ইংরেজি'}</Text>
            {language === lang ? <Text style={styles.check}>✓</Text> : null}
          </Pressable>
        ))}
      </View>

      <Button label="শুরু করুন →" onPress={() => router.push('/(auth)/phone')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.xxl,
    justifyContent: 'space-between',
  },
  hero: { alignItems: 'center', gap: spacing.md },
  logoTile: {
    width: 92,
    height: 92,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: { fontSize: 44 },
  appName: { ...typography.appTitle, color: colors.ink },
  tagline: { ...typography.body, color: colors.mutedDark, textAlign: 'center' },
  cards: { gap: spacing.md },
  langCard: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.xl,
    backgroundColor: colors.white,
  },
  langCardActive: { borderColor: colors.brand, backgroundColor: `${colors.brand}10` },
  langTitle: { ...typography.screenTitle, color: colors.ink },
  langSub: { ...typography.bodySm, color: colors.muted },
  check: { position: 'absolute', right: spacing.lg, top: spacing.lg, color: colors.brand, fontSize: 20 },
});
