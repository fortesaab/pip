import { z } from 'zod'

const ServerEnv = z.object({
  CLERK_SECRET_KEY: z.string().min(1),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1),
  /** Neon pooled connection string (runtime). Migrations use DATABASE_URL_UNPOOLED. */
  DATABASE_URL: z.string().startsWith('postgres'),
  // Optional: without them the API falls back to rule cards (docs/product/AI_TONIGHT.md).
  ANTHROPIC_API_KEY: z.string().optional(),
  AI_MODEL: z.string().optional(),
})

let cached: z.infer<typeof ServerEnv> | undefined

/** Validated server env. Read lazily so `next build` works without secrets; fails loudly on first use. */
export function env() {
  if (!cached) {
    const parsed = ServerEnv.safeParse(process.env)
    if (!parsed.success) {
      const missing = parsed.error.issues.map((i) => i.path.join('.')).join(', ')
      throw new Error(`Invalid server environment: ${missing}. See apps/api/.env.example`)
    }
    cached = parsed.data
  }
  return cached
}
