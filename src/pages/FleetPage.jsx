import { useFleetState } from '../hooks/useFleetState'
import FleetUnitCard from '../components/FleetUnitCard'
import AccessoriesPanel from '../components/AccessoriesPanel'

export default function FleetPage() {
  const fleet = useFleetState()

  if (!fleet.loaded) {
    return <div className="text-center py-20 text-muted font-body">Memuat data armada...</div>
  }

  return (
    <div className="flex flex-col gap-5">
      {fleet.loadError && (
        <div className="text-xs rounded-md px-3 py-2 font-body bg-panel text-flag border border-flag">
          Gagal terhubung ke database: {fleet.loadError}
        </div>
      )}

      <div>
        <div className="text-sm uppercase tracking-wider text-muted font-body mb-3">Armada &amp; Servis</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {fleet.units.map((unit) => (
            <FleetUnitCard
              key={unit.id}
              unit={unit}
              history={fleet.historyForUnit(unit.id)}
              totals={fleet.totalsForUnit(unit.id)}
              logs={fleet.logsForUnit(unit.id)}
              onLogService={fleet.logService}
            />
          ))}
        </div>
      </div>

      <AccessoriesPanel
        accessories={fleet.accessories}
        onAdd={fleet.addAccessory}
        onUpdateQuantity={fleet.updateAccessoryQuantity}
        onDelete={fleet.deleteAccessory}
      />
    </div>
  )
}
