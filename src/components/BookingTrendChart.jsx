import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { CalendarClock } from 'lucide-react'
import { CHART_COLORS } from '../lib/constants'

export default function BookingTrendChart({ data }) {
  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <CalendarClock size={16} className="text-flag" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Tren Booking (14 Hari)</span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.line} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: CHART_COLORS.muted, fontSize: 10 }} axisLine={{ stroke: CHART_COLORS.line }} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fill: CHART_COLORS.muted, fontSize: 10 }} axisLine={false} tickLine={false} width={24} />
          <Tooltip
            contentStyle={{ backgroundColor: CHART_COLORS.ink, border: `1px solid ${CHART_COLORS.line}`, borderRadius: 6 }}
            labelStyle={{ color: CHART_COLORS.sand }}
          />
          <Legend wrapperStyle={{ fontSize: 10, fontFamily: "'IBM Plex Sans', sans-serif", color: CHART_COLORS.muted }} />
          <Bar dataKey="confirmed" name="Dikonfirmasi" stackId="a" fill={CHART_COLORS.trail} />
          <Bar dataKey="pending" name="Menunggu" stackId="a" fill={CHART_COLORS.flag} />
          <Bar dataKey="completed" name="Selesai" stackId="a" fill={CHART_COLORS.muted} />
          <Bar dataKey="cancelled" name="Batal" stackId="a" fill={CHART_COLORS.siren} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
