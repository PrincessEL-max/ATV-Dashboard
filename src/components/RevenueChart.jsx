import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { TrendingUp } from 'lucide-react'
import { CHART_COLORS } from '../lib/constants'
import { formatRupiah, startOfDay } from '../lib/format'

export default function RevenueChart({ transactions }) {
  const data = useMemo(() => {
    const days = []
    for (let i = 13; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const start = startOfDay(d).getTime()
      const end = start + 24 * 60 * 60 * 1000
      const total = transactions.filter((t) => t.startTime >= start && t.startTime < end).reduce((s, t) => s + t.amount, 0)
      days.push({ label: d.toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }), total })
    }
    return days
  }, [transactions])

  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp size={16} className="text-trail" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Omzet 14 Hari Terakhir</span>
      </div>
      <ResponsiveContainer width="100%" height={200}>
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
