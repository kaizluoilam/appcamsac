import { useRef, useCallback, useEffect } from 'react'
import { useApp } from '../context/AppContext'

interface PlayOptions {
  startTime?: number
  endTime?: number
}

interface AudioEngine {
  playSound: (soundFile: string, volume: number, options?: PlayOptions) => Promise<void>
  stopAll: () => void
}

export function useAudioEngine(): AudioEngine {
  const { settings } = useApp()
  const activeAudioRef = useRef<HTMLAudioElement[]>([])
  const stopTimerRef = useRef<number | null>(null)

  // Clean up on unmount
  useEffect(() => {
    return () => {
      activeAudioRef.current.forEach((a) => {
        a.pause()
        a.src = ''
      })
      activeAudioRef.current = []
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current)
    }
  }, [])

  const stopAll = useCallback(() => {
    activeAudioRef.current.forEach((audio) => {
      try {
        audio.pause()
        audio.currentTime = 0
      } catch {
        // Already stopped
      }
    })
    activeAudioRef.current = []
    if (stopTimerRef.current) {
      clearTimeout(stopTimerRef.current)
      stopTimerRef.current = null
    }
  }, [])

  const playSound = useCallback(
    async (soundFile: string, volume: number, options?: PlayOptions): Promise<void> => {
      // Stop any currently playing audio first
      stopAll()

      try {
        // Calculate effective volume
        const masterVol = settings.masterMuted ? 0 : settings.masterVolume / 100
        const soundVol = volume / 100
        const effectiveVolume = masterVol * soundVol

        let audioSrc: string | null = null

        if (
          soundFile.startsWith('http') ||
          soundFile.startsWith('data:') ||
          soundFile.startsWith('blob:')
        ) {
          audioSrc = soundFile
        } else {
          // Ask main process to resolve the path
          const resolvedPath = await window.api.getSoundPath(soundFile)
          if (resolvedPath) {
            // Ask main process to read file and return as data URI
            const dataUri = await window.api.readSoundFileDataUri(resolvedPath)
            if (dataUri) {
              audioSrc = dataUri
            }
          }
        }

        if (!audioSrc) {
          return
        }

        // Use HTML5 Audio element
        const audio = new Audio(audioSrc)
        audio.volume = effectiveVolume

        // Set start time if specified
        const startTime = options?.startTime ?? 0
        if (startTime > 0) {
          audio.currentTime = startTime
        }

        // Track it
        activeAudioRef.current.push(audio)

        audio.onended = () => {
          activeAudioRef.current = activeAudioRef.current.filter((a) => a !== audio)
        }

        audio.onerror = () => {
          activeAudioRef.current = activeAudioRef.current.filter((a) => a !== audio)
        }

        await audio.play()

        // Set end time stop if specified
        const endTime = options?.endTime
        if (endTime && endTime > startTime) {
          const duration = (endTime - startTime) * 1000
          stopTimerRef.current = window.setTimeout(() => {
            audio.pause()
            activeAudioRef.current = activeAudioRef.current.filter((a) => a !== audio)
          }, duration)
        }
      } catch (error) {
        console.error('AudioEngine Error:', error)
      }
    },
    [settings.masterVolume, settings.masterMuted, stopAll]
  )

  return { playSound, stopAll }
}
