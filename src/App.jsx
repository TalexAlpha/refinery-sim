import { useState } from 'react'
import { useSimulation } from './hooks/useSimulation'
import Dashboard from './components/Dashboard'
import PlantMap from './components/PlantMap'
import WorkOrders from './components/WorkOrders'
import InstrumentList from './components/InstrumentList'
import Calibration from './components/Calibration'
import AlarmPanel from './components/AlarmPanel'
import LoopCheck from './components/LoopCheck'
import { SHIFT_TECHNICIAN } from './data/refinery'

const VIEWS = [
  { id: 'dashboard',    label: 'Shift Brief',   icon: '▦' },
  { id: 'plant',        label: 'Plant Map',     icon: '⬡' },
  { id: 'workorders',   label: 'Work Orders',   icon: '⊞' },
  { id: 'instruments',  label: 'Instruments',   icon: '⊛' },
  { id: 'calibration',  label: 'Calibration',   icon: '⊿' },
  { id: 'alarms',       label: 'Alarms',        icon: '⚠' },
  { id: 'loopcheck',    label: 'Loop Check',    icon: '↺' },
]

export default function App() {
  const [view, setView] = useState('dashboard')
  const sim = useSimulation()

  const openWOs  = sim.workOrders.filter(w => w.status === 'Open').length
  const activeAlarms = sim.alarms.filter(a => !a.shelved).length
  const unackedAlarms = sim.alarms.filter(a => !a.acked && !a.shelved).length
  const hhAlarms = sim.alarms.filter(a => a.priority === 'HH' && !a.shelved && !a.acked).length

  return (
    <div className="flex h-screen overflow-hidden bg-[#0f1117]">
      {/* Sidebar */}
      <aside className="w-48 flex-shrink-0 bg-[#1a1d27] border-r border-[#2a2d3e] flex flex-col">
        {/* Logo / plant name */}
        <div className="p-3 border-b border-[#2a2d3e]">
          <div className="text-amber-400 font-bold text-sm tracking-widest uppercase">REFINERY SIM</div>
          <div className="text-[10px] text-gray-500 mt-0.5">Gulf Coast Complex</div>
        </div>

        {/* Technician badge */}
        <div className="px-3 py-2 border-b border-[#2a2d3e]">
          <div className="text-[10px] text-gray-500">Technician</div>
          <div className="text-xs text-gray-300 font-semibold">{SHIFT_TECHNICIAN.name}</div>
          <div className="text-[10px] text-gray-500">{SHIFT_TECHNICIAN.badge} · {SHIFT_TECHNICIAN.shift.split(' ')[0]}</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-2">
          {VIEWS.map(v => {
            const badge =
              v.id === 'workorders'  ? openWOs :
              v.id === 'alarms'      ? activeAlarms : null
            const urgent = v.id === 'alarms' && hhAlarms > 0

            return (
              <button
                key={v.id}
                onClick={() => setView(v.id)}
                className={`w-full text-left px-3 py-2 flex items-center gap-2 text-xs transition-colors ${
                  view === v.id
                    ? 'bg-amber-400/10 text-amber-400 border-r-2 border-amber-400'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
                } ${urgent ? 'alarm-flash' : ''}`}
              >
                <span className="text-base leading-none">{v.icon}</span>
                <span className="flex-1">{v.label}</span>
                {badge !== null && badge > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    urgent ? 'bg-red-600 text-white' :
                    v.id === 'alarms' ? (unackedAlarms > 0 ? 'bg-red-800 text-red-200' : 'bg-gray-700 text-gray-300') :
                    'bg-amber-600/60 text-amber-200'
                  }`}>
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Status bar */}
        <div className="p-2 border-t border-[#2a2d3e] text-[10px] text-gray-500">
          <div className="flex justify-between">
            <span>Alarms</span>
            <span className={activeAlarms > 0 ? 'text-red-400' : 'text-green-400'}>{activeAlarms}</span>
          </div>
          <div className="flex justify-between">
            <span>Open WOs</span>
            <span className="text-amber-400">{openWOs}</span>
          </div>
          <div className="flex justify-between mt-1">
            <span>Sim</span>
            <span className="text-green-400">● LIVE</span>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        {/* Top bar */}
        <header className="h-9 bg-[#1a1d27] border-b border-[#2a2d3e] flex items-center px-4 gap-4 flex-shrink-0">
          <span className="text-xs text-gray-400">{SHIFT_TECHNICIAN.shift}</span>
          <span className="text-[10px] text-gray-600">|</span>
          <span className="text-xs text-gray-400">Supervisor: {SHIFT_TECHNICIAN.supervisor}</span>
          <span className="text-[10px] text-gray-600">|</span>
          <span className="text-xs text-gray-400">Area: {SHIFT_TECHNICIAN.area}</span>
          {hhAlarms > 0 && (
            <>
              <span className="text-[10px] text-gray-600">|</span>
              <span className="text-xs text-red-400 alarm-flash font-bold">⚠ {hhAlarms} HH ALARM{hhAlarms > 1 ? 'S' : ''} ACTIVE</span>
            </>
          )}
        </header>

        {/* View content */}
        <div className="flex-1 overflow-auto">
          {view === 'dashboard'   && <Dashboard   sim={sim} setView={setView} />}
          {view === 'plant'       && <PlantMap     sim={sim} setView={setView} />}
          {view === 'workorders'  && <WorkOrders   sim={sim} />}
          {view === 'instruments' && <InstrumentList sim={sim} />}
          {view === 'calibration' && <Calibration  sim={sim} />}
          {view === 'alarms'      && <AlarmPanel   sim={sim} />}
          {view === 'loopcheck'   && <LoopCheck    sim={sim} />}
        </div>
      </main>
    </div>
  )
}
