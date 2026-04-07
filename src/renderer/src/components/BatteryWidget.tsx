import { useState, useEffect } from 'react'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export default function BatteryWidget(): React.JSX.Element {
  const [battery, setBattery] = useState({
    level: 100,
    charging: false,
    chargingTime: 0,
    dischargingTime: 0
  })

  useEffect(() => {
    const api = (window as any).api
    if (api && api.onBatteryUpdate) {
      const unsubscribe = api.onBatteryUpdate((status) => {
        setBattery(status)
      })
      return unsubscribe
    }
    return undefined
  }, [])

  const formatTime = (seconds: number): string => {
    if (seconds === Infinity || seconds === 0) return ''
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    if (hrs > 0) return `${hrs}H ${mins}M`
    return `${mins}M`
  }

  const timeStr = battery.charging
    ? formatTime(battery.chargingTime)
    : formatTime(battery.dischargingTime)

  return (
    <div className="widget-container">
      <div className="widget-drag-handle">
        <SvgIcon><path d="M5 9h14 M5 15h14" /></SvgIcon>
      </div>
      <div className="widget-content">
        <div className="widget-info">
          <div className="widget-percent">{battery.level}%</div>
          <div className="widget-status">
            {battery.charging ? 'CHARGING' : 'BATTERY'} {timeStr ? `(${timeStr})` : ''}
          </div>
        </div>
        <div className="battery-shell">
          <div className="battery-fill" style={{ width: `${battery.level}%` }} />
          <div className="battery-tip" />
        </div>
      </div>
    </div>
  )
}
