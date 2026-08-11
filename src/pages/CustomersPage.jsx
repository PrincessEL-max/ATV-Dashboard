import { useState } from 'react'
import { Users, Search, MessageCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { useCustomersPage } from '../hooks/useCustomersPage'
import { formatRupiah, toWhatsAppLink } from '../lib/format'
import StatCard from '../components/StatCard'

function CustomerRow({ c, expanded, history, onToggle, onSaveNotes }) {
  const [notes, setNotes] = useState(c.notes)

  return (
    <div className="rounded-lg bg-panel border border-line overflow-hidden">
      <button onClick={() => onToggle(c.id)} className="w-full flex items-center justify-between p-3 text-left">
        <div>
          <div className="text-sm font-semibold text-sand font-body">{c.name}</div>
          <div className="text-xs text-muted font-body">{c.phone || 'Tanpa nomor HP'}</div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right hidden sm:block">
            <div className="text-xs text-muted font-body">{c.totalVisits} kunjungan</div>
            <div className="text-sm text-trail font-semibold font-body">{formatRupiah(c.totalSpent)}</div>
          </div>
          {c.totalVisits > 1 && (
            <span className="text-[10px] uppercase font-body px-2 py-0.5 rounded-full bg-flag text-ink">Berulang</span>
          )}
          {expanded ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
        </div>
      </button>

      {expanded && (
        <div className="p-3 pt-0 flex flex-col gap-3 border-t border-line">
          {c.phone && (
            <a
              href={toWhatsAppLink(c.phone, `Halo ${c.name}, `)}
              target="_blank"
              rel="noreferrer"
              className="self-start flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-body bg-trail text-ink font-semibold mt-2"
            >
              <MessageCircle size={13} /> Kirim WA
            </a>
          )}

          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted font-body mb-1">Riwayat sewa</div>
            {!history ? (
              <div className="text-xs text-muted font-body">Memuat...</div>
            ) : history.length === 0 ? (
              <div className="text-xs text-muted font-body">Belum ada riwayat</div>
            ) : (
              <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                {history.map((h) => (
                  <div key={h.id} className="text-xs rounded px-2 py-1 bg-ink font-body flex justify-between gap-2">
                    <span className="text-sand">
                      {h.unitName} &middot; {new Date(h.startTime).toLocaleDateString('id-ID')}
                    </span>
                    <span className="text-trail shrink-0">{formatRupiah(h.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="text-[10px] uppercase tracking-wider text-muted font-body mb-1">Catatan</div>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => onSaveNotes(c.id, notes)}
              placeholder="Preferensi, permintaan khusus, dll."
              rows={2}
              className="w-full rounded px-2 py-1.5 text-sm font-body bg-ink text-sand border border-line resize-none"
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default function CustomersPage() {
  const c = useCustomersPage()

  if (!c.loaded) {
    return <div className="text-center py-20 text-muted font-body">Memuat data pelanggan...</div>
  }

  return (
    <div className="flex flex-col gap-5">
      {c.loadError && (
        <div className="text-xs rounded-md px-3 py-2 font-body bg-panel text-flag border border-flag">
          Gagal terhubung ke database: {c.loadError}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <StatCard label="Total Pelanggan" value={c.totalCount} icon={Users} accentClass="text-trail" />
        <StatCard label="Pelanggan Berulang" value={c.returningCount} icon={Users} accentClass="text-flag" />
        <StatCard label="Baru Bulan Ini" value={c.newThisMonth} icon={Users} accentClass="text-trail" />
      </div>

      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={c.search}
          onChange={(e) => c.setSearch(e.target.value)}
          placeholder="Cari nama atau nomor HP..."
          className="w-full rounded-md pl-9 pr-3 py-2 text-sm font-body bg-panel text-sand border border-line"
        />
      </div>

      {c.customers.length === 0 ? (
        <div className="text-sm text-center py-10 text-muted font-body">
          Belum ada pelanggan tercatat. Data pelanggan otomatis kebentuk dari nomor HP yang diisi saat mulai
          sewa (walk-in) atau booking online.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {c.customers.map((cust) => (
            <CustomerRow
              key={cust.id}
              c={cust}
              expanded={c.expandedId === cust.id}
              history={c.historyByCustomer[cust.id]}
              onToggle={c.toggleExpand}
              onSaveNotes={c.saveNotes}
            />
          ))}
        </div>
      )}
    </div>
  )
}
