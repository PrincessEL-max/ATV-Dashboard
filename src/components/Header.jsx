import { Volume2, VolumeX, RefreshCw } from 'lucide-react'

export default function Header({ now, muted, onToggleMute, onRefresh }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="text-2xl md:text-3xl font-bold tracking-wide text-sand font-display">ADVENTURE ATV</div>
        <div className="text-xs uppercase tracking-widest text-muted font-body">Kendali Operator</div>
      </div>
      <div className="flex items-center gap-2">
        <div className="text-sm rounded-md px-3 py-1.5 font-mono-timer bg-panel text-sand border border-line">
          {new Date(now).toLocaleTimeString('id-ID', { hour12: false })}
        </div>
        <button
          onClick={onToggleMute}
          className="rounded-md p-2 bg-panel border border-line"
          title={muted ? 'Alarm dimatikan' : 'Alarm menyala'}
        >
          {muted ? <VolumeX size={16} className="text-muted" /> : <Volume2 size={16} className="text-trail" />}
        </button>
        <button onClick={onRefresh} className="rounded-md p-2 bg-panel border border-line" title="Segarkan data">
          <RefreshCw size={16} className="text-sand" />
        </button>
      </div>
    </div>
  )
}
