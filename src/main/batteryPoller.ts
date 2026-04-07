import { BrowserWindow } from 'electron'
import { insertEvent } from '../db/queries'

export interface BatteryStatus {
  level: number
  charging: boolean
  chargingTime: number
  dischargingTime: number
}

let pollingInterval: ReturnType<typeof setInterval> | null = null
let lastLowBatteryAlert: number = 0
let lastFullBatteryFired = false
let lowBatteryAlertInterval: ReturnType<typeof setInterval> | null = null

export function startBatteryPolling(
  mainWindow: BrowserWindow | null,
  widgetWindow: BrowserWindow | null,
  getSettings: () => Record<string, unknown>
): void {
  if (pollingInterval) clearInterval(pollingInterval)

  const poll = (): void => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents
        .executeJavaScript(
          `navigator.getBattery().then(b => ({
          level: Math.round(b.level * 100),
          charging: b.charging,
          chargingTime: b.chargingTime,
          dischargingTime: b.dischargingTime
        }))`
        )
        .then((battery: BatteryStatus) => {
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('battery-update', battery)
          }
          if (widgetWindow && !widgetWindow.isDestroyed()) {
            widgetWindow.webContents.send('battery-update', battery)
          }

          const settings = getSettings()
          const lowThreshold = (settings.lowBatteryThreshold as number) || 20
          const fullAlertEnabled = settings.fullBatteryAlert !== false
          const lowAlertEnabled = settings.lowBatteryAlert !== false
          const repeatEnabled = settings.repeatLowBatteryAlert as boolean
          const repeatMinutes = (settings.repeatInterval as number) || 5

          // Low battery check
          if (lowAlertEnabled && !battery.charging && battery.level <= lowThreshold) {
            const now = Date.now()
            const shouldAlert =
              lastLowBatteryAlert === 0 ||
              (repeatEnabled && now - lastLowBatteryAlert >= repeatMinutes * 60 * 1000)

            if (shouldAlert) {
              lastLowBatteryAlert = now
              if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.webContents.send('power-event', {
                  type: 'low_battery',
                  timestamp: new Date().toISOString(),
                  batteryLevel: battery.level
                })
              }
              insertEvent('low_battery', battery.level, null)
            }
          } else {
            lastLowBatteryAlert = 0
          }

          // Full battery check — only fire ONCE when battery reaches 100%
          if (fullAlertEnabled && battery.charging && battery.level >= 100) {
            if (!lastFullBatteryFired) {
              lastFullBatteryFired = true
              if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.webContents.send('power-event', {
                  type: 'full_battery',
                  timestamp: new Date().toISOString(),
                  batteryLevel: battery.level
                })
              }
              insertEvent('full_battery', battery.level, null)
            }
          } else {
            lastFullBatteryFired = false
          }
        })
        .catch(() => {
          // Battery API not available - send mock data
          const mockBattery: BatteryStatus = {
            level: 75,
            charging: true,
            chargingTime: Infinity,
            dischargingTime: Infinity
          }
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.webContents.send('battery-update', mockBattery)
          }
          if (widgetWindow && !widgetWindow.isDestroyed()) {
            widgetWindow.webContents.send('battery-update', mockBattery)
          }
        })
    }
  }

  poll()
  pollingInterval = setInterval(poll, 60000)
}

export function stopBatteryPolling(): void {
  if (pollingInterval) {
    clearInterval(pollingInterval)
    pollingInterval = null
  }
  if (lowBatteryAlertInterval) {
    clearInterval(lowBatteryAlertInterval)
    lowBatteryAlertInterval = null
  }
}
