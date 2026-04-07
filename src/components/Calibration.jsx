import { useState } from 'react'
import { instruments, getOverdueCalibrations, getDueCalibrations } from '../data/instruments'

function pctErr(ref, actual) {
  if (ref === 0) return 0
  return ((actual - ref) / ref * 100)
}

function generatePoints(inst) {
  const [lo, hi] = inst.range
  const span = hi - lo
  return [0, 25, 50, 75, 100].map(pct => {
    const ref = lo + span * pct / 100
    const drift = (Math.random() - 0.5) * span * 0.02
    return {
      pct,
      refInput: parseFloat(ref.toFixed(3)),
      asFound: parseFloat((ref + drift).toFixed(3)),
      asLeft: parseFloat(ref.toFixed(3)),
      maOut: parseFloat((4 + 16 * pct / 100).toFixed(3)),
    }
  })
}

export default function Calibration({ sim }) {
  const [selected, setSelected] = useState(null)
  const [tab, setTab] = useState('overdue')
  const [calState, setCalState] = useState(null) // null | 'in-progress' | 'complete'
  const [calPoints, setCalPoints] = useState([])
  const [hartView, setHartView] = useState(false)

  const overdue = getOverdueCalibrations()
  const dueSoon = getDueCalibrations(14)
  const allCal  = instruments

  const listItems = tab === 'overdue' ? overdue : tab === 'soon' ? dueSoon : allCal
  const sel = selected ? instruments.find(i => i.tag === selected) : null

  function startCal() {
    if (!sel) return
    setCalPoints(generatePoints(sel))
    setCalState('in-progress')
    setHartView(false)
  }

  function completeCal() {
    setCalState('complete')
  }

  function updateAsLeft(idx, val) {
    setCalPoints(prev => prev.map((p, i) => i === idx ? { ...p, asLeft: parseFloat(val) || 0 } : p))
  }

  const maxErrFound = calPoints.length ? Math.max(...calPoints.map(p => Math.abs(pctErr(p.refInput, p.asFound)))) : 0
  const maxErrLeft  = calPoints.length ? Math.max(...calPoints.map(p => Math.abs(pctErr(p.refInput, p.asLeft)))) : 0
  const ACCURACY = 0.25 // ±0.25% span — typical ISA accuracy class

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left list */}
      <div className="w-80 flex-shrink-0 flex flex-col border-r border-[#2a2d3e]">
        <div className="p-3 border-b border-[#2a2d3e]">
          <h2 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-2">Calibration</h2>
          <div className="flex gap-1">
            {[
              { id:'overdue', label:`Overdue (${overdue.length})` },
              { id:'soon',    label:`Due Soon (${dueSoon.length})` },
              { id:'all',     label:'All' },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex-1 text-[10px] px-2 py-1 rounded border transition-colors ${
                  tab === t.id ? 'border-amber-400 text-amber-400 bg-amber-400/10' : 'border-[#2a2d3e] text-gray-500 hover:text-gray-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-[#2a2d3e]">
          {listItems.map(inst => {
            const today = new Date().toISOString().split('T')[0]
            const isOverdue = inst.nextCal <= today
            return (
              <button
                key={inst.tag}
                onClick={() => { setSelected(inst.tag); setCalState(null) }}
                className={`w-full text-left px-3 py-2 hover:bg-white/5 transition-colors ${selected === inst.tag ? 'bg-amber-400/5 border-r-2 border-amber-400' : ''}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-300">{inst.tag}</span>
                  <span className={`text-[10px] ${isOverdue ? 'text-red-400 font-bold' : 'text-amber-400'}`}>
                    {isOverdue ? 'OVERDUE' : inst.nextCal}
                  </span>
                </div>
                <div className="text-[10px] text-gray-500 mt-0.5 truncate">{inst.desc}</div>
                <div className="text-[10px] text-gray-600">{inst.unit} · {inst.mfr} {inst.model}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Right: calibration work area */}
      <div className="flex-1 overflow-y-auto p-4">
        {sel ? (
          <div className="max-w-2xl space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-bold text-amber-400">{sel.tag}</div>
                <div className="text-xs text-gray-400">{sel.desc}</div>
                <div className="text-[10px] text-gray-600 mt-0.5">{sel.mfr} {sel.model} · {sel.protocol} · Range: {sel.range[0]}–{sel.range[1]} {sel.eu}</div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setHartView(!hartView)}
                  className={`px-3 py-1.5 text-xs rounded border transition-colors ${hartView ? 'border-blue-400 text-blue-400 bg-blue-400/10' : 'border-[#2a2d3e] text-gray-400 hover:text-gray-200'}`}
                >
                  HART Comm
                </button>
                {calState === null && (
                  <button onClick={startCal} className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-xs rounded font-bold transition-colors">
                    Start Calibration
                  </button>
                )}
              </div>
            </div>

            {/* HART communicator panel */}
            {hartView && (
              <div className="bg-[#0a0f1a] border border-blue-800/50 rounded p-3 font-mono text-[11px]">
                <div className="text-blue-400 mb-2 font-bold">── HART Communicator ──────────────────────</div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-0.5 text-green-400">
                  <span>Tag:</span>          <span>{sel.tag}</span>
                  <span>Manufacturer:</span>  <span>{sel.mfr}</span>
                  <span>Model:</span>         <span>{sel.model}</span>
                  <span>PV:</span>            <span className="text-yellow-300">{(sim.pvs[sel.tag] ?? sel.pvMin).toFixed(3)} {sel.eu}</span>
                  <span>AO:</span>            <span className="text-yellow-300">{(4 + 16 * Math.min(1, Math.max(0, ((sim.pvs[sel.tag] ?? sel.pvMin) - sel.range[0]) / (sel.range[1] - sel.range[0])))).toFixed(3)} mA</span>
                  <span>% Range:</span>       <span>{(Math.min(100, Math.max(0, ((sim.pvs[sel.tag] ?? sel.pvMin) - sel.range[0]) / (sel.range[1] - sel.range[0]) * 100))).toFixed(1)} %</span>
                  <span>LRV:</span>           <span>{sel.range[0]} {sel.eu}</span>
                  <span>URV:</span>           <span>{sel.range[1]} {sel.eu}</span>
                  <span>Protocol:</span>      <span>{sel.protocol}</span>
                  <span>Last Cal:</span>      <span>{sel.lastCal}</span>
                </div>
                <div className="text-blue-400 mt-2">───────────────────────────────────────────</div>
              </div>
            )}

            {/* Calibration form */}
            {calState === 'in-progress' && (
              <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded">
                <div className="px-3 py-2 border-b border-[#2a2d3e]">
                  <div className="text-xs font-bold text-gray-300 uppercase tracking-wider">5-Point Calibration — ISA Procedure</div>
                  <div className="text-[10px] text-gray-500 mt-0.5">Accuracy class: ±{ACCURACY}% span · Range: {sel.range[0]}–{sel.range[1]} {sel.eu}</div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-[11px]">
                    <thead>
                      <tr className="border-b border-[#2a2d3e]">
                        {['% Input','Ref Input','As-Found','% Err F','As-Left (edit)','% Err L','4-20mA Out'].map(h => (
                          <th key={h} className="px-3 py-2 text-left text-gray-600 uppercase text-[9px] tracking-wider font-normal">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {calPoints.map((p, i) => {
                        const errF = pctErr(p.refInput, p.asFound)
                        const errL = pctErr(p.refInput, p.asLeft)
                        const failF = Math.abs(errF) > ACCURACY
                        const failL = Math.abs(errL) > ACCURACY
                        return (
                          <tr key={i} className="border-b border-[#1a1d27] hover:bg-white/5">
                            <td className="px-3 py-2 text-gray-400">{p.pct}%</td>
                            <td className="px-3 py-2 text-gray-300">{p.refInput}</td>
                            <td className="px-3 py-2 text-gray-300">{p.asFound}</td>
                            <td className={`px-3 py-2 font-bold ${failF ? 'text-red-400' : 'text-green-400'}`}>{errF.toFixed(3)}%</td>
                            <td className="px-3 py-2">
                              <input
                                type="number"
                                step="0.001"
                                value={p.asLeft}
                                onChange={e => updateAsLeft(i, e.target.value)}
                                className="w-24 bg-[#0f1117] border border-[#2a2d3e] rounded px-1 py-0.5 text-xs text-gray-300 focus:outline-none focus:border-amber-400/50"
                              />
                            </td>
                            <td className={`px-3 py-2 font-bold ${failL ? 'text-red-400' : 'text-green-400'}`}>{errL.toFixed(3)}%</td>
                            <td className="px-3 py-2 text-gray-400">{p.maOut.toFixed(3)} mA</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="px-3 py-3 border-t border-[#2a2d3e] flex items-center justify-between">
                  <div className="text-[10px] text-gray-500">
                    Max as-found error: <span className={maxErrFound > ACCURACY ? 'text-red-400 font-bold' : 'text-green-400'}>{maxErrFound.toFixed(3)}%</span>
                    <span className="mx-2">·</span>
                    Max as-left error: <span className={maxErrLeft > ACCURACY ? 'text-red-400 font-bold' : 'text-green-400'}>{maxErrLeft.toFixed(3)}%</span>
                  </div>
                  <button onClick={completeCal} className="px-4 py-1.5 bg-green-700 hover:bg-green-600 text-white text-xs rounded font-bold transition-colors">
                    Record & Complete
                  </button>
                </div>
              </div>
            )}

            {/* Completion certificate */}
            {calState === 'complete' && (
              <div className="bg-[#1a1d27] border border-green-800/50 rounded p-4">
                <div className="text-green-400 font-bold text-sm mb-3">✓ Calibration Complete</div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs">
                  {[
                    ['Tag',           sel.tag],
                    ['Calibrated by', 'L. Reyes (IT-4471)'],
                    ['Date',          new Date().toISOString().split('T')[0]],
                    ['Procedure',     'ISA-5.1 5-Point Cal'],
                    ['As-Found Max Err', `${maxErrFound.toFixed(3)}%`],
                    ['As-Left Max Err',  `${maxErrLeft.toFixed(3)}%`],
                    ['Accuracy Class',   `±${ACCURACY}%`],
                    ['Result',           maxErrLeft <= ACCURACY ? 'PASS' : 'FAIL'],
                  ].map(([k,v]) => (
                    <div key={k} className="flex justify-between border-b border-[#2a2d3e] pb-0.5">
                      <span className="text-gray-600">{k}</span>
                      <span className={k === 'Result' ? (v === 'PASS' ? 'text-green-400 font-bold' : 'text-red-400 font-bold') : 'text-gray-300'}>{v}</span>
                    </div>
                  ))}
                </div>
                <button onClick={() => setCalState(null)} className="mt-3 px-3 py-1.5 border border-[#2a2d3e] text-gray-400 text-xs rounded hover:text-gray-200 transition-colors">
                  Close
                </button>
              </div>
            )}

            {/* History */}
            {calState === null && (
              <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
                <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Calibration History</div>
                <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs">
                  {[
                    ['Last Calibrated', sel.lastCal],
                    ['Next Due',        sel.nextCal],
                    ['Cal Interval',    '90 days'],
                  ].map(([k,v]) => {
                    const isNextDue = k === 'Next Due'
                    const overdue = isNextDue && v <= new Date().toISOString().split('T')[0]
                    return (
                      <div key={k}>
                        <div className="text-gray-600 text-[9px] uppercase tracking-widest">{k}</div>
                        <div className={overdue ? 'text-red-400 font-bold' : 'text-gray-300'}>{v}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600 text-xs">
            Select an instrument to begin calibration
          </div>
        )}
      </div>
    </div>
  )
}
