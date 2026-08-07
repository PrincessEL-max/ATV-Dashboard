import { generateTimeSlots, isSlotTaken, fitsBeforeClosing } from '../lib/scheduling'

export default function TimeSlotGrid({ existingBookings, durationMinutes, selectedSlot, onSelect }) {
  const slots = generateTimeSlots()

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
      {slots.map((slot) => {
        const fits = fitsBeforeClosing(slot, durationMinutes)
        const taken = !fits || isSlotTaken(slot, durationMinutes, existingBookings)
        const isSelected = slot === selectedSlot
        return (
          <button
            key={slot}
            disabled={taken}
            onClick={() => onSelect(slot)}
            className={`rounded-md py-2 text-xs font-mono-timer border ${
              isSelected
                ? 'bg-trail text-ink border-trail font-semibold'
                : taken
                ? 'bg-ink text-muted border-line opacity-40 cursor-not-allowed line-through'
                : 'bg-panel text-sand border-line'
            }`}
          >
            {slot}
          </button>
        )
      })}
    </div>
  )
}
