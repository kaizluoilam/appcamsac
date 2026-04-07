import { ElectronAPI } from '@electron-toolkit/preload'

interface PowerEvent {
  type: string
  timestamp: string
  batteryLevel?: number
}

interface BatteryStatus {
  level: number
  charging: boolean
  chargingTime: number
  dischargingTime: number
}

interface PresetSound {
  id: string
  name: string
  file: string
}

interface Api {
  getSettings: () => Promise<Record<string, unknown>>
  getSetting: (key: string) => Promise<unknown>
  setSetting: (key: string, value: unknown) => Promise<boolean>
  setSettings: (settings: Record<string, unknown>) => Promise<boolean>
  resetSettings: () => Promise<Record<string, unknown>>

  getHistory: (dateFrom?: string, dateTo?: string) => Promise<unknown[]>
  getChartData: (days?: number) => Promise<unknown[]>
  getBatteryHealth: () => Promise<{ consecutiveFullCharges: number; healthWarning: string | null }>

  selectSoundFile: () => Promise<string | null>
  getSoundPath: (filename: string) => Promise<string | null>
  readSoundFileDataUri: (filePath: string) => Promise<string | null>
  getPresetSounds: () => Promise<PresetSound[]>

  onPowerEvent: (callback: (event: PowerEvent) => void) => () => void
  onBatteryUpdate: (callback: (status: BatteryStatus) => void) => () => void
  onSettingsChanged: (callback: (changes: Record<string, unknown>) => void) => () => void

  notifyPowerEventHandled: (event: PowerEvent) => void
  updateBatteryStatus: (level: number, charging: boolean) => void

  toggleWidget: (show: boolean) => Promise<boolean>
  setAutoLaunch: (enabled: boolean) => Promise<boolean>

  minimizeWindow: () => void
  maximizeWindow: () => void
  closeWindow: () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: Api
  }
}
