import { Redirect } from 'expo-router';
import { useSession } from '@/application';
import { SessionActiveScreen } from '@/features/authentication';

/** Provisional private route until MAF-17 adds the home of each role. */
export default function Session() {
  const { state } = useSession();
  if (state.status !== 'authenticated') return <Redirect href="/login" />;
  return <SessionActiveScreen user={state.user} />;
}
