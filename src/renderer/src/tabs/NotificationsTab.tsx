import { useApp } from '../context/AppContext'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export default function NotificationsTab(): React.JSX.Element {
  const { settings, updateSetting } = useApp()

  const handleToggle = (key: keyof typeof settings.notifications): void => {
    updateSetting('notifications', {
      ...settings.notifications,
      [key]: !settings.notifications[key]
    })
  }

  const events = [
    { key: 'plug_in' as const, label: 'AC CONNECTED', desc: 'System plugged into power source' },
    { key: 'unplug' as const, label: 'AC DISCONNECTED', desc: 'System running on battery' },
    { key: 'low_battery' as const, label: 'BATTERY LOW', desc: 'Battery dropped below configured threshold' },
    { key: 'full_battery' as const, label: 'BATTERY FULL', desc: 'Battery reached 100% capacity' }
  ]

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2 className="tab-title">
          <span className="nav-icon"><SvgIcon><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6" /></SvgIcon></span>
          NOTIFICATIONS
        </h2>
        <p className="tab-description">Toggle desktop notification toasts per event</p>
      </div>

      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>DESKTOP TOASTS</h3>
            <p className="section-desc">Enable or disable system-level notifications</p>
          </div>
        </div>

        <div className="notification-events-list">
          {events.map((event) => (
            <div key={event.key} className="notification-row">
              <div className="card-title-group">
                <h4 className="val">{event.label}</h4>
                <p className="section-desc" style={{ marginTop: '4px' }}>{event.desc}</p>
              </div>
              <button
                className={`toggle-btn ${settings.notifications[event.key] ? 'active' : ''}`}
                onClick={() => handleToggle(event.key)}
              >
                <div className="toggle-knob"></div>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
