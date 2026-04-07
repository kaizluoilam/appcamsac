import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

export interface PowerEvent {
  type: string
  timestamp: string
  batteryLevel?: number
}

export interface BatteryStatus {
  level: number
  charging: boolean
  chargingTime: number
  dischargingTime: number
}

export interface SoundConfig {
  file: string
  volume: number
  preset: string
}

export interface PresetSound {
  id: string
  name: string
  file: string
}

const api = {
  // Settings
  getSettings: (): Promise<Record<string, unknown>> => ipcRenderer.invoke('get-settings'),
  getSetting: (key: string): Promise<unknown> => ipcRenderer.invoke('get-setting', key),
  setSetting: (key: string, value: unknown): Promise<boolean> =>
    ipcRenderer.invoke('set-setting', key, value),
  setSettings: (settings: Record<string, unknown>): Promise<boolean> =>
    ipcRenderer.invoke('set-settings', settings),
  resetSettings: (): Promise<Record<string, unknown>> => ipcRenderer.invoke('reset-settings'),

  // History
  getHistory: (dateFrom?: string, dateTo?: string): Promise<unknown[]> =>
    ipcRenderer.invoke('get-history', dateFrom, dateTo),
  getChartData: (days?: number): Promise<unknown[]> => ipcRenderer.invoke('get-chart-data', days),
  getBatteryHealth: (): Promise<{ consecutiveFullCharges: number; healthWarning: string | null }> =>
    ipcRenderer.invoke('get-battery-health'),

  // Sounds
  selectSoundFile: (): Promise<string | null> => ipcRenderer.invoke('select-sound-file'),
  getSoundPath: (filename: string): Promise<string | null> =>
    ipcRenderer.invoke('get-sound-path', filename),
  readSoundFileDataUri: (filePath: string): Promise<string | null> =>
    ipcRenderer.invoke('read-sound-file-data-uri', filePath),
  getPresetSounds: (): Promise<PresetSound[]> => ipcRenderer.invoke('get-preset-sounds'),

  // Power events
  onPowerEvent: (callback: (event: PowerEvent) => void): (() => void) => {
    const handler = (_: unknown, event: PowerEvent): void => callback(event)
    ipcRenderer.on('power-event', handler)
    return () => ipcRenderer.removeListener('power-event', handler)
  },

  // Battery updates
  onBatteryUpdate: (callback: (status: BatteryStatus) => void): (() => void) => {
    const handler = (_: unknown, status: BatteryStatus): void => callback(status)
    ipcRenderer.on('battery-update', handler)
    return () => ipcRenderer.removeListener('battery-update', handler)
  },

  // Settings change from main
  onSettingsChanged: (callback: (changes: Record<string, unknown>) => void): (() => void) => {
    const handler = (_: unknown, changes: Record<string, unknown>): void => callback(changes)
    ipcRenderer.on('settings-changed', handler)
    return () => ipcRenderer.removeListener('settings-changed', handler)
  },

  // Notify main of power event handling
  notifyPowerEventHandled: (event: PowerEvent): void => {
    ipcRenderer.send('power-event-handled', event)
  },

  // Battery status update for tray
  updateBatteryStatus: (level: number, charging: boolean): void => {
    ipcRenderer.send('battery-status-update', { level, charging })
  },

  // Widget
  toggleWidget: (show: boolean): Promise<boolean> => ipcRenderer.invoke('toggle-widget', show),

  // Auto launch
  setAutoLaunch: (enabled: boolean): Promise<boolean> =>
    ipcRenderer.invoke('set-auto-launch', enabled),

  // Window controls
  minimizeWindow: (): void => ipcRenderer.send('window-minimize'),
  maximizeWindow: (): void => ipcRenderer.send('window-maximize'),
  closeWindow: (): void => ipcRenderer.send('window-close')
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
