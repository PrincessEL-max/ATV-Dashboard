export const RATE = 25000 // Rp per session
export const SESSION_MIN = 15 // minutes per session
export const STORAGE_KEY = 'atv-dashboard-state'

export const DEFAULT_UNITS = [
  { id: 'u1', name: 'ATV 01', status: 'standby', session: null },
  { id: 'u2', name: 'ATV 02', status: 'standby', session: null },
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
