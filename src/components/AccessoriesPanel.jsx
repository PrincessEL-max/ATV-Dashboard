import { useState } from 'react'
import { Package, Plus, Minus, Trash2 } from 'lucide-react'

export default function AccessoriesPanel({ accessories, onAdd, onUpdateQuantity, onDelete }) {
  const [name, setName] = useState('')
  const [qty, setQty] = useState('1')

  function submit() {
    if (!name.trim()) return
    onAdd(name, Math.max(0, Number(qty) || 0))
    setName('')
    setQty('1')
  }

  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <Package size={16} className="text-flag" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Aksesori &amp; Perlengkapan</span>
      </div>

      <div className="flex gap-2 mb-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Nama item (contoh: Helm dewasa)"
          className="flex-1 rounded px-2 py-1.5 text-sm font-body bg-ink text-sand border border-line"
        />
        <input
          type="number"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          className="w-16 rounded px-2 py-1.5 text-sm font-body bg-ink text-sand border border-line"
        />
        <button onClick={submit} className="rounded-md px-3 flex items-center justify-center bg-flag">
          <Plus size={15} className="text-ink" />
        </button>
      </div>

      {accessories.length === 0 ? (
        <div className="text-xs text-center py-3 text-muted font-body">Belum ada item</div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {accessories.map((a) => (
            <div key={a.id} className="flex items-center gap-2 rounded px-2 py-1.5 bg-ink">
              <span className="flex-1 text-sm text-sand font-body">{a.name}</span>
              <button onClick={() => onUpdateQuantity(a.id, Math.max(0, a.quantity - 1))} className="rounded p-1 bg-panel border border-line">
                <Minus size={12} className="text-sand" />
              </button>
              <span className="font-mono-timer text-sand text-xs min-w-5 text-center">{a.quantity}</span>
              <button onClick={() => onUpdateQuantity(a.id, a.quantity + 1)} className="rounded p-1 bg-panel border border-line">
                <Plus size={12} className="text-sand" />
              </button>
              <button onClick={() => onDelete(a.id)} className="text-muted ml-1">
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
