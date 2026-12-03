import type { NextConfig } from 'next'

// API-only app (route handlers). No page caching features on purpose — see docs/architecture/ARCHITECTURE.md.
const nextConfig: NextConfig = {
  // Compile the workspace package's TypeScript source.
  transpilePackages: ['@pip/shared'],
}

export default nextConfig
