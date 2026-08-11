const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export function formatRupiah(n) {
  return rupiahFormatter.format(n || 0)
}

export function pad2(n) {
  return String(n).padStart(2, '0')
}

export function formatCountdown(ms) {
  const clamped = Math.max(0, ms)
  const totalSec = Math.floor(clamped / 1000)
  return `${pad2(Math.floor(totalSec / 60))}:${pad2(totalSec % 60)}`
}

export function startOfDay(d) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

export function startOfWeek(d) {
  const x = startOfDay(d)
  const day = (x.getDay() + 6) % 7 // Monday = 0
  x.setDate(x.getDate() - day)
  return x
}

export function toWhatsAppLink(phone, message) {
  let digits = (phone || '').replace(/\D/g, '')
  if (digits.startsWith('0')) digits = '62' + digits.slice(1)
  else if (!digits.startsWith('62')) digits = '62' + digits
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}

export function startOfMonth(d) {
  const x = startOfDay(d)
  x.setDate(1)
  return x
}
