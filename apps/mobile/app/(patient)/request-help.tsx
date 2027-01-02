import { Stack, router } from 'expo-router';
import { mobileDependencies } from '@/application';
import { RequestHelpScreen } from '@/features/emergencies';

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/home');
}

/** Replaces the form, so going back from the search leads to the home. */
function follow() {
  router.replace('/active-emergency');
}

export default function RequestHelp() {
  return (
    <>
      {/* Swiping back while the request is being sent would lose its answer. */}
      <Stack.Screen options={{ gestureEnabled: false }} />
      <RequestHelpScreen
        repository={mobileDependencies.emergencyRepository}
        locationRepository={mobileDependencies.locationRepository}
        createRequestId={mobileDependencies.createRequestId}
        onRequested={follow}
        onClose={leave}
      />
    </>
  );
}
