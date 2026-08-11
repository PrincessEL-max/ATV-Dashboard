import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp } from 'lucide-react'
import { CHART_COLORS } from '../lib/constants'
import { formatRupiah } from '../lib/format'

const OPTIONS = [
  { value: 'day', label: 'Harian' },
  { value: 'week', label: 'Mingguan' },
  { value: 'month', label: 'Bulanan' },
]

export default function RevenueTrendChart({ data, granularity, onGranularityChange }) {
  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp size={16} className="text-trail" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Tren Omzet</span>
        <div className="ml-auto flex gap-1">
          {OPTIONS.map((o) => (
            <button
              key={o.value}
              onClick={() => onGranularityChange(o.value)}
              className={`text-[10px] font-body px-2 py-1 rounded ${
                granularity === o.value ? 'bg-trail text-ink font-semibold' : 'bg-ink text-muted'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.line} vertical={false} />
          <XAxis dataKey="label" tick={{ fill: CHART_COLORS.muted, fontSize: 10 }} axisLine={{ stroke: CHART_COLORS.line }} tickLine={false} />
          <YAxis
            tick={{ fill: CHART_COLORS.muted, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={40}
            tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
          />
          <Tooltip
            contentStyle={{ backgroundColor: CHART_COLORS.ink, border: `1px solid ${CHART_COLORS.line}`, borderRadius: 6 }}
            labelStyle={{ color: CHART_COLORS.sand }}
            itemStyle={{ color: CHART_COLORS.trail }}
            formatter={(v) => [formatRupiah(v), 'Omzet']}
          />
          <Bar dataKey="total" fill={CHART_COLORS.trail} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
