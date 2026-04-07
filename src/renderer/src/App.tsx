import { useState, useEffect, useRef } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { useAudioEngine } from './hooks/useAudioEngine'
import SoundsTab from './tabs/SoundsTab'
import AlertsTab from './tabs/AlertsTab'
import ScheduleTab from './tabs/ScheduleTab'
import NotificationsTab from './tabs/NotificationsTab'
import HistoryTab from './tabs/HistoryTab'
import AboutTab from './tabs/AboutTab'


const TABS_DATA = [
  {
    id: 'sounds',
    label: 'SOUNDS',
    icon: <path d="M11 5L6 9H2v6h4l5 4V5z" />
  },
  {
    id: 'alerts',
    label: 'ALERTS',
    icon: <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0" />
  },
  {
    id: 'schedule',
    label: 'SCHEDULE',
    icon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  },
  {
    id: 'notifications',
    label: 'NOTIFICATIONS',
    icon: <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6" />
  },
  {
    id: 'history',
    label: 'HISTORY',
    icon: <path d="M18 20V10 M12 20V4 M6 20v-6" />
  },
  {
    id: 'about',
    label: 'ABOUT',
    icon: <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 16v-4 M12 8h.01" />
  }
]

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

function AppContent(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState('sounds')
  const { battery, isLoading, lastPowerEvent, settings } = useApp()
  const { playSound } = useAudioEngine()
  const lastEventIdRef = useRef<string>('')

  useEffect(() => {
    if (lastPowerEvent && settings.sounds[lastPowerEvent.type]) {
      // Dedup: don't replay the same event
      const eventId = `${lastPowerEvent.type}_${lastPowerEvent.timestamp}`
      if (eventId === lastEventIdRef.current) return
      lastEventIdRef.current = eventId

      const soundConfig = settings.sounds[lastPowerEvent.type]
      playSound(soundConfig.file, soundConfig.volume, {
        startTime: soundConfig.startTime,
        endTime: soundConfig.endTime
      }).catch(console.error)
    }
  }, [lastPowerEvent, settings.sounds, playSound])

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <h1>CHARGESOUND</h1>
          <div className="loading-bar">
            <div className="loading-bar-fill"></div>
          </div>
        </div>
      </div>
    )
  }

  const renderTab = (): React.JSX.Element => {
    switch (activeTab) {
      case 'sounds':
        return <SoundsTab />
      case 'alerts':
        return <AlertsTab />
      case 'schedule':
        return <ScheduleTab />
      case 'notifications':
        return <NotificationsTab />
      case 'history':
        return <HistoryTab />
      case 'about':
        return <AboutTab />
      default:
        return <SoundsTab />
    }
  }

  return (
    <div className="app-wrapper">
      {/* Full-width drag region for window title bar */}
      <div className="app-titlebar" />
      <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-text">
            <h1>CHARGESOUND</h1>
          </div>
        </div>

        <nav className="sidebar-nav">
          {TABS_DATA.map((tab) => (
            <button
              key={tab.id}
              id={`nav-${tab.id}`}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="nav-icon"><SvgIcon>{tab.icon}</SvgIcon></span>
              <span className="nav-label">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-battery">
          <div className="battery-info">
            <span className="battery-percent-text">{battery.level}%</span>
            <span className="battery-status-text">
              {battery.charging ? 'CHRG' : 'BATT'}
            </span>
          </div>
          <div className="battery-visual">
            <div 
              className="battery-fill-rect"
              style={{ width: `${battery.level}%` }}
            />
          </div>
        </div>

        <div className="sidebar-footer">
          <span className="version-tag">VERSION_1.0.0</span>
        </div>
      </aside>

      <main className="main-content">
        <div className="content-scroll">
          {renderTab()}
        </div>
      </main>
      </div>
    </div>
  )
}

function App(): React.JSX.Element {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}

export default App
