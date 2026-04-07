import { useState } from 'react'
import { WO_TYPES, WO_PRIORITIES, WO_STATUSES } from '../data/workOrders'
import { SHIFT_TECHNICIAN } from '../data/refinery'

const priorityColors = {
  'Safety Critical': 'bg-red-700/60 text-red-200 border-red-700',
  'High':            'bg-amber-700/60 text-amber-200 border-amber-700',
  'Routine':         'bg-gray-700/50 text-gray-300 border-gray-600',
}
const statusColors = {
  'Open':        'bg-blue-900/40 text-blue-300',
  'In Progress': 'bg-amber-900/40 text-amber-300',
  'Completed':   'bg-green-900/40 text-green-300',
  'On Hold':     'bg-gray-700/40 text-gray-400',
}

export default function WorkOrders({ sim }) {
  const [filter, setFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [selected, setSelected] = useState(null)
  const [notes, setNotes] = useState('')

  const filtered = sim.workOrders.filter(wo => {
    const statusOk = filter === 'all' || wo.status === filter || (filter === 'active' && (wo.status === 'Open' || wo.status === 'In Progress'))
    const typeOk = typeFilter === 'all' || wo.type === typeFilter
    return statusOk && typeOk
  })

  const selectedWO = selected ? sim.workOrders.find(w => w.id === selected) : null

  function accept(wo) {
    sim.updateWO(wo.id, { status: 'In Progress', assignee: SHIFT_TECHNICIAN.name })
    setNotes(wo.notes || '')
  }
  function complete(wo) {
    sim.updateWO(wo.id, { status: 'Completed', notes })
  }
  function hold(wo) {
    sim.updateWO(wo.id, { status: 'On Hold', notes })
  }
  function saveNotes(wo) {
    sim.updateWO(wo.id, { notes })
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: WO list */}
      <div className="w-96 flex-shrink-0 flex flex-col border-r border-[#2a2d3e]">
        {/* Filters */}
        <div className="p-3 border-b border-[#2a2d3e] space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-amber-400 uppercase tracking-widest">Work Orders</h2>
            <span className="text-[10px] text-gray-500">{filtered.length} shown</span>
          </div>
          <div className="flex gap-1 flex-wrap">
            {['all','active','Open','In Progress','Completed','On Hold'].map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`text-[10px] px-2 py-0.5 rounded border transition-colors ${
                  filter === s ? 'border-amber-400 text-amber-400 bg-amber-400/10' : 'border-[#2a2d3e] text-gray-500 hover:text-gray-300'
                }`}
              >
                {s === 'all' ? 'All' : s}
              </button>
            ))}
          </div>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="w-full bg-[#0f1117] border border-[#2a2d3e] text-xs text-gray-300 rounded px-2 py-1"
          >
            <option value="all">All Types</option>
            {WO_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#2a2d3e]">
          {filtered.map(wo => (
            <button
              key={wo.id}
              onClick={() => { setSelected(wo.id); setNotes(wo.notes || '') }}
              className={`w-full text-left px-3 py-2 hover:bg-white/5 transition-colors ${selected === wo.id ? 'bg-amber-400/5 border-r-2 border-amber-400' : ''}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${priorityColors[wo.priority]}`}>
                  {wo.priority === 'Safety Critical' ? 'SC' : wo.priority === 'High' ? 'HI' : 'RT'}
                </span>
                <span className="text-[10px] text-gray-500">{wo.id}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ml-auto ${statusColors[wo.status]}`}>{wo.status}</span>
              </div>
              <div className="text-xs text-gray-300 leading-tight line-clamp-2">{wo.title}</div>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-gray-600">[{wo.tag}]</span>
                <span className="text-[10px] text-gray-600">{wo.unit}</span>
                <span className="text-[10px] text-gray-600">·</span>
                <span className="text-[10px] text-gray-600">{wo.type}</span>
                <span className="text-[10px] text-gray-600 ml-auto">{wo.raised}</span>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="p-6 text-center text-gray-600 text-xs">No work orders match filters</div>
          )}
        </div>
      </div>

      {/* Right: detail panel */}
      <div className="flex-1 overflow-y-auto">
        {selectedWO ? (
          <div className="p-4 space-y-4 max-w-2xl">
            {/* Header */}
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className={`text-xs px-2 py-1 rounded font-bold border ${priorityColors[selectedWO.priority]}`}>
                  {selectedWO.priority}
                </span>
                <span className={`text-xs px-2 py-1 rounded ${statusColors[selectedWO.status]}`}>{selectedWO.status}</span>
                <span className="text-xs text-gray-500">{selectedWO.type}</span>
                <span className="text-xs text-gray-600 ml-auto">{selectedWO.id}</span>
              </div>
              <h3 className="text-sm font-bold text-gray-100">{selectedWO.title}</h3>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-3 gap-3 text-[10px]">
              {[
                ['Tag', selectedWO.tag],
                ['Unit', selectedWO.unit],
                ['Raised', selectedWO.raised],
                ['Assignee', selectedWO.assignee || 'Unassigned'],
                ['Type', selectedWO.type],
                ['Priority', selectedWO.priority],
              ].map(([k,v]) => (
                <div key={k} className="bg-[#1a1d27] border border-[#2a2d3e] rounded px-2 py-1.5">
                  <div className="text-gray-600 uppercase tracking-widest mb-0.5">{k}</div>
                  <div className="text-gray-300 font-semibold">{v}</div>
                </div>
              ))}
            </div>

            {/* Description */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Work Description</div>
              <p className="text-xs text-gray-300 leading-relaxed">{selectedWO.desc}</p>
            </div>

            {/* Safety checklist */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Pre-Job Safety Checklist</div>
              {[
                'Work permit issued and signed',
                'LOTO / energy isolation verified',
                'H2S monitor calibrated and worn',
                'Hot work permit (if applicable)',
                'Communication with control room confirmed',
                'Buddy system (for confined space)',
              ].map((item, i) => (
                <label key={i} className="flex items-center gap-2 py-0.5 cursor-pointer group">
                  <input type="checkbox" className="accent-amber-400" />
                  <span className="text-xs text-gray-400 group-hover:text-gray-200">{item}</span>
                </label>
              ))}
            </div>

            {/* Technician notes */}
            <div className="bg-[#1a1d27] border border-[#2a2d3e] rounded p-3">
              <div className="text-[10px] text-gray-500 uppercase tracking-widest mb-2">Technician Notes</div>
              <textarea
                className="w-full bg-[#0f1117] border border-[#2a2d3e] rounded text-xs text-gray-300 p-2 h-24 resize-none focus:outline-none focus:border-amber-400/50"
                placeholder="Enter work notes, findings, actions taken…"
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {selectedWO.status === 'Open' && (
                <button onClick={() => accept(selectedWO)} className="px-4 py-2 bg-blue-700 hover:bg-blue-600 text-white text-xs rounded font-bold transition-colors">
                  Accept WO
                </button>
              )}
              {selectedWO.status === 'In Progress' && (
                <>
                  <button onClick={() => complete(selectedWO)} className="px-4 py-2 bg-green-700 hover:bg-green-600 text-white text-xs rounded font-bold transition-colors">
                    Complete WO
                  </button>
                  <button onClick={() => hold(selectedWO)} className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white text-xs rounded transition-colors">
                    Place On Hold
                  </button>
                </>
              )}
              {(selectedWO.status === 'In Progress' || selectedWO.status === 'On Hold') && (
                <button onClick={() => saveNotes(selectedWO)} className="px-4 py-2 border border-[#2a2d3e] hover:border-amber-400/50 text-gray-300 text-xs rounded transition-colors">
                  Save Notes
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-600 text-xs">
            Select a work order to view details
          </div>
        )}
      </div>
    </div>
  )
}
