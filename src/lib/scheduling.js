import { OPENING_HOUR, CLOSING_HOUR, SLOT_INTERVAL_MIN } from './constants'
import { pad2 } from './format'

export function timeToMinutes(hhmm) {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

function minutesToTime(mins) {
  return `${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`
}

// All bookable slot start times for a day, e.g. ['08:00', '08:30', ... ]
export function generateTimeSlots() {
  const slots = []
  const start = OPENING_HOUR * 60
  const end = CLOSING_HOUR * 60
  for (let t = start; t < end; t += SLOT_INTERVAL_MIN) {
    slots.push(minutesToTime(t))
  }
  return slots
}

// True if [slotStart, slotStart+durationMinutes) overlaps any existing
// booking's [start, start+duration) range.
export function isSlotTaken(slotStart, durationMinutes, existingBookings) {
  const slotStartMin = timeToMinutes(slotStart)
  const slotEndMin = slotStartMin + durationMinutes
  return existingBookings.some((b) => {
    const bStart = timeToMinutes(b.startTime)
    const bEnd = bStart + b.durationMinutes
    return slotStartMin < bEnd && bStart < slotEndMin
  })
}

// A slot whose end time would run past closing shouldn't be offered even
// if it's technically not "taken" yet.
export function fitsBeforeClosing(slotStart, durationMinutes) {
  return timeToMinutes(slotStart) + durationMinutes <= CLOSING_HOUR * 60
}

// YYYY-MM-DD for a Date, in local time (not UTC — avoids the "today shows
// as yesterday after 5pm" bug that .toISOString() has in western timezones,
// though less of an issue in WIB, still safer to do it explicitly).
export function toDateInputValue(date) {
  const d = new Date(date)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}
