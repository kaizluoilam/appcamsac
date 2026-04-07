import {
  app,
  shell,
  BrowserWindow,
  ipcMain,
  Tray,
  Menu,
  nativeImage,
  NativeImage
} from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { setupPowerMonitor } from './powerMonitor'
import { startBatteryPolling, stopBatteryPolling } from './batteryPoller'
import { showPowerNotification } from './notifications'
import { isInSilentHours, ScheduleSettings } from './scheduleManager'
import { setupSettingsHandlers, getStore } from './ipc/settingsHandlers'
import { setupHistoryHandlers } from './ipc/historyHandlers'
import { setupSoundHandlers } from './ipc/soundHandlers'
import { closeDatabase } from '../db/schema'

let mainWindow: BrowserWindow | null = null
let widgetWindow: BrowserWindow | null = null
let tray: Tray | null = null
let currentBatteryLevel = 0
let isCharging = false
let isQuitting = false

function createTrayIcon(charging: boolean, muted: boolean): NativeImage {
  const size = 16
  const canvas = Buffer.alloc(size * size * 4, 0)

  const solidPattern = [
    "      11        ",
    "     111        ",
    "    1111        ",
    "   11111        ",
    "  1111111111    ",
    " 11111111111    ",
    "   11111111     ",
    "     1111       ",
    "    1111        ",
    "   1111         ",
    "  1111          ",
    " 1111           ",
    " 111            ",
    "                ",
    "                ",
    "                "
  ]

  const outlinePattern = [
    "      11        ",
    "     1  1       ",
    "    1   1       ",
    "   1    1       ",
    "  1     1111    ",
    " 1          1   ",
    "   1111     1   ",
    "       1    1   ",
    "      1    1    ",
    "     1    1     ",
    "    1    1      ",
    "   1    1       ",
    "  111111        ",
    "                ",
    "                ",
    "                "
  ]

  const pattern = charging ? solidPattern : outlinePattern
  const color = muted ? { r: 120, g: 120, b: 120 } : { r: 232, g: 232, b: 232 }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (pattern[y]?.[x] === '1') {
        const idx = (y * size + x) * 4
        canvas[idx] = color.r
        canvas[idx + 1] = color.g
        canvas[idx + 2] = color.b
        canvas[idx + 3] = 255
      }
    }
  }

  return nativeImage.createFromBuffer(canvas, { width: size, height: size })
}

