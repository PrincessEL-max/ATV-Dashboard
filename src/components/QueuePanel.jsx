import { useState } from 'react'
import { Users, UserPlus, ArrowRight, X } from 'lucide-react'

export default function QueuePanel({ queue, onAdd, onRemove, onStart, hasAvailable }) {
  const [name, setName] = useState('')
  const submit = () => {
    if (name.trim()) {
      onAdd(name)
      setName('')
    }
  }

  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <Users size={16} className="text-flag" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Daftar Tunggu</span>
        <span className="ml-auto text-xs font-mono-timer text-muted">{queue.length}</span>
      </div>

      <div className="flex gap-2 mb-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit()
          }}
          placeholder="Nama penyewa"
          className="flex-1 rounded px-2 py-1.5 text-sm font-body bg-ink text-sand border border-line"
        />
        <button onClick={submit} className="rounded-md px-3 flex items-center justify-center bg-flag">
          <UserPlus size={15} className="text-ink" />
        </button>
      </div>

      {queue.length === 0 ? (
        <div className="text-xs text-center py-3 text-muted font-body">Belum ada antrean</div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {queue.map((q, i) => (
            <div key={q.id} className="flex items-center gap-2 rounded px-2 py-1.5 bg-ink">
              <span className="font-mono-timer text-muted text-xs">{i + 1}</span>
              <span className="flex-1 text-sm text-sand font-body">{q.name}</span>
              <button
                onClick={() => onStart(q)}
                disabled={!hasAvailable}
                className={`text-xs flex items-center gap-1 rounded px-2 py-1 font-body text-ink ${
                  hasAvailable ? 'bg-trail' : 'bg-line'
                }`}
              >
                <ArrowRight size={12} /> Mulai
              </button>
              <button onClick={() => onRemove(q.id)} className="text-muted">
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
