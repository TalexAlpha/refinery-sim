import { useState } from 'react'
import { instruments } from '../data/instruments'
import { SHIFT_TECHNICIAN } from '../data/refinery'

const CHECKLIST_TEMPLATES = {
  PT: [
    'Obtain approved work permit and LOTO',
    'Verify instrument air supply present at transmitter',
    'Isolate transmitter from process (primary isolation valve closed)',
    'Connect test equipment: HART communicator and decade box/pressure calibrator',
    'Verify 24 VDC loop power at transmitter terminals',
    'Apply 4 mA input — confirm DCS reads engineering unit low range',
    'Apply 20 mA input — confirm DCS reads engineering unit high range',
    'Perform 5-point calibration (0%, 25%, 50%, 75%, 100%)',
    'Check HART device tag, PV, AO, and diagnostic status',
    'Restore process isolation — open primary valve slowly',
    'Verify DCS reads actual process value after restore',
    'Return work permit and document loop check record',
  ],
  FT: [
    'Obtain approved work permit and LOTO',
    'Confirm flow process is at normal operating conditions',
    'Connect HART communicator to transmitter',
    'Verify loop power: 24 VDC at terminals',
    'At zero flow condition: confirm 4 mA output and DCS reads 0 EU',
    'Apply known flow reference or simulate via HART',
    'Confirm DCS reading tracks simulated PV within ±0.5% span',
    'Check for process leaks at impulse lines and manifold',
    'Verify correct damping configuration in HART',
    'Document as-found and as-left readings',
    'Return work permit and sign off loop check form',
  ],
  TT: [
    'Obtain approved work permit and LOTO',
    'Identify thermocouple type (K, J, E) or RTD (PT100, PT1000)',
    'Verify loop power and check for hot junction opens/shorts',
    'Connect decade resistance box or TC source to transmitter input',
    'Simulate low range input — confirm DCS reads low range EU',
    'Simulate high range input — confirm DCS reads high range EU',
    'Perform 5-point calibration across temperature range',
    'Check HART device tag and sensor limits',
    'Restore field wiring — torque terminals to spec',
    'Verify DCS reading returns to normal process temperature',
    'Document as-found, as-left, and technician sign-off',
  ],
  LT: [
    'Obtain approved work permit and LOTO',
    'Coordinate level change with control room if needed',
    'Verify bridle / stillwell connections are tight with no leaks',
    'Drain and vent transmitter manifold — check for pluggage',
    'Connect HART communicator and verify device configuration',
    'Apply known zero level reference — confirm 4 mA / DCS low range',
    'Apply 100% span — confirm 20 mA / DCS high range',
    'Verify process connection alignment: low side and high side',
    'Check for correct zero suppression/elevation configuration',
    'Restore isolation valves — verify level indication in DCS',
    'Compare DCS reading with independent level measurement if available',
    'Document loop check record and close work permit',
  ],
  CV: [
    'Obtain approved work permit — confirm bypass valve available',
    'Coordinate with DCS operator for valve stroke test',
    'Connect HART communicator to DVC positioner',
    'Perform full stroke test: 0% → 100% → 0% (record travel time)',
    'Perform partial stroke test at 25%, 50%, 75%, 100% setpoints',
    'Verify DCS output matches positioner feedback within ±1%',
    'Check air supply pressure at positioner (min 30 psig)',
    'Inspect valve packing for leaks',
    'Check instrument tubing for kinks, leaks, or corrosion',
    'Tune positioner PID if response is sluggish or oscillating',
    'Return DCS control and verify normal operation',
    'Document full stroke test results and sign work permit',
  ],
  AT: [
    'Obtain work permit and analyzer shutdown authorization',
    'Verify sample conditioning system: filters, pump, drain pot',
    'Check calibration gas cylinder pressures (zero, span, mid-range)',
    'Inject zero gas — confirm analyzer reads within ±2% of zero',
    'Inject span gas — confirm analyzer reads certified concentration',
    'Perform mid-range calibration point if required',
    'Verify sample line flow rate at analyzer inlet',
    'Check heated sample line temperature (if applicable)',
    'Inspect probe and sample probe filter for pluggage',
    'Restore sample to process — verify normal reading in DCS',
    'Record as-found, as-left, and calibration gas cert numbers',
    'Close work permit and update calibration record',
  ],
}

