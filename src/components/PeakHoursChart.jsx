import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Clock } from 'lucide-react'
import { CHART_COLORS } from '../lib/constants'
import { pad2 } from '../lib/format'

export default function PeakHoursChart({ transactions }) {
  const { data, peakLabel } = useMemo(() => {
    const counts = new Array(24).fill(0)
    transactions.forEach((t) => {
      counts[new Date(t.startTime).getHours()]++
    })
    const chartData = counts.map((c, h) => ({ hour: pad2(h), count: c }))
    const max = Math.max(...counts)
    let label = '-'
    if (max > 0) {
      const peakHours = counts.map((c, h) => (c === max ? h : null)).filter((h) => h !== null)
      label = peakHours.map((h) => `${pad2(h)}:00`).join(', ')
    }
    return { data: chartData, peakLabel: label }
  }, [transactions])

  const maxCount = Math.max(1, ...data.map((d) => d.count))

  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <Clock size={16} className="text-flag" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Jam Sibuk</span>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.line} vertical={false} />
          <XAxis dataKey="hour" tick={{ fill: CHART_COLORS.muted, fontSize: 9 }} axisLine={{ stroke: CHART_COLORS.line }} tickLine={false} interval={1} />
          <YAxis allowDecimals={false} tick={{ fill: CHART_COLORS.muted, fontSize: 10 }} axisLine={false} tickLine={false} width={24} />
          <Tooltip
            contentStyle={{ backgroundColor: CHART_COLORS.ink, border: `1px solid ${CHART_COLORS.line}`, borderRadius: 6 }}
            labelStyle={{ color: CHART_COLORS.sand }}
            formatter={(v) => [`${v} sesi`, 'Jumlah']}
            labelFormatter={(l) => `Jam ${l}:00`}
          />
          <Bar dataKey="count" radius={[3, 3, 0, 0]}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.count === maxCount && d.count > 0 ? CHART_COLORS.flag : CHART_COLORS.line} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      {peakLabel !== '-' && (
        <div className="text-xs mt-2 text-muted font-body">
          Jam tersibuk: <span className="text-flag font-semibold">{peakLabel}</span>
        </div>
      )}
    </div>
  )
}
