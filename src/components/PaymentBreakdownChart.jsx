import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Wallet } from 'lucide-react'
import { CHART_COLORS } from '../lib/constants'
import { formatRupiah } from '../lib/format'

export default function PaymentBreakdownChart({ data }) {
  return (
    <div className="rounded-lg p-4 bg-panel border border-line">
      <div className="flex items-center gap-2 mb-3">
        <Wallet size={16} className="text-flag" />
        <span className="text-sm uppercase tracking-wider text-muted font-body">Metode Pembayaran</span>
      </div>
      {data.length === 0 ? (
        <div className="text-xs text-center py-8 text-muted font-body">Belum ada data transaksi</div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={data} layout="vertical" margin={{ left: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.line} horizontal={false} />
            <XAxis type="number" tick={{ fill: CHART_COLORS.muted, fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} />
            <YAxis type="category" dataKey="label" tick={{ fill: CHART_COLORS.sand, fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
            <Tooltip
              contentStyle={{ backgroundColor: CHART_COLORS.ink, border: `1px solid ${CHART_COLORS.line}`, borderRadius: 6 }}
              labelStyle={{ color: CHART_COLORS.sand }}
              formatter={(v, n, p) => [`${formatRupiah(v)} (${p.payload.count}x)`, 'Total']}
            />
            <Bar dataKey="total" fill={CHART_COLORS.flag} radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  )
}
