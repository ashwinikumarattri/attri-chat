import { useLocalSearchParams } from 'expo-router';

import { VerifyEmailScreen } from '@/screens/verify-email/VerifyEmailScreen';

export default function VerifyEmailRoute() {
  const params = useLocalSearchParams<{ email?: string | string[] }>();
  const email = Array.isArray(params.email) ? params.email[0] : params.email;

  return <VerifyEmailScreen email={email} />;
}
