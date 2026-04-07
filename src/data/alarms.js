// ISA-18.2 alarm priorities
export const ALARM_PRIORITIES = {
  HH: { label: 'HH', color: 'red',    flash: true,  order: 0 },
  H:  { label: 'H',  color: 'red',    flash: false, order: 1 },
  L:  { label: 'L',  color: 'yellow', flash: false, order: 2 },
  LL: { label: 'LL', color: 'yellow', flash: true,  order: 3 },
}

let _alarmIdCounter = 1

export function makeAlarm(overrides = {}) {
  return {
    id: _alarmIdCounter++,
    tag: 'PT-0000',
    desc: 'Process Alarm',
    unit: 'CDU',
    priority: 'H',
    value: 0,
    eu: 'psig',
    setpoint: 0,
    acked: false,
    shelved: false,
    ts: new Date().toLocaleTimeString('en-US', { hour12: false }),
    ...overrides,
  }
}

export const initialAlarms = [
  makeAlarm({ tag:'TT-1202', desc:'Crude Furnace Outlet Temp HIGH HIGH', unit:'CDU', priority:'HH', value:730, eu:'°F',   setpoint:720 }),
  makeAlarm({ tag:'FT-2102', desc:'H2 Recycle Flow LOW LOW',             unit:'NHT', priority:'LL', value:0,   eu:'MMSCFD',setpoint:0.5 }),
  makeAlarm({ tag:'PT-1003', desc:'Vacuum Column Pressure HIGH',         unit:'CDU', priority:'H',  value:-19, eu:'psig', setpoint:-20 }),
  makeAlarm({ tag:'LT-3302', desc:'FCC Fractionator Bottoms Level HIGH', unit:'FCC', priority:'H',  value:72,  eu:'%',    setpoint:70  }),
  makeAlarm({ tag:'AT-3601', desc:'Flue Gas O2 LOW',                     unit:'FCC', priority:'L',  value:1.2, eu:'%O2',  setpoint:1.5 }),
]
