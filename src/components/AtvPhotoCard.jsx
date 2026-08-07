import { useState } from 'react'
import { Check } from 'lucide-react'

function PlaceholderArt() {
  return (
    <svg viewBox="0 0 200 130" className="w-full h-full">
      <rect width="200" height="130" fill="var(--color-ink)" />
      <g stroke="var(--color-line)" strokeWidth="2" fill="none">
        <circle cx="60" cy="95" r="22" />
        <circle cx="150" cy="95" r="22" />
        <path d="M60 95 L95 55 L120 55 L150 95 M95 55 L85 95 M120 55 L100 95" />
        <path d="M95 55 L105 40 L118 40" />
      </g>
      <text x="100" y="20" textAnchor="middle" fontSize="10" fill="var(--color-muted)" fontFamily="'IBM Plex Sans', sans-serif">
        FOTO BELUM DIUNGGAH
      </text>
    </svg>
  )
}

export default function AtvPhotoCard({ unit, selected, available, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false)
  const showPlaceholder = !unit.image_url || imgFailed

  return (
    <button
      onClick={() => available && onSelect(unit.id)}
      disabled={!available}
      className={`text-left rounded-lg overflow-hidden bg-panel border transition-colors ${
        selected ? 'border-trail' : 'border-line'
      } ${!available ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      <div className="aspect-[4/3] w-full relative">
        {showPlaceholder ? (
          <PlaceholderArt />
        ) : (
          <img src={unit.image_url} onError={() => setImgFailed(true)} alt={unit.name} className="w-full h-full object-cover" />
        )}
        {selected && (
          <div className="absolute top-2 right-2 rounded-full p-1 bg-trail">
            <Check size={14} className="text-ink" />
          </div>
        )}
      </div>
      <div className="p-3 flex items-center justify-between">
        <span className="font-display font-semibold text-sand">{unit.name}</span>
        {!available && <span className="text-xs text-muted font-body">Servis</span>}
      </div>
    </button>
  )
}