function getChecklist(type) {
  return CHECKLIST_TEMPLATES[type] || CHECKLIST_TEMPLATES.PT
}

export default function LoopCheck({ sim }) {
  const [selectedTag, setSelectedTag] = useState(null)
  const [search, setSearch] = useState('')
  const [checks, setChecks] = useState({})
  const [signals, setSignals] = useState({ loopMA: '', dcsPV: '', tolerance: '' })
  const [submitted, setSubmitted] = useState(false)

  const filtered = instruments.filter(i => {
    const s = search.toLowerCase()
    return !s || i.tag.toLowerCase().includes(s) || i.desc.toLowerCase().includes(s)
  })

  const sel = selectedTag ? instruments.find(i => i.tag === selectedTag) : null
  const checklist = sel ? getChecklist(sel.type) : []
  const completedCount = checklist.filter((_, i) => checks[i]).length
  const allChecked = checklist.length > 0 && completedCount === checklist.length

  function selectInstrument(tag) {
    setSelectedTag(tag)
    setChecks({})
    setSignals({ loopMA: '', dcsPV: '', tolerance: '' })
    setSubmitted(false)
  }

  function toggleCheck(i) {
    setChecks(prev => ({ ...prev, [i]: !prev[i] }))
  }

  function submit() {
    setSubmitted(true)
  }

  const pv = sel ? (sim.pvs[sel.tag] ?? sel.pvMin) : 0
  const expectedMA = sel ? parseFloat((4 + 16 * Math.min(1, Math.max(0, (pv - sel.range[0]) / (sel.range[1] - sel.range[0])))).toFixed(3)) : 0

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: instrument selector */}
      <div className="w-72 flex-shrink-0 flex flex-col border-r border-[#2a2d3e]">
        <div className="p-3 border-b border-[#2a2d3e]">
          <h2 className="text-sm font-bold text-amber-400 uppercase tracking-widest mb-2">Loop Check</h2>
          <input
            type="text"
            placeholder="Search tag or description…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-[#0f1117] border border-[#2a2d3e] rounded px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-amber-400/50"
          />
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-[#2a2d3e]">
          {filtered.map(inst => (
            <button
              key={inst.tag}
              onClick={() => selectInstrument(inst.tag)}
              className={`w-full text-left px-3 py-2 hover:bg-white/5 transition-colors ${selectedTag === inst.tag ? 'bg-amber-400/5 border-r-2 border-amber-400' : ''}`}
            >
              <div className="text-xs font-bold text-gray-300">{inst.tag}</div>
              <div className="text-[10px] text-gray-500 truncate mt-0.5">{inst.desc}</div>
              <div className="text-[10px] text-gray-600">{inst.unit} · {inst.type}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Right: loop check form */}
      <div className="flex-1 overflow-y-auto p-4">
        {sel ? (
          <div className="max-w-2xl space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-bold text-amber-400">{sel.tag}</div>
                <div className="text-xs text-gray-400">{sel.desc}</div>
                <div className="text-[10px] text-gray-600">{sel.unit} · {sel.mfr} {sel.model} · {sel.protocol}</div>
              </div>
              <div className="text-right text-[10px] text-gray-500">
                <div>{SHIFT_TECHNICIAN.name} · {SHIFT_TECHNICIAN.badge}</div>
                <div>{new Date().toISOString().split('T')[0]}</div>
              </div>
            </div>

            {/* Live readings */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-2">
                <div className="text-[9px] text-gray-600 uppercase tracking-widest">Live PV</div>
                <div className="text-sm font-bold text-gray-200 mt-0.5">{pv.toFixed(2)} {sel.eu}</div>
              </div>
              <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-2">
                <div className="text-[9px] text-gray-600 uppercase tracking-widest">Expected 4-20mA</div>
                <div className="text-sm font-bold text-gray-200 mt-0.5">{expectedMA} mA</div>
              </div>
              <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-2">
                <div className="text-[9px] text-gray-600 uppercase tracking-widest">Range</div>
                <div className="text-sm font-bold text-gray-200 mt-0.5">{sel.range[0]}–{sel.range[1]} {sel.eu}</div>
              </div>
            </div>

            {/* Signal verification */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-3">Signal Verification</div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[10px] text-gray-500 block mb-1">Measured Loop mA</label>
                  <input
                    type="number" step="0.01" placeholder={`${expectedMA}`}
                    value={signals.loopMA}
                    onChange={e => setSignals(p => ({ ...p, loopMA: e.target.value }))}
                    className="w-full bg-[#0f1117] border border-[#2a2d3e] rounded px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-amber-400/50"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 block mb-1">DCS Indicated PV</label>
                  <input
                    type="number" step="0.01" placeholder={`${pv.toFixed(2)}`}
                    value={signals.dcsPV}
                    onChange={e => setSignals(p => ({ ...p, dcsPV: e.target.value }))}
                    className="w-full bg-[#0f1117] border border-[#2a2d3e] rounded px-2 py-1 text-xs text-gray-300 focus:outline-none focus:border-amber-400/50"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-500 block mb-1">mA Delta</label>
                  <div className="text-sm font-bold pt-1 text-gray-300">
                    {signals.loopMA ? `${Math.abs(parseFloat(signals.loopMA) - expectedMA).toFixed(3)} mA` : '—'}
                  </div>
                </div>
              </div>
            </div>

            {/* Checklist */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded">
              <div className="px-3 py-2 border-b border-[#2a2d3e] flex items-center justify-between">
                <div className="text-[10px] text-gray-500 uppercase tracking-widest">
                  {sel.type} Loop Check Checklist
                </div>
                <div className="text-[10px] text-gray-500">{completedCount}/{checklist.length} complete</div>
              </div>
              {/* Progress bar */}
              <div className="h-1 bg-gray-800">
                <div
                  className="h-full bg-amber-400 transition-all duration-300"
                  style={{ width: `${checklist.length ? (completedCount / checklist.length) * 100 : 0}%` }}
                />
              </div>
              <div className="divide-y divide-[#1a1d27]">
                {checklist.map((item, i) => (
                  <label key={i} className={`flex items-start gap-3 px-3 py-2 cursor-pointer hover:bg-white/5 transition-colors ${checks[i] ? 'opacity-60' : ''}`}>
                    <input
                      type="checkbox"
                      checked={!!checks[i]}
                      onChange={() => toggleCheck(i)}
                      className="accent-amber-400 mt-0.5 flex-shrink-0"
                    />
                    <div className="flex items-start gap-2">
                      <span className="text-[10px] text-gray-600 flex-shrink-0 w-4">{i + 1}.</span>
                      <span className={`text-xs ${checks[i] ? 'line-through text-gray-600' : 'text-gray-300'}`}>{item}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit */}
            {!submitted ? (
              <button
                disabled={!allChecked}
                onClick={submit}
                className={`w-full py-2 rounded font-bold text-xs transition-colors ${
                  allChecked
                    ? 'bg-green-700 hover:bg-green-600 text-white'
                    : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                }`}
              >
                {allChecked ? 'Submit Loop Check Record' : `Complete all ${checklist.length - completedCount} remaining steps to submit`}
              </button>
            ) : (
              <div className="bg-green-900/30 border border-green-700 rounded p-4 text-center">
                <div className="text-green-400 font-bold text-sm">✓ Loop Check Record Submitted</div>
                <div className="text-[10px] text-gray-400 mt-1">
                  {sel.tag} · {SHIFT_TECHNICIAN.name} · {new Date().toLocaleString()}
                </div>
                <button
                  onClick={() => { setChecks({}); setSubmitted(false) }}
                  className="mt-2 px-3 py-1 border border-[#2a2d3e] text-gray-400 text-xs rounded hover:text-gray-200"
                >
                  Run Another Loop Check
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600 text-xs">
            Select an instrument tag to begin a loop check
          </div>
        )}
      </div>
    </div>
  )
}
