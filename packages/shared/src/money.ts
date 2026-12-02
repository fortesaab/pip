/** Round to 2 decimals. All money math goes through this (see docs/architecture/DATABASE.md). */
export const round2 = (n: number): number => Math.round(n * 100) / 100

/** Format an amount for display, e.g. money(8) → "€8", money(8.5) → "€8.50". */
export const money = (n: number, currency = 'EUR', locale = 'en'): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(n)

/** The user's local day as YYYY-MM-DD. Never derive the day from UTC. */
export const localDay = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Shift a YYYY-MM-DD day by n days. */
export const shiftDay = (day: string, n: number): string =>
  new Date(Date.parse(`${day}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10)
