import { BrowserWindow, powerMonitor } from 'electron'
import { insertEvent } from '../db/queries'

export function setupPowerMonitor(mainWindow: BrowserWindow | null): void {
  powerMonitor.on('on-ac', () => {
    const event = { type: 'plug_in', timestamp: new Date().toISOString() }
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('power-event', event)
    }
    insertEvent('plug_in', null, null)
  })

  powerMonitor.on('on-battery', () => {
    const event = { type: 'unplug', timestamp: new Date().toISOString() }
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('power-event', event)
    }
    insertEvent('unplug', null, null)
  })

  powerMonitor.on('suspend', () => {
    const event = { type: 'suspend', timestamp: new Date().toISOString() }
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('power-event', event)
    }
    insertEvent('suspend', null, null)
  })

  powerMonitor.on('resume', () => {
    const event = { type: 'resume', timestamp: new Date().toISOString() }
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('power-event', event)
    }
    insertEvent('resume', null, null)
  })
}
