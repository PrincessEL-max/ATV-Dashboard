import { useReportsData } from '../hooks/useReportsData'
import RevenueTrendChart from '../components/RevenueTrendChart'
import PaymentBreakdownChart from '../components/PaymentBreakdownChart'
import FleetPerformanceChart from '../components/FleetPerformanceChart'
import BookingTrendChart from '../components/BookingTrendChart'

export default function ReportsPage() {
  const r = useReportsData()

  if (!r.loaded) {
    return <div className="text-center py-20 text-muted font-body">Memuat laporan...</div>
  }

  return (
    <div className="flex flex-col gap-5">
      {r.loadError && (
        <div className="text-xs rounded-md px-3 py-2 font-body bg-panel text-flag border border-flag">
          Gagal terhubung ke database: {r.loadError}
        </div>
      )}

      <RevenueTrendChart data={r.revenueTrend} granularity={r.granularity} onGranularityChange={r.setGranularity} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <FleetPerformanceChart data={r.fleetStats} />
        <PaymentBreakdownChart data={r.paymentBreakdown} />
      </div>

      <BookingTrendChart data={r.bookingTrendData} />
    </div>
  )
}
