import { useApp } from '../context/AppContext'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export default function AlertsTab(): React.JSX.Element {
  const { settings, updateSetting } = useApp()

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2 className="tab-title">
          <span className="nav-icon"><SvgIcon><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0" /></SvgIcon></span>
          ALERTS
        </h2>
        <p className="tab-description">Configure battery thresholds and repeatable warnings</p>
      </div>

      {/* Low Battery Alert */}
      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>LOW BATTERY WARNING</h3>
            <p className="section-desc">Trigger sound and notification when battery drops strictly below threshold</p>
          </div>
          <button
            className={`toggle-btn ${settings.lowBatteryAlert ? 'active' : ''}`}
            onClick={() => updateSetting('lowBatteryAlert', !settings.lowBatteryAlert)}
          >
            <div className="toggle-knob"></div>
          </button>
        </div>

        {settings.lowBatteryAlert && (
          <div className="card-body">
            <div className="threshold-control">
              <label className="lbl-sec">THRESHOLD: {settings.lowBatteryThreshold}%</label>
              <div className="slider-row">
                <input
                  type="range"
                  min="5"
                  max="50"
                  step="1"
                  value={settings.lowBatteryThreshold}
                  onChange={(e) => updateSetting('lowBatteryThreshold', Number(e.target.value))}
                  className="slider"
                />
              </div>
            </div>

            <div className="repeat-control">
              <div className="section-header" style={{ border: 'none', marginBottom: 0, paddingBottom: 0 }}>
                <div>
                  <span className="lbl-sec" style={{ color: 'var(--text-primary)' }}>REPEAT WARNING</span>
                </div>
                <button
                  className={`toggle-btn ${settings.repeatLowBatteryAlert ? 'active' : ''}`}
                  onClick={() => updateSetting('repeatLowBatteryAlert', !settings.repeatLowBatteryAlert)}
                >
                  <div className="toggle-knob"></div>
                </button>
              </div>

              {settings.repeatLowBatteryAlert && (
                <div className="interval-control">
                  <span className="lbl-sec">INTERVAL (MINUTES)</span>
                  <select
                    className="select-input"
                    value={settings.repeatInterval}
                    onChange={(e) => updateSetting('repeatInterval', Number(e.target.value))}
                  >
                    <option value="1">1 MINUTE</option>
                    <option value="2">2 MINUTES</option>
                    <option value="5">5 MINUTES</option>
                    <option value="10">10 MINUTES</option>
                    <option value="15">15 MINUTES</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Full Battery Alert */}
      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>FULL CHARGE ALERT</h3>
            <p className="section-desc">Trigger sound when battery successfully hits 100% capacity</p>
          </div>
          <button
            className={`toggle-btn ${settings.fullBatteryAlert ? 'active' : ''}`}
            onClick={() => updateSetting('fullBatteryAlert', !settings.fullBatteryAlert)}
          >
            <div className="toggle-knob"></div>
          </button>
        </div>
      </div>
      
      {/* Battery Health Advisory Placeholder */}
      <div className="settings-card">
         <div className="card-body">
            <p className="info-text">
               RECOMMENDATION: Limit deep discharges &lt;20% and prolonged holding at 100% to maximize lithium-ion battery lifespan.
            </p>
         </div>
      </div>
    </div>
  )
}
