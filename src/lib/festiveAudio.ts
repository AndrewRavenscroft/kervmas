export type MelodyId = 'silentNight' | 'jingleBells'

type Note = [pitch: number, duration: number]

const melodies: Record<MelodyId, { unit: number; notes: Note[] }> = {
  silentNight: {
    unit: 0.3,
    notes: [
      [67, 3], [69, 1], [67, 2], [64, 6], [67, 3], [69, 1], [67, 2], [64, 6],
      [74, 4], [74, 2], [71, 6], [72, 4], [72, 2], [67, 6],
      [69, 4], [69, 2], [72, 3], [71, 1], [69, 2], [67, 3], [69, 1], [67, 2], [64, 6],
      [69, 4], [69, 2], [72, 3], [71, 1], [69, 2], [67, 3], [69, 1], [67, 2], [64, 6],
      [74, 4], [74, 2], [77, 3], [74, 1], [71, 2], [72, 6], [76, 6],
      [72, 3], [67, 1], [64, 2], [67, 3], [65, 1], [62, 2], [60, 6],
    ],
  },
  jingleBells: {
    unit: 0.36,
    notes: [
      [67, 1], [76, 1], [74, 1], [72, 1], [67, 3], [67, 0.5], [67, 0.5],
      [67, 1], [76, 1], [74, 1], [72, 1], [69, 4],
      [69, 1], [77, 1], [76, 1], [74, 1], [71, 3], [0, 0.5], [71, 0.5],
      [79, 1], [79, 1], [77, 1], [74, 1], [76, 3], [0, 0.5], [67, 0.5],
      [67, 1], [76, 1], [74, 1], [72, 1], [67, 3], [0, 0.5], [67, 0.5],
      [67, 1], [76, 1], [74, 1], [72, 1], [69, 3], [0, 0.5], [69, 0.5],
      [69, 1], [77, 1], [76, 1], [74, 1], [79, 1], [79, 1], [79, 1], [79, 1],
      [81, 1], [79, 1], [77, 1], [74, 1], [72, 2], [79, 2],
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
      [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
      [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
      [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5],
      [79, 1], [79, 1], [77, 1], [74, 1], [72, 2], [0, 2],
    ],
  },
}

export function startFestiveAudio(context: AudioContext, melody: MelodyId, onEnded: () => void): () => void {
  const { unit, notes } = melodies[melody]
  let time = context.currentTime + 0.05
  for (const [pitch, duration] of notes) {
    const length = duration * unit
    if (pitch) {
      const oscillator = context.createOscillator()
      const volume = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(440 * 2 ** ((pitch - 69) / 12), time)
      volume.gain.setValueAtTime(0.0001, time)
      volume.gain.exponentialRampToValueAtTime(0.09, time + 0.03)
      volume.gain.exponentialRampToValueAtTime(0.0001, time + length * 0.85)
      oscillator.connect(volume)
      volume.connect(context.destination)
      oscillator.start(time)
      oscillator.stop(time + length)
    }
    time += length
  }
  const timer = window.setTimeout(onEnded, Math.max(0, (time - context.currentTime) * 1000))
  return () => window.clearTimeout(timer)
}
