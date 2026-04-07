import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { useAudioEngine } from '../hooks/useAudioEngine'

function SvgIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
}

interface SoundPickerProps {
  eventKey: 'plug_in' | 'unplug' | 'low_battery' | 'full_battery'
  label: string
  iconNode: React.ReactNode
}

export default function SoundPicker({ eventKey, label, iconNode }: SoundPickerProps): React.JSX.Element {
  const { settings, updateSetting } = useApp()
  const currentSound = settings.sounds[eventKey]
  const [isPlaying, setIsPlaying] = useState(false)
  const [presetSounds, setPresetSounds] = useState<any[]>([])
  const { playSound, stopAll } = useAudioEngine()

  const api = (window as any).api

  useEffect(() => {
    if (api && api.getPresetSounds) {
      api.getPresetSounds().then(setPresetSounds)
    }
  }, [])

  const handleLevelChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    updateSetting('sounds', {
      ...settings.sounds,
      [eventKey]: { ...currentSound, volume: Number(e.target.value) }
    })
  }

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const val = parseFloat(e.target.value) || 0
    updateSetting('sounds', {
      ...settings.sounds,
      [eventKey]: { ...currentSound, startTime: val }
    })
  }

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const val = parseFloat(e.target.value) || 0
    updateSetting('sounds', {
      ...settings.sounds,
      [eventKey]: { ...currentSound, endTime: val > 0 ? val : undefined }
    })
  }

  const handleSelectCustomFile = async (): Promise<void> => {
    stopAll()
    if (api && api.selectSoundFile) {
      const filePath = await api.selectSoundFile()
      if (filePath) {
        updateSetting('sounds', {
          ...settings.sounds,
          [eventKey]: { ...currentSound, file: filePath, preset: 'custom', startTime: 0, endTime: undefined }
        })
      }
    }
  }

  const handlePresetSelect = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    stopAll()
    const presetId = e.target.value
    if (presetId === 'custom') {
      handleSelectCustomFile()
      return
    }

    const preset = presetSounds.find((p) => p.id === presetId)
    if (preset) {
      updateSetting('sounds', {
        ...settings.sounds,
        [eventKey]: { ...currentSound, file: preset.file, preset: presetId, startTime: 0, endTime: undefined }
      })
    }
  }

  const handleTest = (): void => {
    setIsPlaying(true)
    playSound(currentSound.file, currentSound.volume, {
      startTime: currentSound.startTime,
      endTime: currentSound.endTime
    })
    const duration = currentSound.endTime && currentSound.startTime !== undefined
      ? (currentSound.endTime - (currentSound.startTime || 0)) * 1000
      : 5000
    setTimeout(() => setIsPlaying(false), Math.min(duration, 10000))
  }

  const handleStop = (): void => {
    stopAll()
    setIsPlaying(false)
  }

  return (
    <div className="sound-picker-card">
      <div className="picker-header">
        <div className="tab-title">
          <span className="nav-icon"><SvgIcon>{iconNode}</SvgIcon></span>
          <span className="lbl-sec">{label}</span>
        </div>
      </div>
      <div className="picker-row">
        <span className="section-desc">FILE</span>
        <div className="file-picker">
          <select
            className="select-input"
            value={currentSound.preset}
            onChange={handlePresetSelect}
          >
            {presetSounds.map((preset) => (
              <option key={preset.id} value={preset.id}>
                PRESET: {preset.name.toUpperCase()}
              </option>
            ))}
            <option value="custom">CUSTOM...</option>
          </select>
        </div>
        {currentSound.preset === 'custom' && (
           <div className="custom-file-row">
             <div className="file-name" title={currentSound.file}>
               {currentSound.file}
             </div>
             <button onClick={handleSelectCustomFile} className="btn btn-change">
               CHANGE...
             </button>
           </div>
        )}
      </div>

      <div className="picker-row">
        <span className="section-desc">VOL</span>
        <div className="slider-row">
          <input
            type="range"
            min="0"
            max="100"
            value={currentSound.volume}
            onChange={handleLevelChange}
            className="slider"
          />
          <span className="slider-value">{currentSound.volume}%</span>
        </div>
      </div>

      <div className="picker-row">
        <span className="section-desc">TRIM</span>
        <div className="trim-row">
          <div className="trim-field">
            <label className="trim-label">START (S)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={currentSound.startTime || 0}
              onChange={handleStartTimeChange}
              className="trim-input"
            />
          </div>
          <div className="trim-field">
            <label className="trim-label">END (S)</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={currentSound.endTime || 0}
              onChange={handleEndTimeChange}
              className="trim-input"
              placeholder="0 = FULL"
            />
          </div>
        </div>
      </div>

      <div className="picker-buttons">
        <button
          onClick={handleTest}
          className="btn"
        >
          <span className="nav-icon">
            <SvgIcon><path d="M5 3l14 9-14 9V3z" /></SvgIcon>
          </span>
          {isPlaying ? 'PLAYING...' : 'TEST'}
        </button>
        {isPlaying && (
          <button onClick={handleStop} className="btn btn-stop">
            <span className="nav-icon">
              <SvgIcon><rect x="6" y="6" width="12" height="12" /></SvgIcon>
            </span>
            STOP
          </button>
        )}
      </div>
    </div>
  )
}
