// Design tokens — the single source for colors, type, shape and spacing.
// Spec: docs/design/DESIGN_SYSTEM.md. Never hard-code these values in components.

export const colors = {
  linen: '#F7F4EF',
  card: '#FFFFFF',
  line: '#E9E2D8',
  lineStrong: '#DED6CB',
  beige: '#EDE7DE',
  ink: '#1F1B18',
  body: '#4A423C',
  muted: '#6B625B',
  primary: '#2F7A58',
  primaryPressed: '#25654A',
  danger: '#D9473B',
  dangerArmed: '#B3261E',
  over: '#FF8A3D',
  overText: '#B3390A',
  disabled: '#ECE7E0',
  error: '#C2410C',
  gold: '#E9B23A',
  sprout: '#7BC67E',
} as const

export const accents = {
  worker: { accent: '#E9B23A', soft: '#F8EEDB', line: '#EBD9B4', ink: '#6E4A00' },
  student: { accent: '#7FA3D6', soft: '#E9EEF5', line: '#CCD8E8', ink: '#2A4E80' },
  family: { accent: '#D99AA4', soft: '#F6E9EA', line: '#E8CDD1', ink: '#8A3446' },
  freelance: { accent: '#7CBF98', soft: '#E7F1EB', line: '#C7DECF', ink: '#245C40' },
} as const

export const fonts = {
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
} as const

export const radius = {
  card: 22,
  tile: 18,
  button: 16,
  field: 14,
  chip: 12,
  sheet: 28,
  deck: 28,
  fab: 22,
} as const

export const space = {
  4: 4,
  6: 6,
  8: 8,
  10: 10,
  12: 12,
  14: 14,
  16: 16,
  18: 18,
  20: 20,
  24: 24,
} as const
export const screenPadding = 18
export const minTouch = 44

/** Amounts always use tabular numbers (guardrail 16). */
export const amountText = { fontVariant: ['tabular-nums'] as const, letterSpacing: -0.5 }
