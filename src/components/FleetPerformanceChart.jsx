import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Bike } from 'lucide-react'
import { CHART_COLORS } from '../lib/constants'
import { formatRupiah } from '../lib/format'

export default function FleetPerformanceChart({ data }) {
  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <Bike size={16} className="text-trail" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Performa Armada</span>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.line} vertical={false} />
          <XAxis dataKey="name" tick={{ fill: CHART_COLORS.muted, fontSize: 10 }} axisLine={{ stroke: CHART_COLORS.line }} tickLine={false} />
          <YAxis tick={{ fill: CHART_COLORS.muted, fontSize: 10 }} axisLine={false} tickLine={false} width={40} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} />
          <Tooltip
            contentStyle={{ backgroundColor: CHART_COLORS.ink, border: `1px solid ${CHART_COLORS.line}`, borderRadius: 6 }}
            labelStyle={{ color: CHART_COLORS.sand }}
            formatter={(v, n, p) => [`${formatRupiah(v)} (${p.payload.totalSessions} sesi)`, 'Omzet']}
          />
          <Bar dataKey="totalRevenue" fill={CHART_COLORS.trail} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