function updateTray(): void {
  if (!tray) return
  const store = getStore()
  const muted = store.get('masterMuted', false) as boolean

  tray.setImage(createTrayIcon(isCharging, muted))
  tray.setToolTip(`ChargeSound Pro - ${currentBatteryLevel}% ${isCharging ? '⚡ Charging' : '🔋 On Battery'}`)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: `Battery: ${currentBatteryLevel}% ${isCharging ? '⚡' : '🔋'}`,
      enabled: false
    },
    { type: 'separator' },
    {
      label: mainWindow?.isVisible() ? 'Hide Settings' : 'Show Settings',
      click: (): void => {
        if (mainWindow) {
          if (mainWindow.isVisible()) {
            mainWindow.hide()
          } else {
            mainWindow.show()
            mainWindow.focus()
          }
        }
      }
    },
    {
      label: muted ? '🔇 Unmute' : '🔊 Mute',
      click: (): void => {
        store.set('masterMuted', !muted)
        updateTray()
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('settings-changed', { masterMuted: !muted })
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: (): void => {
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
}

function createMainWindow(): void {
  const store = getStore()
  const bounds = store.get('windowBounds', { width: 900, height: 700 }) as {
    width: number
    height: number
    x?: number
    y?: number
  }

  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    minWidth: 720,
    minHeight: 520,
    show: false,
    autoHideMenuBar: true,
    frame: false,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#111111',
      symbolColor: '#8b5cf6',
      height: 35
    },
    backgroundColor: '#0a0a0f',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  // Save window bounds on move/resize
  mainWindow.on('resize', () => {
    if (mainWindow) {
      const [width, height] = mainWindow.getSize()
      const [x, y] = mainWindow.getPosition()
      store.set('windowBounds', { width, height, x, y })
    }
  })

  mainWindow.on('move', () => {
    if (mainWindow) {
      const [width, height] = mainWindow.getSize()
      const [x, y] = mainWindow.getPosition()
      store.set('windowBounds', { width, height, x, y })
    }
  })

  // Hide to tray instead of closing
  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
      updateTray()
    }
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function createWidgetWindow(): void {
  const store = getStore()
  const pos = store.get('widgetPosition', { x: 100, y: 100 }) as { x: number; y: number }

  widgetWindow = new BrowserWindow({
    width: 200,
    height: 120,
    x: pos.x,
    y: pos.y,
    show: false,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: true,
    skipTaskbar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false
    }
  })

  widgetWindow.on('move', () => {
    if (widgetWindow) {
      const [x, y] = widgetWindow.getPosition()
      store.set('widgetPosition', { x, y })
    }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    widgetWindow.loadURL(process.env['ELECTRON_RENDERER_URL'] + '/widget.html')
  } else {
    widgetWindow.loadFile(join(__dirname, '../renderer/widget.html'))
  }
}



 app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.chargesound.pro')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Setup IPC handlers
  setupSettingsHandlers()
  setupHistoryHandlers()
  setupSoundHandlers()

  // Create windows
  createMainWindow()
  createWidgetWindow()

  // Create tray
  tray = new Tray(createTrayIcon(false, false))
  tray.on('double-click', () => {
    if (mainWindow) {
      mainWindow.show()
      mainWindow.focus()
    }
  })
  updateTray()

  // Setup power monitoring
  setupPowerMonitor(mainWindow)

  // Start battery polling
  const store = getStore()
  startBatteryPolling(mainWindow, widgetWindow, () => store.store as Record<string, unknown>)

  // Handle power events for notifications
  ipcMain.on('power-event-handled', (_event, powerEvent: { type: string; batteryLevel?: number }) => {
    const scheduleSettings: ScheduleSettings = {
      silentHoursEnabled: store.get('silentHoursEnabled', false) as boolean,
      silentStart: store.get('silentStart', '23:00') as string,
      silentEnd: store.get('silentEnd', '07:00') as string,
      dndEnabled: store.get('dndEnabled', false) as boolean
    }

    if (!isInSilentHours(scheduleSettings)) {
      const notifications = store.get('notifications', {}) as Record<string, boolean>
      const enabled = notifications[powerEvent.type] !== false

      showPowerNotification({
        eventType: powerEvent.type,
        batteryPercent: powerEvent.batteryLevel,
        enabled
      })
    }
  })

  // Handle battery updates for tray
  ipcMain.on('battery-status-update', (_event, data: { level: number; charging: boolean }) => {
    currentBatteryLevel = data.level
    isCharging = data.charging
    updateTray()
  })

  // Handle widget toggle
  ipcMain.handle('toggle-widget', (_event, show: boolean) => {
    if (widgetWindow) {
      if (show) {
        widgetWindow.show()
      } else {
        widgetWindow.hide()
      }
    }
    return true
  })

  // Handle auto-launch toggle
  ipcMain.handle('set-auto-launch', (_event, enabled: boolean) => {
    app.setLoginItemSettings({ openAtLogin: enabled })
    return true
  })

  // Window controls
  ipcMain.on('window-minimize', () => mainWindow?.minimize())
  ipcMain.on('window-maximize', () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow?.maximize()
    }
  })
  ipcMain.on('window-close', () => mainWindow?.close())

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    } else {
      mainWindow?.show()
    }
  })
})

app.on('before-quit', () => {
  isQuitting = true
  stopBatteryPolling()
  closeDatabase()
})

app.on('window-all-closed', () => {
  // Don't quit on macOS or when running in tray
  if (process.platform !== 'darwin') {
    // Keep running in tray
  }
})
