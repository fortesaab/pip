// Public config bundled into the app (EXPO_PUBLIC_*). Never put secrets here.
// Expo inlines these at build time, so each one must be read with its full literal name.
export const env = {
  clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? '',
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseKey: process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '',
  apiUrl: (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, ''),
}

/** Names of required variables that are missing — shown on the dev "config missing" screen. */
export const missingEnv = (
  [
    ['EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY', env.clerkPublishableKey],
    ['EXPO_PUBLIC_SUPABASE_URL', env.supabaseUrl],
    ['EXPO_PUBLIC_SUPABASE_KEY', env.supabaseKey],
    ['EXPO_PUBLIC_API_URL', env.apiUrl],
  ] as const
)
  .filter(([, value]) => !value)
  .map(([name]) => name)
