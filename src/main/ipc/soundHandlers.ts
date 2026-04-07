import { ipcMain, dialog, app } from 'electron'
import { join } from 'path'
import { existsSync } from 'fs'

export function setupSoundHandlers(): void {
  ipcMain.handle('select-sound-file', async () => {
    const result = await dialog.showOpenDialog({
      title: 'Select Sound File',
      filters: [{ name: 'Audio Files', extensions: ['mp3', 'wav', 'ogg', 'aac', 'm4a'] }],
      properties: ['openFile']
    })

    if (!result.canceled && result.filePaths.length > 0) {
      return result.filePaths[0]
    }
    return null
  })

  ipcMain.handle('get-sound-path', (_event, filename: string) => {
    console.log('[SOUND] get-sound-path called with:', filename)
    // If it's already an absolute path, return it
    if (existsSync(filename)) {
      console.log('[SOUND] File exists at absolute path:', filename)
      return filename
    }

    // Check various locations
    const searchPaths = [
      join(app.getAppPath(), 'resources', 'sounds', filename),
      join(process.resourcesPath || '', 'sounds', filename),
      join(__dirname, '../../resources/sounds', filename),
      join(__dirname, '../../../resources/sounds', filename)
    ]

    console.log('[SOUND] Searching paths:', searchPaths)
    for (const p of searchPaths) {
      if (existsSync(p)) {
        console.log('[SOUND] Found at:', p)
        return p
      }
    }

    console.log('[SOUND] File NOT FOUND anywhere')
    return null
  })

  ipcMain.handle('get-preset-sounds', () => {
    return [
      { id: 'chime', name: 'Soft Chime', file: 'chime.wav' },
      { id: 'scifi', name: 'Sci-Fi Power', file: 'scifi.wav' },
      { id: 'cash', name: 'Cash Register', file: 'cash.wav' },
      { id: 'coin', name: 'Retro Coin', file: 'coin.wav' },
      { id: 'gentle', name: 'Gentle Bell', file: 'gentle.wav' }
    ]
  })

  ipcMain.handle('read-sound-file-data-uri', async (_event, filePath: string) => {
    console.log('[SOUND] read-sound-file-data-uri called with:', filePath)
    try {
      const { readFile } = require('fs/promises')
      const buffer = await readFile(filePath)
      const uri = `data:audio/mpeg;base64,${buffer.toString('base64')}`
      console.log('[SOUND] Data URI created, length:', uri.length)
      return uri
    } catch (e) {
      console.error('[SOUND] Error reading file:', e)
      return null
    }
  })

  ipcMain.on('console-log', (_event, ...args: any[]) => {
    console.log('[RENDERER ERROR]:', ...args)
  })
}
