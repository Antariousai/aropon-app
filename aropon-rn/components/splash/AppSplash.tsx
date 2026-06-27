import { useEffect } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Image } from 'expo-image';

interface AppSplashProps {
  onFinish: () => void;
}

export function AppSplash({ onFinish }: AppSplashProps) {
  const opacity = new Animated.Value(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }).start(
        onFinish,
      );
    }, 1800);
    return () => clearTimeout(timer);
  }, [onFinish, opacity]);

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Image
        source={require('@/assets/branding/logo-lockup.png')}
        style={styles.logo}
        contentFit="contain"
      />
      <Image
        source={require('@/assets/branding/trust-footer.png')}
        style={styles.footer}
        contentFit="contain"
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#000000',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 80,
    zIndex: 999,
  },
  logo: { width: 200, height: 200, marginTop: 60 },
  footer: { width: 220, height: 40, marginBottom: 40 },
});
