import { useApp } from '../context/AppContext'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export default function ScheduleTab(): React.JSX.Element {
  const { settings, updateSetting } = useApp()

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2 className="tab-title">
          <span className="nav-icon"><SvgIcon><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></SvgIcon></span>
          SCHEDULE
        </h2>
        <p className="tab-description">Set quiet hours and control Do Not Disturb mode</p>
      </div>

      {/* Do Not Disturb */}
      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>DO NOT DISTURB</h3>
            <p className="section-desc">Instantly mute all sounds and notifications</p>
          </div>
          <button
            className={`toggle-btn ${settings.dndEnabled ? 'active' : ''}`}
            onClick={() => updateSetting('dndEnabled', !settings.dndEnabled)}
          >
            <div className="toggle-knob"></div>
          </button>
        </div>
      </div>

      {/* Silent Hours */}
      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>SILENT HOURS</h3>
            <p className="section-desc">Automatically mute during configured temporal bounds</p>
          </div>
          <button
            className={`toggle-btn ${settings.silentHoursEnabled ? 'active' : ''}`}
            onClick={() => updateSetting('silentHoursEnabled', !settings.silentHoursEnabled)}
          >
            <div className="toggle-knob"></div>
          </button>
        </div>

        {settings.silentHoursEnabled && (
          <div className="card-body" style={{ padding: '0 0 16px 0' }}>
            <div className="time-range">
              <div className="time-input-group">
                <label className="lbl-sec">FROM</label>
                <input
                  type="time"
                  value={settings.silentStart}
                  onChange={(e) => updateSetting('silentStart', e.target.value)}
                  className="time-input"
                />
              </div>
              <div className="time-separator">→</div>
              <div className="time-input-group">
                <label className="lbl-sec">TO</label>
                <input
                  type="time"
                  value={settings.silentEnd}
                  onChange={(e) => updateSetting('silentEnd', e.target.value)}
                  className="time-input"
                />
              </div>
            </div>
            <p className="info-text">
              {settings.silentStart > settings.silentEnd
                ? `SILENT FROM ${settings.silentStart} TO ${settings.silentEnd} (OVERNIGHT)`
                : `SILENT FROM ${settings.silentStart} TO ${settings.silentEnd}`}
            </p>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="settings-card">
        <div className="card-body">
          <p className="info-text">
            * During silent hours or DND mode, sounds and notifications are suppressed.
            Battery monitoring continues exclusively in the background.
          </p>
          {window.electron && window.electron.process.platform === 'darwin' && (
            <p className="info-text">
              * macOS Focus status is detected automatically when available.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
