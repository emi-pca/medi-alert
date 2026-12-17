/**
 * Validates the public API URL once, at the composition boundary (ADR-001).
 * A missing or malformed value stops the app at startup instead of failing
 * later on the first request.
 */
export function resolveApiBaseUrl(value: string | undefined): string {
  const candidate = value?.trim();
  if (!candidate) {
    throw new Error('EXPO_PUBLIC_API_URL is missing. Copy apps/mobile/.env.example to apps/mobile/.env and set the API URL.');
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    throw new Error('EXPO_PUBLIC_API_URL must be an absolute http or https URL.');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('EXPO_PUBLIC_API_URL must be an absolute http or https URL.');
  }

  return candidate.replace(/\/+$/, '');
}
