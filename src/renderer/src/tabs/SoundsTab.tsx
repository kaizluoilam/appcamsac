import { useApp } from '../context/AppContext'
import SoundPicker from '../components/SoundPicker'
import Equalizer from '../components/Equalizer'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export default function SoundsTab(): React.JSX.Element {
  const { settings, updateSetting } = useApp()

  return (
    <div className="tab-content">
      <div className="tab-header">
        <h2 className="tab-title">
          <span className="nav-icon"><SvgIcon><path d="M11 5L6 9H2v6h4l5 4V5z M15.54 8.46a5 5 0 0 1 0 7.07 M19.07 4.93a10 10 0 0 1 0 14.14" /></SvgIcon></span>
          SOUND SETTINGS
        </h2>
        <p className="tab-description">Configure audio feedback</p>
      </div>

      <div className="settings-card">
        <div className="section-header">
          <div>
            <h3>MASTER VOLUME</h3>
            <span className="section-desc">Global volume control for all alerts</span>
          </div>
          <button
            className={`toggle-btn ${settings.masterMuted ? 'active' : ''}`}
            onClick={() => updateSetting('masterMuted', !settings.masterMuted)}
            title={settings.masterMuted ? 'Unmute' : 'Mute'}
          >
            <div className="toggle-knob"></div>
          </button>
        </div>

        <div className="card-body">
          <div className="slider-row" style={{ opacity: settings.masterMuted ? 0.5 : 1 }}>
            <span className="nav-icon">
              {settings.masterMuted ? (
                <SvgIcon><path d="M11 5L6 9H2v6h4l5 4V5z M23 9l-6 6 M17 9l6 6" /></SvgIcon>
              ) : (
                <SvgIcon><path d="M11 5L6 9H2v6h4l5 4V5z M19.07 4.93a10 10 0 0 1 0 14.14 M15.54 8.46a5 5 0 0 1 0 7.07" /></SvgIcon>
              )}
            </span>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.masterVolume}
              onChange={(e) => updateSetting('masterVolume', Number(e.target.value))}
              disabled={settings.masterMuted}
              className="slider master-slider"
            />
            <span className="slider-value val">{settings.masterMuted ? 'MUTED' : `${settings.masterVolume}%`}</span>
          </div>
        </div>
      </div>

      <Equalizer />

      <div className="section-header" style={{ marginTop: '32px' }}>
        <div>
          <h3>POWER EVENTS</h3>
          <span className="section-desc">Assign specific files mapped to discrete power state transitions</span>
        </div>
      </div>

      <div className="sound-pickers-grid">
        <SoundPicker
          eventKey="plug_in"
          label="AC CONNECTED"
          iconNode={<path d="M12 22v-5 M9 8V2 M15 8V2 M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z" />}
        />
        <SoundPicker
          eventKey="unplug"
          label="AC DISCONNECTED"
          iconNode={<path d="M12 22v-5 M9 8v2 M15 8v2 M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z M4 2l16 16" />}
        />
        <SoundPicker
          eventKey="low_battery"
          label="BATTERY LOW"
          iconNode={<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M15 2H9 M12 9v4 M12 17h.01" />}
        />
        <SoundPicker
          eventKey="full_battery"
          label="BATTERY FULL"
          iconNode={<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2 M15 2H9 M9 13l2 2 4-4" />}
        />
      </div>
    </div>
  )
}
