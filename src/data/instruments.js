// ISA-5.1 tagged instrument database
// Types: PT=Pressure, FT=Flow, TT=Temperature, LT=Level, AT=Analyzer,
//        CV=Control Valve, PSV=Pressure Safety Valve, TIC=Temp Indicator Controller, etc.

export const INSTRUMENT_TYPES = ['PT','FT','TT','LT','AT','CV','FIC','TIC','LIC','PIC','PSV','XV']

const today = new Date()
const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate()-n); return d.toISOString().split('T')[0] }
const daysAhead = (n) => { const d = new Date(today); d.setDate(d.getDate()+n); return d.toISOString().split('T')[0] }

export const instruments = [
  // --- CDU ---
  { tag:'PT-1001', desc:'Crude Charge Pump Discharge Pressure',     unit:'CDU', type:'PT',  range:[0,600],   eu:'psig', pvMin:380, pvMax:420, status:'Normal',   lastCal:daysAgo(45),  nextCal:daysAhead(50),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'PT-1002', desc:'Atmospheric Column Overhead Pressure',      unit:'CDU', type:'PT',  range:[0,50],    eu:'psig', pvMin:12,  pvMax:18,  status:'Normal',   lastCal:daysAgo(30),  nextCal:daysAhead(60),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'PT-1003', desc:'Vacuum Column Top Pressure',                unit:'CDU', type:'PT',  range:[-30,0],   eu:'psig', pvMin:-26, pvMax:-22, status:'Normal',   lastCal:daysAgo(60),  nextCal:daysAhead(30),  mfr:'Yokogawa', model:'EJA110', protocol:'HART' },
  { tag:'FT-1101', desc:'Crude Feed Flow',                           unit:'CDU', type:'FT',  range:[0,50000], eu:'BPD',  pvMin:32000,pvMax:38000,status:'Normal',  lastCal:daysAgo(20),  nextCal:daysAhead(70),  mfr:'Micro Motion', model:'F200', protocol:'HART' },
  { tag:'FIC-1102',desc:'Crude Preheat Bypass Flow Controller',      unit:'CDU', type:'FIC', range:[0,5000],  eu:'BPD',  pvMin:1200,pvMax:1800,status:'Normal',   lastCal:daysAgo(35),  nextCal:daysAhead(55),  mfr:'Emerson', model:'DVC6200', protocol:'HART' },
  { tag:'TT-1201', desc:'Crude Furnace Inlet Temperature',           unit:'CDU', type:'TT',  range:[0,800],   eu:'°F',   pvMin:580, pvMax:640, status:'Normal',   lastCal:daysAgo(15),  nextCal:daysAhead(75),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'TT-1202', desc:'Crude Furnace Outlet Temperature',          unit:'CDU', type:'TT',  range:[0,800],   eu:'°F',   pvMin:650, pvMax:700, status:'Alarm',    lastCal:daysAgo(90),  nextCal:daysAhead(-5),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'TIC-1203',desc:'Atmospheric Column Top Temp Controller',    unit:'CDU', type:'TIC', range:[0,400],   eu:'°F',   pvMin:220, pvMax:260, status:'Normal',   lastCal:daysAgo(40),  nextCal:daysAhead(50),  mfr:'Emerson', model:'DVC6200', protocol:'HART' },
  { tag:'LT-1301', desc:'Atmospheric Column Bottom Level',           unit:'CDU', type:'LT',  range:[0,100],   eu:'%',    pvMin:45,  pvMax:55,  status:'Normal',   lastCal:daysAgo(25),  nextCal:daysAhead(65),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'LT-1302', desc:'Naphtha Rundown Drum Level',                unit:'CDU', type:'LT',  range:[0,100],   eu:'%',    pvMin:50,  pvMax:70,  status:'Normal',   lastCal:daysAgo(50),  nextCal:daysAhead(40),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'CV-1401', desc:'Crude Feed Control Valve',                  unit:'CDU', type:'CV',  range:[0,100],   eu:'%',    pvMin:55,  pvMax:65,  status:'Normal',   lastCal:daysAgo(80),  nextCal:daysAhead(10),  mfr:'Fisher', model:'667', protocol:'HART' },
  { tag:'CV-1402', desc:'Overhead Pressure Control Valve',           unit:'CDU', type:'CV',  range:[0,100],   eu:'%',    pvMin:30,  pvMax:50,  status:'Normal',   lastCal:daysAgo(55),  nextCal:daysAhead(35),  mfr:'Fisher', model:'667', protocol:'HART' },
  { tag:'PSV-1501',desc:'Crude Column Overhead PSV',                 unit:'CDU', type:'PSV', range:[0,1],     eu:'open', pvMin:0,   pvMax:0,   status:'Normal',   lastCal:daysAgo(180), nextCal:daysAhead(185), mfr:'Crosby', model:'JQ', protocol:'N/A' },
  { tag:'AT-1601', desc:'Overhead Naphtha ASTM D86 Analyzer',        unit:'CDU', type:'AT',  range:[100,400], eu:'°F',   pvMin:195, pvMax:215, status:'Normal',   lastCal:daysAgo(10),  nextCal:daysAhead(80),  mfr:'ABB', model:'PGC2000', protocol:'Modbus' },

  // --- NHT ---
  { tag:'PT-2001', desc:'NHT Reactor Inlet Pressure',                unit:'NHT', type:'PT',  range:[0,600],   eu:'psig', pvMin:350, pvMax:400, status:'Normal',   lastCal:daysAgo(22),  nextCal:daysAhead(68),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'PT-2002', desc:'NHT Reactor Differential Pressure',         unit:'NHT', type:'PT',  range:[0,30],    eu:'psid', pvMin:8,   pvMax:14,  status:'Normal',   lastCal:daysAgo(33),  nextCal:daysAhead(57),  mfr:'Rosemount', model:'3051CD', protocol:'HART' },
  { tag:'FT-2101', desc:'NHT Feed Flow',                             unit:'NHT', type:'FT',  range:[0,15000], eu:'BPD',  pvMin:9000,pvMax:11000,status:'Normal',  lastCal:daysAgo(18),  nextCal:daysAhead(72),  mfr:'Micro Motion', model:'CMFS', protocol:'HART' },
  { tag:'FT-2102', desc:'H2 Recycle Compressor Suction Flow',        unit:'NHT', type:'FT',  range:[0,5],     eu:'MMSCFD',pvMin:1.8,pvMax:2.5,status:'Fault',    lastCal:daysAgo(100), nextCal:daysAhead(-10), mfr:'Yokogawa', model:'AXF', protocol:'HART' },
  { tag:'TT-2201', desc:'NHT Reactor Inlet Temperature',             unit:'NHT', type:'TT',  range:[0,800],   eu:'°F',   pvMin:590, pvMax:630, status:'Normal',   lastCal:daysAgo(28),  nextCal:daysAhead(62),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'TT-2202', desc:'NHT Reactor Bed 1 Temperature',             unit:'NHT', type:'TT',  range:[0,800],   eu:'°F',   pvMin:610, pvMax:660, status:'Normal',   lastCal:daysAgo(28),  nextCal:daysAhead(62),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'TT-2203', desc:'NHT Reactor Bed 2 Temperature',             unit:'NHT', type:'TT',  range:[0,800],   eu:'°F',   pvMin:620, pvMax:670, status:'Normal',   lastCal:daysAgo(28),  nextCal:daysAhead(62),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'LT-2301', desc:'NHT Product Separator Level',               unit:'NHT', type:'LT',  range:[0,100],   eu:'%',    pvMin:40,  pvMax:60,  status:'Normal',   lastCal:daysAgo(44),  nextCal:daysAhead(46),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'CV-2401', desc:'NHT Feed Control Valve',                    unit:'NHT', type:'CV',  range:[0,100],   eu:'%',    pvMin:45,  pvMax:65,  status:'Normal',   lastCal:daysAgo(66),  nextCal:daysAhead(24),  mfr:'Fisher', model:'667', protocol:'HART' },
  { tag:'AT-2601', desc:'NHT Product Sulfur Analyzer',               unit:'NHT', type:'AT',  range:[0,100],   eu:'ppm',  pvMin:0.5, pvMax:2.0, status:'Normal',   lastCal:daysAgo(7),   nextCal:daysAhead(83),  mfr:'ABB', model:'AO2000', protocol:'Modbus' },

  // --- FCC ---
  { tag:'PT-3001', desc:'FCC Reactor Riser Pressure',                unit:'FCC', type:'PT',  range:[0,50],    eu:'psig', pvMin:28,  pvMax:35,  status:'Normal',   lastCal:daysAgo(19),  nextCal:daysAhead(71),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'PT-3002', desc:'FCC Regenerator Pressure',                  unit:'FCC', type:'PT',  range:[0,50],    eu:'psig', pvMin:28,  pvMax:34,  status:'Normal',   lastCal:daysAgo(19),  nextCal:daysAhead(71),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'FT-3101', desc:'FCC Fresh Feed Flow',                       unit:'FCC', type:'FT',  range:[0,30000], eu:'BPD',  pvMin:18000,pvMax:22000,status:'Normal', lastCal:daysAgo(40),  nextCal:daysAhead(50),  mfr:'Micro Motion', model:'F300', protocol:'HART' },
  { tag:'FT-3102', desc:'FCC Air Blower Discharge Flow',             unit:'FCC', type:'FT',  range:[0,200],   eu:'KSCFM',pvMin:120, pvMax:160, status:'Normal',   lastCal:daysAgo(55),  nextCal:daysAhead(35),  mfr:'Yokogawa', model:'DY', protocol:'HART' },
  { tag:'TT-3201', desc:'FCC Reactor Riser Outlet Temperature',      unit:'FCC', type:'TT',  range:[0,1200],  eu:'°F',   pvMin:960, pvMax:1000,status:'Normal',   lastCal:daysAgo(14),  nextCal:daysAhead(76),  mfr:'Rosemount', model:'644H', protocol:'HART' },
  { tag:'TT-3202', desc:'FCC Regenerator Dense Phase Temperature',   unit:'FCC', type:'TT',  range:[0,1400],  eu:'°F',   pvMin:1300,pvMax:1360,status:'Normal',   lastCal:daysAgo(14),  nextCal:daysAhead(76),  mfr:'Rosemount', model:'644H', protocol:'HART' },
  { tag:'LT-3301', desc:'FCC Reactor Catalyst Inventory Level',      unit:'FCC', type:'LT',  range:[0,100],   eu:'%',    pvMin:40,  pvMax:60,  status:'Normal',   lastCal:daysAgo(30),  nextCal:daysAhead(60),  mfr:'Berthold', model:'LB475', protocol:'HART' },
  { tag:'LT-3302', desc:'FCC Main Fractionator Bottoms Level',       unit:'FCC', type:'LT',  range:[0,100],   eu:'%',    pvMin:45,  pvMax:55,  status:'Normal',   lastCal:daysAgo(30),  nextCal:daysAhead(60),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'CV-3401', desc:'FCC Feed Preheat Control Valve',            unit:'FCC', type:'CV',  range:[0,100],   eu:'%',    pvMin:50,  pvMax:70,  status:'Normal',   lastCal:daysAgo(72),  nextCal:daysAhead(18),  mfr:'Fisher', model:'667', protocol:'HART' },
  { tag:'AT-3601', desc:'FCC Flue Gas O2 Analyzer',                  unit:'FCC', type:'AT',  range:[0,5],     eu:'%O2',  pvMin:1.5, pvMax:3.0, status:'Normal',   lastCal:daysAgo(5),   nextCal:daysAhead(85),  mfr:'ABB', model:'Magnos', protocol:'Modbus' },
  { tag:'PSV-3501',desc:'FCC Reactor Overhead PSV',                  unit:'FCC', type:'PSV', range:[0,1],     eu:'open', pvMin:0,   pvMax:0,   status:'Normal',   lastCal:daysAgo(365), nextCal:daysAhead(0),   mfr:'Crosby', model:'JQ', protocol:'N/A' },

  // --- HDS ---
  { tag:'PT-4001', desc:'HDS Reactor Inlet Pressure',                unit:'HDS', type:'PT',  range:[0,1500],  eu:'psig', pvMin:900, pvMax:1000,status:'Normal',   lastCal:daysAgo(33),  nextCal:daysAhead(57),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'FT-4101', desc:'HDS Diesel Feed Flow',                      unit:'HDS', type:'FT',  range:[0,20000], eu:'BPD',  pvMin:12000,pvMax:16000,status:'Normal', lastCal:daysAgo(20),  nextCal:daysAhead(70),  mfr:'Micro Motion', model:'CMFS', protocol:'HART' },
  { tag:'TT-4201', desc:'HDS Reactor Inlet Temperature',             unit:'HDS', type:'TT',  range:[0,800],   eu:'°F',   pvMin:650, pvMax:700, status:'Normal',   lastCal:daysAgo(28),  nextCal:daysAhead(62),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'LT-4301', desc:'HDS HP Separator Level',                    unit:'HDS', type:'LT',  range:[0,100],   eu:'%',    pvMin:40,  pvMax:60,  status:'Normal',   lastCal:daysAgo(45),  nextCal:daysAhead(45),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'AT-4601', desc:'HDS Product Sulfur Analyzer',               unit:'HDS', type:'AT',  range:[0,50],    eu:'ppm',  pvMin:8,   pvMax:15,  status:'Normal',   lastCal:daysAgo(8),   nextCal:daysAhead(82),  mfr:'ABB', model:'AO2000', protocol:'Modbus' },

  // --- AMN ---
  { tag:'FT-5101', desc:'Amine Absorber Rich Amine Flow',            unit:'AMN', type:'FT',  range:[0,500],   eu:'GPM',  pvMin:280, pvMax:340, status:'Normal',   lastCal:daysAgo(60),  nextCal:daysAhead(30),  mfr:'Yokogawa', model:'AXF', protocol:'HART' },
  { tag:'TT-5201', desc:'Amine Regenerator Reboiler Temperature',    unit:'AMN', type:'TT',  range:[0,300],   eu:'°F',   pvMin:230, pvMax:260, status:'Normal',   lastCal:daysAgo(30),  nextCal:daysAhead(60),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'LT-5301', desc:'Amine Surge Tank Level',                    unit:'AMN', type:'LT',  range:[0,100],   eu:'%',    pvMin:55,  pvMax:75,  status:'Normal',   lastCal:daysAgo(15),  nextCal:daysAhead(75),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'AT-5601', desc:'Treated Gas H2S Analyzer',                  unit:'AMN', type:'AT',  range:[0,100],   eu:'ppm',  pvMin:1,   pvMax:4,   status:'Normal',   lastCal:daysAgo(3),   nextCal:daysAhead(87),  mfr:'Ametek', model:'951C', protocol:'Modbus' },

  // --- SRU ---
  { tag:'FT-6101', desc:'SRU Acid Gas Feed Flow',                    unit:'SRU', type:'FT',  range:[0,5],     eu:'MMSCFD',pvMin:1.5,pvMax:2.5,status:'Normal',   lastCal:daysAgo(50),  nextCal:daysAhead(40),  mfr:'Yokogawa', model:'DY', protocol:'HART' },
  { tag:'TT-6201', desc:'Claus Converter #1 Outlet Temperature',     unit:'SRU', type:'TT',  range:[0,700],   eu:'°F',   pvMin:580, pvMax:640, status:'Normal',   lastCal:daysAgo(22),  nextCal:daysAhead(68),  mfr:'Rosemount', model:'644H', protocol:'HART' },
  { tag:'AT-6601', desc:'Tail Gas SO2 Analyzer',                     unit:'SRU', type:'AT',  range:[0,500],   eu:'ppm',  pvMin:50,  pvMax:150, status:'Normal',   lastCal:daysAgo(4),   nextCal:daysAhead(86),  mfr:'ABB', model:'Uras', protocol:'Modbus' },

  // --- UTL ---
  { tag:'PT-7001', desc:'HP Steam Header Pressure',                  unit:'UTL', type:'PT',  range:[0,700],   eu:'psig', pvMin:580, pvMax:620, status:'Normal',   lastCal:daysAgo(11),  nextCal:daysAhead(79),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'PT-7002', desc:'Instrument Air Header Pressure',            unit:'UTL', type:'PT',  range:[0,150],   eu:'psig', pvMin:100, pvMax:115, status:'Normal',   lastCal:daysAgo(11),  nextCal:daysAhead(79),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'FT-7101', desc:'BFW to Boiler #1 Flow',                     unit:'UTL', type:'FT',  range:[0,500],   eu:'GPM',  pvMin:300, pvMax:380, status:'Normal',   lastCal:daysAgo(35),  nextCal:daysAhead(55),  mfr:'Micro Motion', model:'CMFS', protocol:'HART' },
  { tag:'TT-7201', desc:'Boiler #1 Steam Drum Temperature',          unit:'UTL', type:'TT',  range:[0,800],   eu:'°F',   pvMin:480, pvMax:510, status:'Normal',   lastCal:daysAgo(21),  nextCal:daysAhead(69),  mfr:'Rosemount', model:'644', protocol:'HART' },
  { tag:'LT-7301', desc:'Boiler #1 Steam Drum Level',                unit:'UTL', type:'LT',  range:[-12,12],  eu:'in',   pvMin:-2,  pvMax:2,   status:'Normal',   lastCal:daysAgo(30),  nextCal:daysAhead(60),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'LT-7302', desc:'Condensate Receiver Level',                 unit:'UTL', type:'LT',  range:[0,100],   eu:'%',    pvMin:40,  pvMax:65,  status:'Normal',   lastCal:daysAgo(40),  nextCal:daysAhead(50),  mfr:'Rosemount', model:'5301', protocol:'HART' },
  { tag:'CV-7401', desc:'HP Steam Pressure Reducing Valve',          unit:'UTL', type:'CV',  range:[0,100],   eu:'%',    pvMin:35,  pvMax:55,  status:'Normal',   lastCal:daysAgo(77),  nextCal:daysAhead(13),  mfr:'Fisher', model:'ED', protocol:'HART' },

  // --- TK ---
  { tag:'LT-8001', desc:'Crude Storage Tank 101 Level',              unit:'TK',  type:'LT',  range:[0,100],   eu:'%',    pvMin:55,  pvMax:75,  status:'Normal',   lastCal:daysAgo(90),  nextCal:daysAhead(0),   mfr:'Endress+Hauser', model:'FMR51', protocol:'HART' },
  { tag:'LT-8002', desc:'Crude Storage Tank 102 Level',              unit:'TK',  type:'LT',  range:[0,100],   eu:'%',    pvMin:30,  pvMax:50,  status:'Normal',   lastCal:daysAgo(90),  nextCal:daysAhead(0),   mfr:'Endress+Hauser', model:'FMR51', protocol:'HART' },
  { tag:'LT-8003', desc:'Gasoline Blending Tank Level',              unit:'TK',  type:'LT',  range:[0,100],   eu:'%',    pvMin:60,  pvMax:80,  status:'Normal',   lastCal:daysAgo(60),  nextCal:daysAhead(30),  mfr:'Endress+Hauser', model:'FMR51', protocol:'HART' },
  { tag:'PT-8101', desc:'Gasoline Product Transfer Pump Pressure',   unit:'TK',  type:'PT',  range:[0,150],   eu:'psig', pvMin:80,  pvMax:120, status:'Normal',   lastCal:daysAgo(25),  nextCal:daysAhead(65),  mfr:'Rosemount', model:'3051C', protocol:'HART' },
  { tag:'FT-8201', desc:'Crude Unloading Flow',                      unit:'TK',  type:'FT',  range:[0,20000], eu:'BPD',  pvMin:0,   pvMax:0,   status:'Normal',   lastCal:daysAgo(30),  nextCal:daysAhead(60),  mfr:'Micro Motion', model:'F200', protocol:'HART' },
]

export function getInstrumentsByUnit(unitId) {
  return instruments.filter(i => i.unit === unitId)
}

export function getOverdueCalibrations() {
  const today = new Date().toISOString().split('T')[0]
  return instruments.filter(i => i.nextCal <= today)
}

export function getDueCalibrations(days = 14) {
  const today = new Date()
  const future = new Date(); future.setDate(today.getDate() + days)
  const todayStr = today.toISOString().split('T')[0]
  const futureStr = future.toISOString().split('T')[0]
  return instruments.filter(i => i.nextCal > todayStr && i.nextCal <= futureStr)
}
