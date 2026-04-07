import { useState, useEffect } from 'react'
import ChartView from '../components/ChartView'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

interface ChargeEvent {
  id: number
  event_type: 'plug_in' | 'unplug' | 'low_battery' | 'full_battery' | 'suspend' | 'resume'
  battery_percent: number
  timestamp: string
}

export default function HistoryTab(): React.JSX.Element {
  const [events, setEvents] = useState<ChargeEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('7days')

  useEffect(() => {
    let mounted = true
    const fetchHistory = async (): Promise<void> => {
      setLoading(true)
      const api = (window as any).api
      if (api && api.getHistory) {
        try {
          const dateTo = new Date().toISOString()
          let dateFrom = new Date(0).toISOString()

          if (dateFilter === '7days') {
            const d = new Date()
            d.setDate(d.getDate() - 7)
            dateFrom = d.toISOString()
          } else if (dateFilter === '30days') {
            const d = new Date()
            d.setDate(d.getDate() - 30)
            dateFrom = d.toISOString()
          }

          const data = await api.getHistory(dateFrom, dateTo)
          if (mounted) {
            if (filter === 'all') {
              setEvents(data)
            } else {
              setEvents(data.filter((e: ChargeEvent) => e.event_type === filter))
            }
          }
        } catch (error) {
          console.error('Failed to load history:', error)
        }
      }
      if (mounted) setLoading(false)
    }

    fetchHistory()

    return () => {
      mounted = false
    }
  }, [filter, dateFilter])

  const formatDateTime = (isoString: string): string => {
    const d = new Date(isoString)
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  }



  const getEventName = (type: string): string => {
    return type.replace('_', ' ').toUpperCase()
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2 className="tab-title">
          <span className="nav-icon"><SvgIcon><path d="M18 20V10 M12 20V4 M6 20v-6" /></SvgIcon></span>
          HISTORY & ANALYTICS
        </h2>
        <p className="tab-description">Battery cycle data and tracked power events</p>
      </div>

      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>CHARGE SESSIONS</h3>
            <p className="section-desc">Daily connection events over the selected period</p>
          </div>
        </div>
        <div className="card-body">
          <ChartView />
        </div>
      </div>

      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>EVENT LOG</h3>
            <p className="section-desc">Raw logs of power states and battery percentages</p>
          </div>
        </div>

        <div className="card-body" style={{ paddingBottom: 0 }}>
          <div className="filter-row">
            <div className="filter-group">
              <label>DURATION</label>
              <select
                className="select-input"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="7days">LAST 7 DAYS</option>
                <option value="30days">LAST 30 DAYS</option>
                <option value="all">ALL TIME</option>
              </select>
            </div>
            <div className="filter-group">
              <label>EVENT TYPE</label>
              <select
                className="select-input"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">ALL EVENTS</option>
                <option value="plug_in">PLUG IN</option>
                <option value="unplug">UNPLUG</option>
                <option value="low_battery">LOW BATTERY</option>
                <option value="full_battery">FULL BATTERY</option>
                <option value="suspend">SYSTEM SLEEP</option>
                <option value="resume">SYSTEM RESUME</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <span className="lbl-sec">LOADING...</span>
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div style={{ paddingBottom: 16 }}>
               <SvgIcon><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" /></SvgIcon>
            </div>
            <span className="lbl-sec">NO EVENTS RECORDED YET</span>
          </div>
        ) : (
          <div className="table-container">
            <table className="history-table">
              <thead>
                <tr>
                  <th>TIME</th>
                  <th>EVENT</th>
                  <th>BATTERY</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id}>
                    <td className="timestamp-cell">{formatDateTime(event.timestamp)}</td>
                    <td>
                      <span className={`event-badge ${event.event_type}`}>
                        {getEventName(event.event_type)}
                      </span>
                    </td>
                    <td className="percent-cell">{event.battery_percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
