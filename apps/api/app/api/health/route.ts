import { levelFromXp } from '@pip/shared'

// GET /api/health — liveness check. Also proves @pip/shared is wired (level 1 for 0 XP).
export function GET() {
  return Response.json({ ok: true, service: 'pip-api', sharedCheck: levelFromXp(0) === 1 })
}
