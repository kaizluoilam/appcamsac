import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'

interface SoundConfig {
  file: string
  volume: number
  preset: string
  startTime?: number
  endTime?: number
}

interface NotificationSettings {
  plug_in: boolean
  unplug: boolean
  low_battery: boolean
  full_battery: boolean
}

interface BatteryStatus {
  level: number
  charging: boolean
  chargingTime: number
  dischargingTime: number
}

interface PowerEvent {
  type: string
  timestamp: string
  batteryLevel?: number
}

export interface AppSettings {
  sounds: Record<string, SoundConfig>
  masterVolume: number
  masterMuted: boolean
  equalizer: { bass: number; mid: number; treble: number }
  lowBatteryAlert: boolean
  lowBatteryThreshold: number
  fullBatteryAlert: boolean
  repeatLowBatteryAlert: boolean
  repeatInterval: number
  silentHoursEnabled: boolean
  silentStart: string
  silentEnd: string
  dndEnabled: boolean
  notifications: NotificationSettings
  widgetEnabled: boolean
  autoLaunch: boolean
}

interface AppContextValue {
  settings: AppSettings
  updateSetting: (key: string, value: unknown) => void
  battery: BatteryStatus
  lastPowerEvent: PowerEvent | null
  isLoading: boolean
}

const defaultSettings: AppSettings = {
  sounds: {
    plug_in: { file: 'chime.wav', volume: 80, preset: 'chime' },
    unplug: { file: 'scifi.wav', volume: 80, preset: 'scifi' },
    low_battery: { file: 'gentle.wav', volume: 90, preset: 'gentle' },
    full_battery: { file: 'coin.wav', volume: 80, preset: 'coin' }
  },
  masterVolume: 80,
  masterMuted: false,
  equalizer: { bass: 50, mid: 50, treble: 50 },
  lowBatteryAlert: true,
  lowBatteryThreshold: 20,
  fullBatteryAlert: true,
  repeatLowBatteryAlert: false,
  repeatInterval: 5,
  silentHoursEnabled: false,
  silentStart: '23:00',
  silentEnd: '07:00',
  dndEnabled: false,
  notifications: {
    plug_in: true,
    unplug: true,
    low_battery: true,
    full_battery: true
  },
  widgetEnabled: false,
  autoLaunch: false
}

const AppContext = createContext<AppContextValue>({
  settings: defaultSettings,
  updateSetting: () => {},
  battery: { level: 100, charging: false, chargingTime: Infinity, dischargingTime: Infinity },
  lastPowerEvent: null,
  isLoading: true
})

export function AppProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings)
  const [battery, setBattery] = useState<BatteryStatus>({
    level: 100,
    charging: false,
    chargingTime: Infinity,
    dischargingTime: Infinity
  })
  const [lastPowerEvent, setLastPowerEvent] = useState<PowerEvent | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const audioEngineRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    // Load settings from main process
    window.api.getSettings().then((s) => {
      setSettings({ ...defaultSettings, ...(s as Partial<AppSettings>) })
      setIsLoading(false)
    })

    // Listen for battery updates
    const unsubBattery = window.api.onBatteryUpdate((status) => {
      setBattery(status)
      window.api.updateBatteryStatus(status.level, status.charging)
    })

    // Listen for power events
    const unsubPower = window.api.onPowerEvent((event) => {
      setLastPowerEvent(event)
      // Notify main process to show notification
      window.api.notifyPowerEventHandled(event)
    })

    // Listen for settings changes from main
    const unsubSettings = window.api.onSettingsChanged((changes) => {
      setSettings((prev) => ({ ...prev, ...changes }))
    })

    return () => {
      unsubBattery()
      unsubPower()
      unsubSettings()
      if (audioEngineRef.current) {
        audioEngineRef.current.close()
      }
    }
  }, [])

  const updateSetting = useCallback((key: string, value: unknown) => {
    setSettings((prev) => {
      const newSettings = { ...prev }
      // Handle nested keys like "sounds.plug_in"
      const keys = key.split('.')
      if (keys.length === 1) {
        ;(newSettings as Record<string, unknown>)[key] = value
      } else {
        let obj: Record<string, unknown> = newSettings as unknown as Record<string, unknown>
        for (let i = 0; i < keys.length - 1; i++) {
          obj[keys[i]] = { ...(obj[keys[i]] as Record<string, unknown>) }
          obj = obj[keys[i]] as Record<string, unknown>
        }
        obj[keys[keys.length - 1]] = value
      }
      window.api.setSetting(key, value)
      return newSettings
    })
  }, [])

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSetting,
        battery,
        lastPowerEvent,
        isLoading
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppContextValue {
  return useContext(AppContext)
}
