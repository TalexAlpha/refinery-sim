let _nextId = 100

export function nextWOId() {
  return `WO-${String(++_nextId).padStart(5,'0')}`
}

export const WO_TYPES = ['Corrective','Preventive','Calibration','Loop Check','Inspection','Modification']
export const WO_PRIORITIES = ['Safety Critical','High','Routine']
export const WO_STATUSES = ['Open','In Progress','Completed','On Hold']

export const initialWorkOrders = [
  {
    id: 'WO-00001',
    type: 'Corrective',
    priority: 'Safety Critical',
    status: 'Open',
    tag: 'TT-1202',
    unit: 'CDU',
    title: 'TT-1202 Reading High – Furnace Outlet Temp Deviation',
    desc: 'DCS shows TT-1202 reading 730°F vs expected 680°F. Possible thermocouple drift or failed junction. Verify reading vs portable thermocouple. Check for shorts/opens on field wiring.',
    raised: '06:15',
    assignee: null,
    notes: '',
  },
  {
    id: 'WO-00002',
    type: 'Corrective',
    priority: 'High',
    status: 'Open',
    tag: 'FT-2102',
    unit: 'NHT',
    title: 'FT-2102 H2 Recycle Flow Transmitter – No Signal',
    desc: 'FT-2102 reading 0 MMSCFD. Last known good reading was 2.1 MMSCFD. Compressor confirmed running. Check field wiring, loop power, HART communication. Possible failed transmitter.',
    raised: '05:50',
    assignee: null,
    notes: '',
  },
  {
    id: 'WO-00003',
    type: 'Calibration',
    priority: 'High',
    status: 'Open',
    tag: 'CV-1401',
    unit: 'CDU',
    title: 'CV-1401 Crude Feed CV – Annual Calibration Due',
    desc: 'CV-1401 valve positioner calibration overdue. Coordinate with operations for bypass. Perform full stroke test, zero/span check on DVC6200 positioner. Document as-found/as-left.',
    raised: '05:00',
    assignee: null,
    notes: '',
  },
  {
    id: 'WO-00004',
    type: 'Preventive',
    priority: 'Routine',
    status: 'Open',
    tag: 'PSV-3501',
    unit: 'FCC',
    title: 'PSV-3501 FCC Reactor PSV – Annual Inspection Due',
    desc: 'Annual PSV inspection due. Coordinate with operations for unit depressure. Pull and bench test at certified shop. Issue PSV test report per API 576.',
    raised: '05:00',
    assignee: null,
    notes: '',
  },
  {
    id: 'WO-00005',
    type: 'Loop Check',
    priority: 'Routine',
    status: 'Open',
    tag: 'LT-8001',
    unit: 'TK',
    title: 'LT-8001 Tank 101 Level – Verification Loop Check',
    desc: 'Operations reports possible discrepancy between LT-8001 and manual gauge tape. Perform loop check: verify 4-20mA signal, check DCS indication vs field, inspect bridle connections.',
    raised: '07:00',
    assignee: null,
    notes: '',
  },
  {
    id: 'WO-00006',
    type: 'Inspection',
    priority: 'Routine',
    status: 'Open',
    tag: 'AT-1601',
    unit: 'CDU',
    title: 'AT-1601 Naphtha Analyzer – Sample System Inspection',
    desc: 'Monthly analyzer sample conditioning system inspection. Check filters, sample pumps, drain pots, bypass valves. Verify analyzer calibration gas pressures.',
    raised: '05:00',
    assignee: null,
    notes: '',
  },
  {
    id: 'WO-00007',
    type: 'Corrective',
    priority: 'High',
    status: 'Open',
    tag: 'PT-1003',
    unit: 'CDU',
    title: 'PT-1003 Vacuum Column Pressure – Hunting Reading',
    desc: 'PT-1003 reading oscillating ±4 psig. Possible plugged impulse line or dampening screw issue. Isolate and blow down impulse line. Check for process pluggage.',
    raised: '08:30',
    assignee: null,
    notes: '',
  },
]

// Randomly generated WOs that arrive during a shift
export const randomWOTemplates = [
  {
    type: 'Corrective', priority: 'High',
    title: 'Control Valve Positioner – Hunting Output',
    desc: 'DCS trend shows control valve output oscillating. Check positioner tuning, air supply, and feedback linkage.',
  },
  {
    type: 'Corrective', priority: 'Routine',
    title: 'Transmitter Showing Process Error Flag',
    desc: 'HART diagnostic shows sensor error flag. Verify process connection, loop integrity, and transmitter configuration.',
  },
  {
    type: 'Preventive', priority: 'Routine',
    title: 'Level Transmitter – Drain and Vent Manifold Check',
    desc: 'Scheduled PM for manifold valve operation, impulse line integrity, and zero suppression verification.',
  },
  {
    type: 'Inspection', priority: 'Routine',
    title: 'Junction Box Inspection – Check Terminals and Seals',
    desc: 'Routine junction box inspection. Check terminal tightness, cable entries, moisture ingress, and ground bonds.',
  },
  {
    type: 'Calibration', priority: 'Routine',
    title: 'Pressure Transmitter – Scheduled Calibration',
    desc: 'Perform 5-point calibration per ISA calibration procedure. Document as-found, adjust, document as-left.',
  },
]
