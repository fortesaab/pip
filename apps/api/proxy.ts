import { clerkMiddleware } from '@clerk/nextjs/server'

// Verifies the Clerk session token (Authorization: Bearer …) on API routes.
// Handlers still call requireUser(); /api/health stays public.
export default clerkMiddleware()

export const config = {
  matcher: ['/api/((?!health).*)'],
}
