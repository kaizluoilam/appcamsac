// generate-sounds.cjs
// Generates placeholder WAV files for ChargeSound Pro default presets
// Run with: node scripts/generate-sounds.cjs

const fs = require('fs')
const path = require('path')

const SAMPLE_RATE = 44100
const DURATION_SEC = 0.8

function createWavBuffer(samples) {
  const numSamples = samples.length
  const byteRate = SAMPLE_RATE * 2 // 16-bit mono
  const dataSize = numSamples * 2
  const buffer = Buffer.alloc(44 + dataSize)

  // RIFF header
  buffer.write('RIFF', 0)
  buffer.writeUInt32LE(36 + dataSize, 4)
  buffer.write('WAVE', 8)

  // fmt chunk
  buffer.write('fmt ', 12)
  buffer.writeUInt32LE(16, 16) // chunk size
  buffer.writeUInt16LE(1, 20) // PCM
  buffer.writeUInt16LE(1, 22) // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24)
  buffer.writeUInt32LE(byteRate, 28)
  buffer.writeUInt16LE(2, 32) // block align
  buffer.writeUInt16LE(16, 34) // bits per sample

  // data chunk
  buffer.write('data', 36)
  buffer.writeUInt32LE(dataSize, 40)

  for (let i = 0; i < numSamples; i++) {
    const val = Math.max(-1, Math.min(1, samples[i]))
    buffer.writeInt16LE(Math.round(val * 32767), 44 + i * 2)
  }

  return buffer
}

function generateChime() {
  const numSamples = Math.floor(SAMPLE_RATE * 1.0)
  const samples = new Float32Array(numSamples)
  const freqs = [880, 1100, 1320]
  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE
    const env = Math.exp(-t * 4) * 0.5
    let val = 0
    for (const f of freqs) {
      val += Math.sin(2 * Math.PI * f * t)
    }
    samples[i] = (val / freqs.length) * env
  }
  return samples
}

function generateScifi() {
  const numSamples = Math.floor(SAMPLE_RATE * 1.2)
  const samples = new Float32Array(numSamples)
  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE
    const freq = 200 + 800 * t // rising frequency
    const env = Math.exp(-t * 2) * 0.6
    samples[i] = Math.sin(2 * Math.PI * freq * t) * env +
                 Math.sin(2 * Math.PI * freq * 1.5 * t) * env * 0.3
  }
  return samples
}

function generateCash() {
  const numSamples = Math.floor(SAMPLE_RATE * 0.6)
  const samples = new Float32Array(numSamples)
  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE
    const env1 = t < 0.05 ? t / 0.05 : Math.exp(-(t - 0.05) * 12)
    const env2 = t > 0.15 && t < 0.2 ? (t - 0.15) / 0.05 : t >= 0.2 ? Math.exp(-(t - 0.2) * 10) : 0
    samples[i] = (Math.sin(2 * Math.PI * 2000 * t) * env1 * 0.4) +
                 (Math.sin(2 * Math.PI * 2500 * t) * env2 * 0.4) +
                 ((Math.random() * 2 - 1) * env1 * 0.15)
  }
  return samples
}

function generateCoin() {
  const numSamples = Math.floor(SAMPLE_RATE * 0.5)
  const samples = new Float32Array(numSamples)
  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE
    const env = Math.exp(-t * 8) * 0.6
    const freq = 1800 - 200 * t
    samples[i] = (Math.sin(2 * Math.PI * freq * t) + Math.sin(2 * Math.PI * freq * 2 * t) * 0.3) * env
  }
  return samples
}

function generateGentle() {
  const numSamples = Math.floor(SAMPLE_RATE * 1.5)
  const samples = new Float32Array(numSamples)
  for (let i = 0; i < numSamples; i++) {
    const t = i / SAMPLE_RATE
    const env = Math.sin(Math.PI * t / 1.5) * Math.exp(-t * 1.5) * 0.4
    samples[i] = Math.sin(2 * Math.PI * 523 * t) * env +
                 Math.sin(2 * Math.PI * 659 * t) * env * 0.5 +
                 Math.sin(2 * Math.PI * 784 * t) * env * 0.3
  }
  return samples
}

// Generate and save
const outDir = path.join(__dirname, '..', 'resources', 'sounds')
fs.mkdirSync(outDir, { recursive: true })

const sounds = {
  'chime.wav': generateChime(),
  'scifi.wav': generateScifi(),
  'cash.wav': generateCash(),
  'coin.wav': generateCoin(),
  'gentle.wav': generateGentle()
}

for (const [name, samples] of Object.entries(sounds)) {
  const wavBuffer = createWavBuffer(samples)
  fs.writeFileSync(path.join(outDir, name), wavBuffer)
  console.log(`Generated: ${name} (${wavBuffer.length} bytes)`)
}

console.log(`\nAll sounds generated in: ${outDir}`)
