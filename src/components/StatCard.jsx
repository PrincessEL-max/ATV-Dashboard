export default function StatCard({ label, value, icon: Icon, accentClass = 'text-trail' }) {
  return (
    <div className="rounded-md p-4 flex items-center gap-3 bg-panel border border-line">
      <div className="rounded-full p-2 bg-ink">
        <Icon size={18} className={accentClass} />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wider text-muted font-body">{label}</div>
        <div className="text-lg font-semibold text-sand font-display">{value}</div>
      </div>
    </div>
  )
}
