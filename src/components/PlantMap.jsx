import { useState } from 'react'
import { UNITS } from '../data/refinery'
import { instruments } from '../data/instruments'

function unitHealth(unitId, pvs) {
  const insts = instruments.filter(i => i.unit === unitId)
  const faults = insts.filter(i => i.status === 'Fault').length
  const alarmInsts = insts.filter(i => i.status === 'Alarm').length
  if (faults > 0) return 'red'
  if (alarmInsts > 0) return 'yellow'
  return 'green'
}

const healthColors = {
  green:  { fill: '#052e16', stroke: '#22c55e', text: '#22c55e' },
  yellow: { fill: '#422006', stroke: '#eab308', text: '#eab308' },
  red:    { fill: '#450a0a', stroke: '#ef4444', text: '#ef4444' },
}

export default function PlantMap({ sim, setView }) {
  const [selectedUnit, setSelectedUnit] = useState(null)

  const unitInstruments = selectedUnit
    ? instruments.filter(i => i.unit === selectedUnit)
    : []

  return (
    <div className="p-4 flex gap-4 h-full">
      {/* SVG plant */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-amber-400 uppercase tracking-widest">Plant Map</h2>
          <div className="flex gap-3 text-[10px]">
            {['green','yellow','red'].map(c => (
              <span key={c} className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm inline-block" style={{background: healthColors[c].stroke}}/>
                <span className="text-gray-400 capitalize">{c === 'green' ? 'Normal' : c === 'yellow' ? 'Alarm' : 'Fault'}</span>
              </span>
            ))}
          </div>
        </div>

        <svg
          viewBox="0 0 660 520"
          className="w-full border border-[#2a2d3e] rounded bg-[#1a1d27]"
          style={{ maxHeight: '460px' }}
        >
          {/* Grid lines */}
          {[100,200,300,400,500].map(y => (
            <line key={y} x1="0" y1={y} x2="660" y2={y} stroke="#2a2d3e" strokeWidth="0.5" />
          ))}
          {[100,200,300,400,500,600].map(x => (
            <line key={x} x1={x} y1="0" x2={x} y2="520" stroke="#2a2d3e" strokeWidth="0.5" />
          ))}

          {/* Process flow lines (simplified) */}
          <g stroke="#374151" strokeWidth="2" fill="none" strokeDasharray="4,3">
            {/* CDU → NHT */}
            <line x1="220" y1="130" x2="260" y2="130" />
            {/* NHT → FCC */}
            <line x1="400" y1="130" x2="440" y2="130" />
            {/* CDU → HDS */}
            <line x1="140" y1="180" x2="140" y2="230" />
            {/* HDS → AMN */}
            <line x1="200" y1="280" x2="240" y2="280" />
            {/* AMN → SRU */}
            <line x1="380" y1="280" x2="420" y2="280" />
            {/* TK → CDU */}
            <line x1="350" y1="380" x2="350" y2="130" stroke="#4b5563" />
            {/* UTL → everywhere (dashed steam) */}
            <line x1="140" y1="380" x2="140" y2="330" strokeDasharray="2,4" stroke="#1e3a5f" />
          </g>

          {/* Units */}
          {UNITS.map(unit => {
            const health = unitHealth(unit.id, sim.pvs)
            const c = healthColors[health]
            const insts = instruments.filter(i => i.unit === unit.id)
            const faultCount = insts.filter(i => i.status !== 'Normal').length
            const isSelected = selectedUnit === unit.id

            return (
              <g key={unit.id} onClick={() => setSelectedUnit(isSelected ? null : unit.id)} style={{ cursor:'pointer' }}>
                <rect
                  x={unit.x} y={unit.y} width={unit.w} height={unit.h}
                  rx="4"
                  fill={c.fill}
                  stroke={isSelected ? '#f59e0b' : c.stroke}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  opacity="0.9"
                />
                {/* Unit label */}
                <text x={unit.x + unit.w/2} y={unit.y + 22} textAnchor="middle" fill={c.text} fontSize="13" fontWeight="700" fontFamily="monospace">
                  {unit.abbr}
                </text>
                <text x={unit.x + unit.w/2} y={unit.y + 38} textAnchor="middle" fill="#9ca3af" fontSize="8" fontFamily="monospace">
                  {unit.name}
                </text>

                {/* Instrument count */}
                <text x={unit.x + unit.w/2} y={unit.y + 58} textAnchor="middle" fill="#6b7280" fontSize="8" fontFamily="monospace">
                  {insts.length} instruments
                </text>

                {/* Fault badge */}
                {faultCount > 0 && (
                  <g>
                    <circle cx={unit.x + unit.w - 8} cy={unit.y + 8} r="8" fill="#ef4444" />
                    <text x={unit.x + unit.w - 8} y={unit.y + 12} textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="monospace">
                      {faultCount}
                    </text>
                  </g>
                )}

                {/* Selected indicator */}
                {isSelected && (
                  <rect x={unit.x} y={unit.y} width={unit.w} height={unit.h} rx="4" fill="#f59e0b" opacity="0.08" />
                )}

                {/* Mini PV bars */}
                {insts.slice(0, 3).map((inst, idx) => {
                  const pv = sim.pvs[inst.tag] ?? inst.pvMin
                  const [lo, hi] = inst.range
                  const pct = Math.min(100, Math.max(0, ((pv - lo) / (hi - lo)) * 100))
                  return (
                    <g key={inst.tag}>
                      <rect x={unit.x + 6} y={unit.y + 68 + idx * 9} width={unit.w - 12} height={5} rx="1" fill="#111827" />
                      <rect x={unit.x + 6} y={unit.y + 68 + idx * 9} width={(unit.w - 12) * pct / 100} height={5} rx="1" fill={pct > 90 ? '#ef4444' : pct > 75 ? '#eab308' : '#22c55e'} opacity="0.8" />
                      <text x={unit.x + 6} y={unit.y + 65 + idx * 9} fill="#4b5563" fontSize="6" fontFamily="monospace">{inst.tag}</text>
                    </g>
                  )
                })}
              </g>
            )
          })}

          {/* Title */}
          <text x="330" y="500" textAnchor="middle" fill="#374151" fontSize="9" fontFamily="monospace">
            GULF COAST REFINERY COMPLEX — UNIT OVERVIEW
          </text>
        </svg>
      </div>

      {/* Side panel: instruments for selected unit */}
      {selectedUnit && (
        <div className="w-72 flex-shrink-0 bg-[#1a1d27] border border-[#2a2d3e] rounded overflow-hidden flex flex-col">
          <div className="px-3 py-2 border-b border-[#2a2d3e] flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400">{selectedUnit} — Instruments</span>
            <button onClick={() => setSelectedUnit(null)} className="text-gray-500 hover:text-gray-300 text-lg leading-none">×</button>
          </div>
          <div className="overflow-y-auto flex-1 divide-y divide-[#2a2d3e]">
            {unitInstruments.map(inst => {
              const pv = sim.pvs[inst.tag] ?? inst.pvMin
              const [lo, hi] = inst.range
              const pct = Math.min(100, Math.max(0, ((pv - lo) / (hi - lo)) * 100))
              return (
                <div key={inst.tag} className="px-3 py-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-300">{inst.tag}</span>
                    <span className={`text-[10px] px-1 rounded ${
                      inst.status === 'Normal' ? 'text-green-400' :
                      inst.status === 'Alarm'  ? 'text-amber-400' : 'text-red-400'
                    }`}>{inst.status}</span>
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5 leading-tight">{inst.desc}</div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex-1 h-1.5 bg-gray-800 rounded">
                      <div className="h-full rounded" style={{ width: `${pct}%`, background: pct > 90 ? '#ef4444' : pct > 75 ? '#eab308' : '#22c55e' }} />
                    </div>
                    <span className="text-[10px] text-gray-300 w-20 text-right">{pv.toFixed(1)} {inst.eu}</span>
                  </div>
                  <div className="text-[10px] text-gray-600 mt-0.5">{inst.mfr} {inst.model} · {inst.protocol}</div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
