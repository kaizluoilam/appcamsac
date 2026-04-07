export interface ScheduleSettings {
  silentHoursEnabled: boolean
  silentStart: string // "HH:mm" format
  silentEnd: string // "HH:mm" format
  dndEnabled: boolean
}

export function isInSilentHours(settings: ScheduleSettings): boolean {
  if (settings.dndEnabled) return true
  if (!settings.silentHoursEnabled) return false

  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  const [startH, startM] = settings.silentStart.split(':').map(Number)
  const [endH, endM] = settings.silentEnd.split(':').map(Number)

  const startMinutes = startH * 60 + startM
  const endMinutes = endH * 60 + endM

  // Handle overnight ranges (e.g., 23:00 - 07:00)
  if (startMinutes > endMinutes) {
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes
  }

  return currentMinutes >= startMinutes && currentMinutes <= endMinutes
}

export function checkSystemDND(): boolean {
  // macOS DND check (best effort)
  if (process.platform === 'darwin') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { systemPreferences } = require('electron')
      // This is unreliable on macOS Big Sur+
      const dnd = systemPreferences.getUserDefault(
        'com.apple.notificationcenterui',
        'dictionary'
      ) as Record<string, unknown>
      return dnd?.doNotDisturb === true
    } catch {
      return false
    }
  }
  return false
}
