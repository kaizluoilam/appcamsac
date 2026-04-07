import { getDatabase } from './schema'

export interface ChargeEvent {
  id: number
  timestamp: string
  event_type: string
  battery_percent: number | null
  estimated_time: string | null
}

export interface DailyChargeSessions {
  date: string
  sessions: number
}

export function insertEvent(
  eventType: string,
  batteryPercent: number | null,
  estimatedTime: string | null
): void {
  const db = getDatabase()
  const stmt = db.prepare(
    'INSERT INTO charge_events (event_type, battery_percent, estimated_time) VALUES (?, ?, ?)'
  )
  stmt.run(eventType, batteryPercent, estimatedTime)
}

export function getEvents(dateFrom?: string, dateTo?: string): ChargeEvent[] {
  const db = getDatabase()
  let query = 'SELECT * FROM charge_events'
  const params: string[] = []

  if (dateFrom && dateTo) {
    query += ' WHERE timestamp >= ? AND timestamp <= ?'
    params.push(dateFrom, dateTo)
  } else if (dateFrom) {
    query += ' WHERE timestamp >= ?'
    params.push(dateFrom)
  } else if (dateTo) {
    query += ' WHERE timestamp <= ?'
    params.push(dateTo)
  }

  query += ' ORDER BY timestamp DESC LIMIT 500'
  return db.prepare(query).all(...params) as ChargeEvent[]
}

export function getDailyChargeSessions(days: number = 7): DailyChargeSessions[] {
  const db = getDatabase()
  const stmt = db.prepare(`
    SELECT date(timestamp) as date, COUNT(*) as sessions
    FROM charge_events
    WHERE event_type IN ('plug_in', 'unplug')
    AND timestamp >= datetime('now', '-${days} days', 'localtime')
    GROUP BY date(timestamp)
    ORDER BY date(timestamp)
  `)
  return stmt.all() as DailyChargeSessions[]
}

export function getConsecutiveFullCharges(): number {
  const db = getDatabase()
  const stmt = db.prepare(`
    SELECT COUNT(*) as count FROM (
      SELECT event_type, battery_percent
      FROM charge_events
      WHERE event_type = 'full_battery'
      ORDER BY timestamp DESC
      LIMIT 10
    )
  `)
  const result = stmt.get() as { count: number }
  return result.count
}
