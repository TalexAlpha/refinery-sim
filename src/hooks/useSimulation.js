import { useState, useEffect, useCallback, useRef } from 'react'
import { instruments } from '../data/instruments'
import { initialAlarms, makeAlarm } from '../data/alarms'
import { initialWorkOrders, nextWOId, randomWOTemplates } from '../data/workOrders'

function randomBetween(min, max) {
  return min + Math.random() * (max - min)
}

function buildInitialPVs() {
  const pvs = {}
  for (const inst of instruments) {
    pvs[inst.tag] = parseFloat(randomBetween(inst.pvMin, inst.pvMax).toFixed(2))
  }
  return pvs
}

export function useSimulation() {
  const [pvs, setPVs] = useState(buildInitialPVs)
  const [alarms, setAlarms] = useState(initialAlarms)
  const [workOrders, setWorkOrders] = useState(initialWorkOrders)
  const tickRef = useRef(0)

  // Tick every 8 seconds – drift PVs and occasionally fire alarms / new WOs
  useEffect(() => {
    const interval = setInterval(() => {
      tickRef.current += 1
      const tick = tickRef.current

      // Drift PVs
      setPVs(prev => {
        const next = { ...prev }
        for (const inst of instruments) {
          const range = inst.pvMax - inst.pvMin
          const drift = (Math.random() - 0.5) * range * 0.03
          const clamped = Math.min(inst.pvMax * 1.05, Math.max(inst.pvMin * 0.95, prev[inst.tag] + drift))
          next[inst.tag] = parseFloat(clamped.toFixed(2))
        }
        return next
      })

      // Randomly trigger an alarm every ~6 ticks (~48 sec)
      if (tick % 6 === 0 && Math.random() > 0.5) {
        const inst = instruments[Math.floor(Math.random() * instruments.length)]
        const priorities = ['H', 'L', 'HH', 'LL']
        const priority = priorities[Math.floor(Math.random() * priorities.length)]
        setAlarms(prev => {
          // Don't duplicate same tag
          if (prev.some(a => a.tag === inst.tag && !a.shelved)) return prev
          return [makeAlarm({
            tag: inst.tag,
            desc: `${inst.desc} ${priority.includes('H') ? 'HIGH' : 'LOW'}${priority.length === 2 ? ' HIGH' : ''}`,
            unit: inst.unit,
            priority,
            value: pvs[inst.tag] ?? inst.pvMax,
            eu: inst.eu,
            setpoint: priority.includes('H') ? inst.pvMax * 0.95 : inst.pvMin * 1.05,
          }), ...prev]
        })
      }

      // Randomly clear a non-critical alarm every ~10 ticks
      if (tick % 10 === 0) {
        setAlarms(prev => {
          const clearable = prev.filter(a => a.acked && (a.priority === 'L' || a.priority === 'LL'))
          if (clearable.length === 0) return prev
          const toClear = clearable[0]
          return prev.filter(a => a.id !== toClear.id)
        })
      }

      // Generate a random WO every ~38 ticks (~5 min)
      if (tick % 38 === 0) {
        const template = randomWOTemplates[Math.floor(Math.random() * randomWOTemplates.length)]
        const inst = instruments[Math.floor(Math.random() * instruments.length)]
        setWorkOrders(prev => [
          {
            id: nextWOId(),
            type: template.type,
            priority: template.priority,
            status: 'Open',
            tag: inst.tag,
            unit: inst.unit,
            title: template.title,
            desc: template.desc,
            raised: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
            assignee: null,
            notes: '',
          },
          ...prev,
        ])
      }
    }, 8000)

    return () => clearInterval(interval)
  }, [])

  const ackAlarm = useCallback((id) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, acked: true } : a))
  }, [])

  const shelveAlarm = useCallback((id) => {
    setAlarms(prev => prev.map(a => a.id === id ? { ...a, shelved: true, acked: true } : a))
  }, [])

  const clearAlarm = useCallback((id) => {
    setAlarms(prev => prev.filter(a => a.id !== id))
  }, [])

  const updateWO = useCallback((id, changes) => {
    setWorkOrders(prev => prev.map(wo => wo.id === id ? { ...wo, ...changes } : wo))
  }, [])

  return {
    pvs,
    alarms,
    workOrders,
    ackAlarm,
    shelveAlarm,
    clearAlarm,
    updateWO,
  }
}
