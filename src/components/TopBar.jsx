import { NavLink } from 'react-router-dom'

const linkClass = ({ isActive }) =>
  `text-xs uppercase tracking-wider font-body px-3 py-1.5 rounded-md border ${
    isActive ? 'bg-trail text-ink border-trail font-semibold' : 'bg-panel text-muted border-line'
  }`

export default function TopBar() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <div className="text-2xl md:text-3xl font-bold tracking-wide text-sand font-display">ADVENTURE ATV</div>
        <div className="text-xs uppercase tracking-widest text-muted font-body">Kendali Operator</div>
      </div>
      <nav className="flex items-center gap-2">
        <NavLink to="/" end className={linkClass}>
          Dashboard
        </NavLink>
        <NavLink to="/armada" className={linkClass}>
          Armada &amp; Servis
        </NavLink>
        <NavLink to="/pelanggan" className={linkClass}>
          Pelanggan
        </NavLink>
        <NavLink to="/laporan" className={linkClass}>
          Laporan
        </NavLink>
      </nav>
    </div>
  )
}
