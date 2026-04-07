import { ipcMain } from 'electron'
import { getEvents, getDailyChargeSessions, getConsecutiveFullCharges } from '../../db/queries'

export function setupHistoryHandlers(): void {
  ipcMain.handle('get-history', (_event, dateFrom?: string, dateTo?: string) => {
    return getEvents(dateFrom, dateTo)
  })

  ipcMain.handle('get-chart-data', (_event, days?: number) => {
    return getDailyChargeSessions(days)
  })

  ipcMain.handle('get-battery-health', () => {
    const fullCharges = getConsecutiveFullCharges()
    return {
      consecutiveFullCharges: fullCharges,
      healthWarning:
        fullCharges >= 5
          ? 'Frequent 0→100% charges detected. Consider charging between 20-80% for better battery longevity.'
          : null
    }
  })
}
