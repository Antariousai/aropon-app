import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/constants/theme';

export default function IndexGate() {
  const { session, business, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
        <ActivityIndicator color={colors.brand} size="large" />
      </View>
    );
  }

  if (!session) return <Redirect href="/(auth)/language" />;
  if (!business) return <Redirect href="/(auth)/business-setup" />;
  return <Redirect href="/(tabs)" />;
}
