import { useApp } from '../context/AppContext'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export default function AboutTab(): React.JSX.Element {
  const { settings, updateSetting } = useApp()

  const handleToggleWidget = (): void => {
    const newState = !settings.widgetEnabled
    updateSetting('widgetEnabled', newState)
    const api = (window as any).api
    if (api && api.toggleWidget) {
      api.toggleWidget(newState)
    }
  }

  const handleToggleAutoLaunch = (): void => {
    const newState = !settings.autoLaunch
    updateSetting('autoLaunch', newState)
    const api = (window as any).api
    if (api && api.setAutoLaunch) {
      api.setAutoLaunch(newState)
    }
  }

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2 className="tab-title">
          <span className="nav-icon"><SvgIcon><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 16v-4 M12 8h.01" /></SvgIcon></span>
          ABOUT
        </h2>
        <p className="tab-description">Application settings and system integration</p>
      </div>

      <div className="settings-card about-hero-card">
        <div className="about-hero" style={{ padding: '32px 16px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="app-logo">
             <SvgIcon><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></SvgIcon>
          </div>
          <h1 className="app-name">CHARGESOUND</h1>
          <p className="app-version">VERSION 1.0.0</p>
        </div>


      </div>

      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>SYSTEM PREFERENCES</h3>
            <p className="section-desc">OS integration and app behavior controls</p>
          </div>
        </div>
        <div className="card-body">
          <div className="notification-row" style={{ padding: '12px 0' }}>
            <div className="card-title-group">
              <h4 className="val">AUTO STARTUP</h4>
              <p className="section-desc" style={{ marginTop: '4px' }}>Launch silently in system tray on login</p>
            </div>
            <button
              className={`toggle-btn ${settings.autoLaunch ? 'active' : ''}`}
              onClick={handleToggleAutoLaunch}
            >
              <div className="toggle-knob"></div>
            </button>
          </div>

          <div className="notification-row" style={{ padding: '12px 0' }}>
            <div className="card-title-group">
              <h4 className="val">BATTERY WIDGET</h4>
              <p className="section-desc" style={{ marginTop: '4px' }}>Show floating always-on-top desktop indicator</p>
            </div>
            <button
              className={`toggle-btn ${settings.widgetEnabled ? 'active' : ''}`}
              onClick={handleToggleWidget}
            >
              <div className="toggle-knob"></div>
            </button>
          </div>
        </div>
      </div>

      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>CREDITS</h3>
          </div>
        </div>
        <div className="card-body">
          <div className="credits-list">
            <div className="credit-item">
              <span className="credit-label">DEVELOPED_BY</span>
              <span className="credit-value">kaizitapcode</span>
            </div>
            <div className="credit-item">
              <span className="credit-label">LICENSE</span>
              <span className="credit-value">MIT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
