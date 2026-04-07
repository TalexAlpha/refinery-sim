import { useState } from 'react'
import { instruments, INSTRUMENT_TYPES } from '../data/instruments'
import { UNITS } from '../data/refinery'

const statusColors = {
  Normal: 'text-green-400',
  Alarm:  'text-amber-400',
  Fault:  'text-red-400',
}

export default function InstrumentList({ sim }) {
  const [search, setSearch]       = useState('')
  const [unitFilter, setUnit]     = useState('all')
  const [typeFilter, setType]     = useState('all')
  const [statusFilter, setStatus] = useState('all')
  const [selected, setSelected]   = useState(null)

  const filtered = instruments.filter(i => {
    const s = search.toLowerCase()
    const matchSearch = !s || i.tag.toLowerCase().includes(s) || i.desc.toLowerCase().includes(s)
    const matchUnit   = unitFilter === 'all' || i.unit === unitFilter
    const matchType   = typeFilter === 'all' || i.type === typeFilter
    const matchStatus = statusFilter === 'all' || i.status === statusFilter
    return matchSearch && matchUnit && matchType && matchStatus
  })

  const sel = selected ? instruments.find(i => i.tag === selected) : null
  const selPV = sel ? (sim.pvs[sel.tag] ?? sel.pvMin) : 0

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: list */}
      <div className="w-[460px] flex-shrink-0 flex flex-col border-r border-[#2a2d3e]">
        {/* Header + filters */}
        <div className="p-3 border-b border-[#2a2d3e] space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-amber-400 uppercase tracking-widest">Instrument Database</h2>
            <span className="text-[10px] text-gray-500">{filtered.length}/{instruments.length}</span>
          </div>
          <input
            type="text"
            placeholder="Search tag or description…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-[#0f1117] border border-[#2a2d3e] rounded px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-amber-400/50"
          />
          <div className="grid grid-cols-3 gap-1">
            <select value={unitFilter} onChange={e => setUnit(e.target.value)} className="bg-[#0f1117] border border-[#2a2d3e] text-[10px] text-gray-400 rounded px-1 py-1">
              <option value="all">All Units</option>
              {UNITS.map(u => <option key={u.id} value={u.id}>{u.id} – {u.abbr}</option>)}
            </select>
            <select value={typeFilter} onChange={e => setType(e.target.value)} className="bg-[#0f1117] border border-[#2a2d3e] text-[10px] text-gray-400 rounded px-1 py-1">
              <option value="all">All Types</option>
              {INSTRUMENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select value={statusFilter} onChange={e => setStatus(e.target.value)} className="bg-[#0f1117] border border-[#2a2d3e] text-[10px] text-gray-400 rounded px-1 py-1">
              <option value="all">All Status</option>
              <option value="Normal">Normal</option>
              <option value="Alarm">Alarm</option>
              <option value="Fault">Fault</option>
            </select>
          </div>
        </div>

        {/* Table header */}
        <div className="grid grid-cols-[80px_1fr_70px_60px] gap-1 px-3 py-1.5 border-b border-[#2a2d3e] bg-[#0f1117]">
          {['Tag','Description','PV','Status'].map(h => (
            <span key={h} className="text-[9px] text-gray-600 uppercase tracking-widest">{h}</span>
          ))}
        </div>

        {/* Rows */}
        <div className="flex-1 overflow-y-auto">
          {filtered.map(inst => {
            const pv = sim.pvs[inst.tag] ?? inst.pvMin
            return (
              <button
                key={inst.tag}
                onClick={() => setSelected(inst.tag === selected ? null : inst.tag)}
                className={`w-full grid grid-cols-[80px_1fr_70px_60px] gap-1 px-3 py-1.5 text-left hover:bg-white/5 border-b border-[#1a1d27] transition-colors ${selected === inst.tag ? 'bg-amber-400/5 border-r-2 border-r-amber-400' : ''}`}
              >
                <span className="text-[10px] font-bold text-gray-300 font-mono">{inst.tag}</span>
                <span className="text-[10px] text-gray-500 truncate">{inst.desc}</span>
                <span className="text-[10px] text-gray-300 text-right">{pv.toFixed(1)} {inst.eu}</span>
                <span className={`text-[10px] text-right ${statusColors[inst.status]}`}>{inst.status}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Right: detail */}
      <div className="flex-1 overflow-y-auto">
        {sel ? (
          <div className="p-4 space-y-4 max-w-lg">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-lg font-bold text-amber-400">{sel.tag}</span>
                <span className={`text-xs ${statusColors[sel.status]}`}>{sel.status}</span>
              </div>
              <p className="text-xs text-gray-400">{sel.desc}</p>
            </div>

            {/* Live PV bar */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
              <div className="flex justify-between mb-2 text-[10px]">
                <span className="text-gray-500">LIVE PV</span>
                <span className="text-gray-300 font-bold text-sm">{selPV.toFixed(2)} {sel.eu}</span>
              </div>
              <div className="h-4 bg-gray-800 rounded overflow-hidden">
                {(() => {
                  const [lo, hi] = sel.range
                  const pct = Math.min(100, Math.max(0, ((selPV - lo) / (hi - lo)) * 100))
                  return <div className="h-full rounded transition-all duration-500" style={{ width:`${pct}%`, background: pct > 90 ? '#ef4444' : pct > 75 ? '#eab308' : '#22c55e' }} />
                })()}
              </div>
              <div className="flex justify-between text-[9px] text-gray-600 mt-1">
                <span>{sel.range[0]} {sel.eu}</span>
                <span>{sel.range[1]} {sel.eu}</span>
              </div>
            </div>

            {/* Nameplate */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Nameplate</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {[
                  ['Tag',         sel.tag],
                  ['Unit',        sel.unit],
                  ['Type',        sel.type],
                  ['Manufacturer',sel.mfr],
                  ['Model',       sel.model],
                  ['Protocol',    sel.protocol],
                  ['Range',       `${sel.range[0]}–${sel.range[1]} ${sel.eu}`],
                  ['Eng Units',   sel.eu],
                ].map(([k,v]) => (
                  <div key={k} className="flex justify-between border-b border-[#2a2d3e] pb-0.5">
                    <span className="text-gray-600">{k}</span>
                    <span className="text-gray-300">{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Calibration */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Calibration Record</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                {[
                  ['Last Calibrated', sel.lastCal],
                  ['Next Due',        sel.nextCal],
                ].map(([k,v]) => {
                  const overdue = v <= new Date().toISOString().split('T')[0]
                  return (
                    <div key={k} className="flex justify-between border-b border-[#2a2d3e] pb-0.5">
                      <span className="text-gray-600">{k}</span>
                      <span className={k === 'Next Due' && overdue ? 'text-red-400 font-bold' : 'text-gray-300'}>{v}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600 text-xs">
            Select an instrument tag to view details
          </div>
        )}
      </div>
    </div>
  )
}
