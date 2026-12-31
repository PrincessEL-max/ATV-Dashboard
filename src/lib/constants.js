export const RATE = 20000 // Rp per session
export const SESSION_MIN = 15 // minutes per session

// Online booking config
export const OPENING_HOUR = 8 // 08:00
export const CLOSING_HOUR = 18 // last bookable start time before this
export const SLOT_INTERVAL_MIN = 30 // time slot buttons every 30 min
export const BOOKING_DAYS_AHEAD = 14 // customers can book up to 14 days out

export const PAYMENT_METHODS = [
  { value: 'cash', label: 'Cash' },
  { value: 'transfer', label: 'Transfer' },
  { value: 'other', label: 'Lainnya' },
  { value: 'unpaid', label: 'Belum Bayar' },
]

// status -> { label, tailwind color token }
export const STATUS_META = {
  standby: { label: 'Standby', colorClass: 'bg-trail', textClass: 'text-trail' },
  renting: { label: 'Disewa', colorClass: 'bg-siren', textClass: 'text-siren' },
  maintenance: { label: 'Servis', colorClass: 'bg-flag', textClass: 'text-flag' },
}

// Raw color values for contexts that can't use Tailwind classes (recharts SVG
// props, inline chart tooltip styles). These reference the same CSS custom
// properties defined in src/index.css's @theme block, so the palette only
// lives in one place.
export const CHART_COLORS = {
  ink: 'var(--color-ink)',
  panel: 'var(--color-panel)',
  line: 'var(--color-line)',
  trail: 'var(--color-trail)',
  flag: 'var(--color-flag)',
  siren: 'var(--color-siren)',
  sand: 'var(--color-sand)',
  muted: 'var(--color-muted)',
}
