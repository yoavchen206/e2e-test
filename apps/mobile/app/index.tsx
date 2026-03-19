import { Redirect } from 'expo-router';
import { useAuthStore } from '../stores/authStore';
import { LoadingSpinner } from '../components/ui';

export default function Index() {
  const { isInitialized, user } = useAuthStore();

  if (!isInitialized) {
    return <LoadingSpinner fullScreen />;
  }

  if (user) {
    return <Redirect href="/(tabs)/home" />;
  }

  return <Redirect href="/(auth)/welcome" />;
}
