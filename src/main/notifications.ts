import { Notification } from 'electron'

export interface NotificationOptions {
  eventType: string
  batteryPercent?: number
  enabled: boolean
}

const EVENT_TITLES: Record<string, string> = {
  plug_in: '⚡ Power Connected',
  unplug: '🔌 Power Disconnected',
  low_battery: '🪫 Low Battery Warning',
  full_battery: '🔋 Battery Fully Charged',
  suspend: '💤 System Suspending',
  resume: '☀️ System Resumed'
}

const EVENT_MESSAGES: Record<string, string> = {
  plug_in: 'Your device is now charging.',
  unplug: 'Your device is running on battery.',
  low_battery: 'Battery is running low. Please plug in soon.',
  full_battery: 'Battery is fully charged. You may unplug now.',
  suspend: 'System is going to sleep.',
  resume: 'System has woken up.'
}

export function showPowerNotification(options: NotificationOptions): void {
  if (!options.enabled) return

  const title = EVENT_TITLES[options.eventType] || 'ChargeSound Pro'
  let body = EVENT_MESSAGES[options.eventType] || ''

  if (options.batteryPercent !== undefined) {
    body += `\nBattery: ${options.batteryPercent}%`
  }

  const now = new Date()
  body += `\n${now.toLocaleTimeString()}`

  const notification = new Notification({
    title,
    body,
    silent: true
  })

  notification.show()
}
