import { useApp } from '../context/AppContext'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

export default function Equalizer(): React.JSX.Element {
  const { settings, updateSetting } = useApp()

  const handleChange = (band: keyof typeof settings.equalizer, value: number): void => {
    updateSetting('equalizer', {
      ...settings.equalizer,
      [band]: value
    })
  }

  const handleReset = (): void => {
    updateSetting('equalizer', { bass: 50, mid: 50, treble: 50 })
  }

  const bands = [
    { key: 'bass' as const, label: 'LOW', freq: '60HZ' },
    { key: 'mid' as const, label: 'MID', freq: '1KHZ' },
    { key: 'treble' as const, label: 'HIGH', freq: '8KHZ' }
  ]

  return (
    <div className="equalizer-card">
      <div className="section-header">
        <div className="tab-title">
          <span className="nav-icon"><SvgIcon><path d="M4 22v-8 M4 10V2 M12 22v-4 M12 14V2 M20 22v-8 M20 10V2 M2 14h4 M10 18h4 M18 14h4" /></SvgIcon></span>
          <h3>EQUALIZER</h3>
        </div>
        <button onClick={handleReset} className="btn" title="Reset EQ">
          RST
        </button>
      </div>

      <div className="eq-bands">
        {bands.map((band) => {
          const value = settings.equalizer[band.key]
          const gain = (value - 50) / 2.5 // -20dB to +20dB

          return (
            <div key={band.key} className="eq-band">
              <span className="lbl-sec">{band.label}</span>
              <div className="eq-slider-container">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={value}
                  onChange={(e) => handleChange(band.key, Number(e.target.value))}
                  className="slider eq-slider"
                  {...({ orient: 'vertical' } as any)}
                />
              </div>
              <span className="lbl-sec">{gain > 0 ? `+${gain.toFixed(0)}` : gain.toFixed(0)}</span>
              <span className="lbl-sec">{band.freq}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
