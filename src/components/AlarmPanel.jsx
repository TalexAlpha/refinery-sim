import { useState } from 'react'

const PRIORITY_STYLES = {
  HH: { row: 'bg-red-950/60 border-red-700',   badge: 'bg-red-700 text-white',   flash: true  },
  H:  { row: 'bg-red-950/30 border-red-900',   badge: 'bg-red-900 text-red-200', flash: false },
  L:  { row: 'bg-amber-950/30 border-amber-900', badge: 'bg-amber-800/60 text-amber-200', flash: false },
  LL: { row: 'bg-amber-950/40 border-amber-800', badge: 'bg-amber-700 text-white', flash: true },
}

export default function AlarmPanel({ sim }) {
  const [showShelved, setShowShelved] = useState(false)

  const visible = sim.alarms.filter(a => showShelved ? true : !a.shelved)

  const sorted = [...visible].sort((a, b) => {
    const order = { HH: 0, H: 1, L: 2, LL: 3 }
    if (a.acked !== b.acked) return a.acked ? 1 : -1
    return (order[a.priority] ?? 9) - (order[b.priority] ?? 9)
  })

  const hhCount   = sim.alarms.filter(a => a.priority === 'HH' && !a.shelved).length
  const unacked   = sim.alarms.filter(a => !a.acked && !a.shelved).length
  const shelved   = sim.alarms.filter(a => a.shelved).length

  return (
    <div className="p-4 h-full flex flex-col max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-sm font-bold text-amber-400 uppercase tracking-widest">Alarm Annunciator</h2>
          <div className="text-[10px] text-gray-500 mt-0.5">ISA-18.2 Alarm Management</div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex gap-3">
            <span className="text-gray-500">Active: <span className="text-red-400 font-bold">{sim.alarms.filter(a=>!a.shelved).length}</span></span>
            <span className="text-gray-500">Unacked: <span className="text-amber-400 font-bold">{unacked}</span></span>
            <span className="text-gray-500">Shelved: <span className="text-gray-400">{shelved}</span></span>
          </div>
          <label className="flex items-center gap-1 cursor-pointer text-gray-400 hover:text-gray-200">
            <input type="checkbox" checked={showShelved} onChange={e => setShowShelved(e.target.checked)} className="accent-amber-400" />
            <span>Show shelved</span>
          </label>
          {unacked > 0 && (
            <button
              onClick={() => visible.forEach(a => !a.acked && sim.ackAlarm(a.id))}
              className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 text-white text-xs rounded font-bold transition-colors"
            >
              Ack All
            </button>
          )}
        </div>
      </div>

      {/* HH banner */}
      {hhCount > 0 && (
        <div className="mb-3 bg-red-900/40 border border-red-600 rounded px-3 py-2 alarm-flash">
          <span className="text-red-300 font-bold text-xs">⚠ {hhCount} HIGH-HIGH ALARM{hhCount > 1 ? 'S' : ''} ACTIVE — IMMEDIATE ACTION REQUIRED</span>
        </div>
      )}

      {/* Priority legend */}
      <div className="flex gap-3 mb-3">
        {Object.entries(PRIORITY_STYLES).map(([p, s]) => (
          <div key={p} className="flex items-center gap-1">
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${s.badge}`}>{p}</span>
            <span className="text-[10px] text-gray-500">
              {p === 'HH' ? 'Critical' : p === 'H' ? 'High' : p === 'L' ? 'Low' : 'LoLo'}
            </span>
          </div>
        ))}
      </div>

      {/* Alarm table header */}
      <div className="grid grid-cols-[50px_90px_80px_1fr_90px_80px_180px] gap-2 px-3 py-1.5 bg-[#0f1117] border border-[#2a2d3e] rounded-t text-[9px] text-gray-600 uppercase tracking-widest">
        <span>Pri</span>
        <span>Tag</span>
        <span>Unit</span>
        <span>Description</span>
        <span>Value</span>
        <span>Time</span>
        <span>Actions</span>
      </div>

      {/* Alarm rows */}
      <div className="flex-1 overflow-y-auto border-x border-b border-[#2a2d3e] rounded-b divide-y divide-[#1a1d27]">
        {sorted.map(alarm => {
          const s = PRIORITY_STYLES[alarm.priority] || PRIORITY_STYLES.H
          return (
            <div
              key={alarm.id}
              className={`grid grid-cols-[50px_90px_80px_1fr_90px_80px_180px] gap-2 items-center px-3 py-2 border-l-2 ${s.row} ${alarm.shelved ? 'opacity-40' : ''} ${s.flash && !alarm.acked ? 'alarm-flash' : ''}`}
            >
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold text-center ${s.badge}`}>{alarm.priority}</span>
              <span className="text-xs font-bold text-gray-300 font-mono">{alarm.tag}</span>
              <span className="text-[10px] text-gray-500">{alarm.unit}</span>
              <span className="text-[10px] text-gray-300 truncate">{alarm.desc}</span>
              <span className="text-[10px] text-gray-300">{alarm.value} {alarm.eu}</span>
              <span className="text-[10px] text-gray-500">{alarm.ts}</span>
              <div className="flex gap-1">
                {!alarm.acked && !alarm.shelved && (
                  <button
                    onClick={() => sim.ackAlarm(alarm.id)}
                    className="px-2 py-0.5 bg-amber-700/60 hover:bg-amber-600 text-amber-200 text-[10px] rounded transition-colors font-bold"
                  >
                    ACK
                  </button>
                )}
                {alarm.acked && !alarm.shelved && (
                  <span className="px-2 py-0.5 bg-gray-700/30 text-gray-500 text-[10px] rounded">Acked</span>
                )}
                {!alarm.shelved && (
                  <button
                    onClick={() => sim.shelveAlarm(alarm.id)}
                    className="px-2 py-0.5 border border-[#2a2d3e] hover:border-gray-500 text-gray-500 text-[10px] rounded transition-colors"
                  >
                    Shelve
                  </button>
                )}
                <button
                  onClick={() => sim.clearAlarm(alarm.id)}
                  className="px-2 py-0.5 border border-[#2a2d3e] hover:border-red-700 text-gray-600 hover:text-red-400 text-[10px] rounded transition-colors"
                >
                  Clear
                </button>
              </div>
            </div>
          )
        })}
        {sorted.length === 0 && (
          <div className="py-12 text-center text-green-400 text-xs">
            ✓ No active alarms
          </div>
        )}
      </div>
    </div>
  )
}
