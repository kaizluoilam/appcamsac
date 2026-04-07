import { ipcMain } from 'electron'
import StoreAny from 'electron-store'

const Store = (StoreAny as any).default ? (StoreAny as any).default : StoreAny

const store = new Store({
  name: 'chargesound-settings',
  defaults: {
    // Sound settings
    sounds: {
      plug_in: { file: 'chime.wav', volume: 80, preset: 'chime' },
      unplug: { file: 'scifi.wav', volume: 80, preset: 'scifi' },
      low_battery: { file: 'gentle.wav', volume: 90, preset: 'gentle' },
      full_battery: { file: 'coin.wav', volume: 80, preset: 'coin' }
    },
    masterVolume: 80,
    masterMuted: false,
    equalizer: { bass: 50, mid: 50, treble: 50 },

    // Alert settings
    lowBatteryAlert: true,
    lowBatteryThreshold: 20,
    fullBatteryAlert: true,
    repeatLowBatteryAlert: false,
    repeatInterval: 5,

    // Schedule settings
    silentHoursEnabled: false,
    silentStart: '23:00',
    silentEnd: '07:00',
    dndEnabled: false,

    // Notification settings
    notifications: {
      plug_in: true,
      unplug: true,
      low_battery: true,
      full_battery: true
    },

    // Widget settings
    widgetEnabled: false,
    widgetPosition: { x: 100, y: 100 },

    // Window settings
    windowBounds: { width: 900, height: 700, x: undefined, y: undefined },

    // Startup
    autoLaunch: false
  }
})

export function getStore(): any {
  return store
}

export function setupSettingsHandlers(): void {
  ipcMain.handle('get-settings', () => {
    return store.store
  })

  ipcMain.handle('get-setting', (_event, key: string) => {
    return store.get(key)
  })

  ipcMain.handle('set-setting', (_event, key: string, value: unknown) => {
    store.set(key, value)
    return true
  })

  ipcMain.handle('set-settings', (_event, settings: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(settings)) {
      store.set(key, value)
    }
    return true
  })

  ipcMain.handle('reset-settings', () => {
    store.clear()
    return store.store
  })
}
