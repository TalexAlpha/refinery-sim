import { instruments, getOverdueCalibrations, getDueCalibrations } from '../data/instruments'
import { SHIFT_TECHNICIAN } from '../data/refinery'

const HANDOVER_NOTES = [
  'Night shift completed emergency repair on FT-2102 wiring – verify after WO.',
  'CDU furnace TT-1202 has been trending high since 04:30. Flag for area super.',
  'CV-1401 bypass used – coordinate with ops before removing bypass.',
  'Instrument air compressor #2 offline for PM. #1 carrying full load.',
  'PSV-3501 annual due – ops coordinator says earliest shutdown window is Friday.',
]

export default function Dashboard({ sim, setView }) {
  const now = new Date()
  const dateStr = now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })
  const timeStr = now.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12:false })

  const openWOs     = sim.workOrders.filter(w => w.status === 'Open')
  const inProgress  = sim.workOrders.filter(w => w.status === 'In Progress')
  const scWOs       = openWOs.filter(w => w.priority === 'Safety Critical')
  const activeAlarms = sim.alarms.filter(a => !a.shelved)
  const hhAlarms    = activeAlarms.filter(a => a.priority === 'HH')
  const unacked     = activeAlarms.filter(a => !a.acked)
  const overdue     = getOverdueCalibrations()
  const dueSoon     = getDueCalibrations(14)

  const KPI = ({ label, value, sub, color = 'text-gray-200', onClick }) => (
    <button
      onClick={onClick}
      className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-4 text-left hover:border-amber-400/40 transition-colors w-full"
    >
      <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">{label}</div>
      <div className={`text-3xl font-bold ${color}`}>{value}</div>
      {sub && <div className="text-[10px] text-gray-500 mt-1">{sub}</div>}
    </button>
  )

  return (
    <div className="p-4 space-y-4 max-w-5xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-bold text-amber-400 uppercase tracking-widest">Shift Brief</h1>
          <div className="text-xs text-gray-400 mt-0.5">{dateStr} · {timeStr}</div>
        </div>
        <div className="text-right text-xs text-gray-400">
          <div>{SHIFT_TECHNICIAN.name} · {SHIFT_TECHNICIAN.badge}</div>
          <div>{SHIFT_TECHNICIAN.shift}</div>
          <div>Supervisor: {SHIFT_TECHNICIAN.supervisor}</div>
        </div>
      </div>

      {/* Safety critical banner */}
      {(hhAlarms.length > 0 || scWOs.length > 0) && (
        <div className="bg-red-900/30 border border-red-600 rounded p-3">
          <div className="text-red-400 font-bold text-xs uppercase tracking-widest mb-1">⚠ Priority Attention Required</div>
          {hhAlarms.map(a => (
            <div key={a.id} className="text-xs text-red-300 alarm-flash">
              [{a.tag}] {a.desc} – {a.value} {a.eu} (HH limit: {a.setpoint} {a.eu})
            </div>
          ))}
          {scWOs.map(w => (
            <div key={w.id} className="text-xs text-orange-300">
              [{w.id}] {w.title} – SAFETY CRITICAL
            </div>
          ))}
        </div>
      )}

      {/* KPI grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI
          label="Open Work Orders"
          value={openWOs.length}
          sub={`${inProgress.length} in progress · ${scWOs.length} safety critical`}
          color={scWOs.length > 0 ? 'text-red-400' : openWOs.length > 5 ? 'text-amber-400' : 'text-gray-200'}
          onClick={() => setView('workorders')}
        />
        <KPI
          label="Active Alarms"
          value={activeAlarms.length}
          sub={`${unacked.length} unacknowledged · ${hhAlarms.length} HH`}
          color={hhAlarms.length > 0 ? 'text-red-400' : activeAlarms.length > 0 ? 'text-amber-400' : 'text-green-400'}
          onClick={() => setView('alarms')}
        />
        <KPI
          label="Overdue Calibrations"
          value={overdue.length}
          sub={`${dueSoon.length} due within 14 days`}
          color={overdue.length > 0 ? 'text-red-400' : dueSoon.length > 0 ? 'text-amber-400' : 'text-green-400'}
          onClick={() => setView('calibration')}
        />
        <KPI
          label="Instruments Online"
          value={`${instruments.filter(i=>i.status==='Normal').length}/${instruments.length}`}
          sub={`${instruments.filter(i=>i.status!=='Normal').length} fault/alarm`}
          color="text-green-400"
          onClick={() => setView('instruments')}
        />
      </div>

      {/* Two-column: Priority WOs + Handover Notes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Priority work orders */}
        <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded">
          <div className="px-3 py-2 border-b border-[#2a2d3e] flex items-center justify-between">
            <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Priority Work Orders</span>
            <button onClick={() => setView('workorders')} className="text-[10px] text-amber-400 hover:underline">View all →</button>
          </div>
          <div className="divide-y divide-[#2a2d3e]">
            {sim.workOrders
              .filter(w => w.status !== 'Completed')
              .sort((a, b) => {
                const p = ['Safety Critical','High','Routine']
                return p.indexOf(a.priority) - p.indexOf(b.priority)
              })
              .slice(0, 5)
              .map(wo => (
                <div key={wo.id} className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      wo.priority === 'Safety Critical' ? 'bg-red-700/60 text-red-200' :
                      wo.priority === 'High' ? 'bg-amber-700/60 text-amber-200' :
                      'bg-gray-700 text-gray-300'
                    }`}>
                      {wo.priority === 'Safety Critical' ? 'SC' : wo.priority === 'High' ? 'HI' : 'RT'}
                    </span>
                    <span className="text-[10px] text-gray-500">{wo.id}</span>
                    <span className={`text-[10px] ml-auto px-1.5 py-0.5 rounded ${
                      wo.status === 'In Progress' ? 'bg-blue-800/60 text-blue-200' : 'bg-gray-700/60 text-gray-400'
                    }`}>{wo.status}</span>
                  </div>
                  <div className="text-xs text-gray-300 mt-1 leading-tight">{wo.title}</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">[{wo.tag}] · {wo.unit} · {wo.type}</div>
                </div>
              ))}
          </div>
        </div>

        {/* Shift handover notes */}
        <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded">
          <div className="px-3 py-2 border-b border-[#2a2d3e]">
            <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">Night Shift Handover Notes</span>
          </div>
          <div className="p-3 space-y-2">
            {HANDOVER_NOTES.map((note, i) => (
              <div key={i} className="flex gap-2 text-xs text-gray-400">
                <span className="text-amber-500 mt-0.5 flex-shrink-0">›</span>
                <span>{note}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Overdue calibrations quick list */}
      {overdue.length > 0 && (
        <div className="bg-[#1a1d27] border border-red-800/50 rounded">
          <div className="px-3 py-2 border-b border-red-800/40 flex items-center justify-between">
            <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Overdue Calibrations ({overdue.length})</span>
            <button onClick={() => setView('calibration')} className="text-[10px] text-amber-400 hover:underline">View all →</button>
          </div>
          <div className="p-3 flex flex-wrap gap-2">
            {overdue.map(inst => (
              <div key={inst.tag} className="text-[10px] bg-red-900/30 border border-red-800/50 rounded px-2 py-1 text-red-300">
                {inst.tag} · {inst.nextCal}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
