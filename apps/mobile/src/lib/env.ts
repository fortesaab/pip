// Public config bundled into the app (EXPO_PUBLIC_*). Never put secrets here: anything in the app can be read.
// The app holds no database credentials at all — every request goes through apps/api.
// Expo inlines these at build time, so each one must be read with its full literal name.
export const env = {
  clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '',
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, ''),
}

/** Values copied from .env.example still contain placeholders like "pk_test_..." or "192.168.x.x". */
const isPlaceholder = (value: string) => !value || value.includes('...') || /x\.x|xxxx/.test(value)

/** Required variables that are missing or still placeholders — shown on the "Setup needed" screen. */
export const missingEnv = (
  [
    ['EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY', env.clerkPublishableKey],
    ['EXPO_PUBLIC_API_URL', env.apiUrl],
  ] as const
)
  .filter(([, value]) => isPlaceholder(value))
  .map(([name]) => name)
