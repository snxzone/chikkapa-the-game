// All audio is generated locally. Keys are semitones from D4. Each row is
// a bar of eighth notes, with '-' giving the previous note room to breathe.
const tune = [
  '3-5-6-53',
  '2--1----',
  '0-2-3--1',
  '2-------',
  '3-56--53',
  '2--35---',
  '3-2-1--2',
  '0-------',
  '5--65-3-',
  '2---1-0-',
  '1-235--3',
  '2-------',
  '0-1-2--3',
  '5---3-2-',
  '1--320-1',
  '0-------',
]
const scale = [0, 2, 4, 7, 9, 12, 14]
const bass = [-12, -12, -17, -12, -15, -17, -17, -12, -15, -17, -10, -12, -12, -15, -17, -12]
const pitch = (key: number) => 293.665 * 2 ** (key / 12)

type Mode = 'menu' | 'play' | 'paused' | 'win' | 'quest'
type Cue =
  | 'tap'
  | 'jump'
  | 'star'
  | 'oops'
  | 'summon'
  | 'win'
  | 'dress'
  | 'go'
  | 'ring'
  | 'impact'
  | 'thud'
  | 'spell'
  | 'divine'

function mixer(ctx: AudioContext) {
  const master = ctx.createGain()
  master.connect(ctx.destination)
  const music = ctx.createGain()
  music.connect(master)
  let mode: Mode = 'menu'
  let muted = false
  let step = 0
  let next = 0
  let timer: number | undefined
  let lastTap = -1

  function tone(
    bus: GainNode,
    time: number,
    hz: number,
    length: number,
    volume: number,
    end = hz,
    shape: OscillatorType = 'sine',
    attack = 0.007,
  ) {
    const source = ctx.createOscillator()
    source.type = shape
    source.frequency.setValueAtTime(hz, time)
    if (hz !== end) source.frequency.exponentialRampToValueAtTime(end, time + length * 0.78)
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0, time)
    amp.gain.linearRampToValueAtTime(volume, time + attack)
    amp.gain.exponentialRampToValueAtTime(0.0001, time + length)
    source.connect(amp).connect(bus)
    source.start(time)
    source.stop(time + length + 0.01)
  }

  function mallet(bus: GainNode, t: number, key: number, volume: number) {
    const hz = pitch(key)
    tone(bus, t, hz, 0.65, volume)
    tone(bus, t, hz * 3.99, 0.12, volume * 0.12, hz * 3.99, 'sine', 0.003)
  }

  function flute(t: number, key: number, length: number) {
    const hz = pitch(key)
    tone(music, t, hz * 0.998, length, 0.064, hz * 1.005, 'sine', 0.07)
    tone(music, t, hz * 2, length * 0.76, 0.009, hz * 2.01, 'triangle', 0.06)
  }

  // Keep the beat on the audio clock. The timer only fills a small buffer
  // ahead, so a slow frame cannot bunch notes together or delay jump sounds.
  function schedule() {
    const now = ctx.currentTime
    const tick = 30 / (mode === 'play' ? 121 : mode === 'quest' ? 91 : 106)
    if (next < now) next = now + 0.035
    while (next < now + 0.2) {
      const bar = Math.floor(step / 8) % tune.length
      const slot = step % 8
      const t = next + (slot % 2 ? 0.03 : 0)
      const root = mode === 'quest' ? (bar % 4 === 3 ? -17 : -12) : bass[bar]
      const part = tune[bar]
      const rest = step % 256 >= 192
      const lead = part[slot]
      if (slot === 0 || (slot === 4 && bar % 4 !== 3)) {
        const hz = pitch(root + (slot ? 7 : 0))
        tone(music, t, hz, 0.81, 0.106, hz, 'triangle')
        tone(music, t, 128, 0.24, 0.054, 62)
      }
      if (slot === 3 || slot === 6) {
        mallet(music, t, slot === 3 ? 7 : 4, 0.022)
      }
      if (!rest && lead !== '-') {
        const key = (mode === 'quest' ? [0, 3, 5, 7, 10, 12, 15] : scale)[Number(lead)]
        if (mode === 'quest' || (bar + Math.floor(step / 128) * 2) % 4 >= 2) {
          const held = part[slot + 1] === '-' ? 3.3 : 1.75
          flute(t, key, tick * held)
        } else {
          mallet(music, t, key, 0.076)
        }
      }
      if (mode === 'play' && (slot === 2 || slot === 6)) {
        tone(music, t, 413, 0.086, 0.024, 291, 'triangle')
      }
      step = (step + 1) % 256
      next += tick
    }
  }

  function fade(bus: GainNode, volume: number, seconds: number) {
    bus.gain.cancelScheduledValues(ctx.currentTime)
    bus.gain.setTargetAtTime(volume, ctx.currentTime, seconds)
  }

  function update() {
    const audible = !muted && !document.hidden
    const active = audible && mode !== 'paused'
    fade(master, audible ? 0.88 : 0, 0.01)
    fade(music, active ? (mode === 'play' ? 0.55 : 0.78) : 0, 0.04)
    if (active && timer === undefined) {
      schedule()
      timer = window.setInterval(schedule, 80)
    } else if (!active && timer !== undefined) {
      window.clearInterval(timer)
      timer = undefined
    }
  }

  function duck(seconds: number) {
    fade(music, 0.08, 0.015)
    if (mode !== 'paused') {
      music.gain.setTargetAtTime(mode === 'play' ? 0.55 : 0.78, ctx.currentTime + seconds, 0.12)
    }
  }

  document.addEventListener('visibilitychange', update)
  return {
    ctx,
    set(nextMode: Mode, silent: boolean) {
      mode = nextMode
      muted = silent
      update()
    },
    discovery(total: number) {
      if (muted || document.hidden || mode === 'paused') return
      // Each new bell adds a note. Finding the last one plays the whole tune.
      const phrase = [0, 3, 5, 7, 10, 7, 12]
      const part = total === phrase.length ? phrase : phrase.slice(Math.max(0, total - 2), total)
      duck(part.length * 0.17 + 0.3)
      part.forEach((key, i) => mallet(master, ctx.currentTime + i * 0.17, key, 0.18))
    },
    note(index: number) {
      if (muted || document.hidden || mode === 'paused') return
      duck(1.2)
      mallet(master, ctx.currentTime, [0, 4, 7, 12][index] ?? 0, 0.21)
    },
    play(cue: Cue) {
      if (muted || document.hidden) return
      const now = ctx.currentTime
      const chime = (keys: number[], spacing: number) =>
        keys.forEach((key, i) => mallet(master, now + i * spacing, key, 0.14))
      switch (cue) {
        case 'thud':
          tone(master, now, 141, 0.36, 0.112, 52)
          break
        case 'impact':
          tone(master, now, 755, 0.19, 0.082, 206, 'triangle')
          mallet(master, now + 0.04, 12, 0.074)
          break
        case 'divine':
        case 'spell':
          duck(cue === 'divine' ? 1.65 : 0.4)
          chime(cue === 'divine' ? [0, 7, 12, 14, 19, 24, 26, 31] : [7, 14, 19], 0.058)
          tone(master, now, 76, 1.35, 0.18, 152, 'triangle')
          if (cue === 'divine')
            for (const key of [-24, -17, -12, 0, 7])
              tone(master, now + 0.26, pitch(key), 2.8, 0.069, pitch(key) * 1.003, 'sine', 0.31)
          break
        case 'tap':
          if (now - lastTap > 0.04) tone(master, now, 520, 0.085, 0.09, 730)
          lastTap = now
          break
        case 'jump':
          tone(master, now, 299, 0.26, 0.13, 810, 'triangle')
          break
        case 'oops':
          tone(master, now, 234, 0.4, 0.12, 146)
          break
        case 'star':
          chime([12, 19], 0.079)
          break
        case 'dress':
          chime([7, 14], 0.056)
          break
        case 'ring':
          chime([4, 7, 12], 0.06)
          break
        case 'go':
          chime([0, 7, 12], 0.11)
          break
        case 'summon':
          duck(0.65)
          chime([0, 4, 7, 12, 16, 19], 0.077)
          tone(master, now, 147, 1.2, 0.082, 293, 'sine', 0.12)
          break
        case 'win':
          duck(1.95)
          chime([0, 4, 7, 12, 16, 14, 19], 0.14)
          for (const key of [0, 7, 12, 16]) mallet(master, now + 1.18, key, 0.097)
          break
      }
    },
  }
}

let session: ReturnType<typeof mixer> | undefined
let mode: Mode = 'menu'
let muted = false
let unavailable = false
let interacted = false

export const audio = {
  unlock() {
    interacted = true
    if (unavailable || muted) return
    if (!session) {
      try {
        session = mixer(new AudioContext({ latencyHint: 'interactive' }))
        session.set(mode, muted)
      } catch {
        unavailable = true // The game is still playable in browsers without audio.
        return
      }
    }
    if (session.ctx.state !== 'running') void session.ctx.resume().catch(() => {})
  },
  mute(silent: boolean) {
    muted = silent
    if (interacted && !muted) this.unlock()
    session?.set(mode, muted)
  },
  mode(next: Mode) {
    if (mode === next) return
    mode = next
    session?.set(mode, muted)
  },
  play(cue: Cue) {
    session?.play(cue)
  },
  discovery(total: number) {
    session?.discovery(total)
  },
  note(index: number) {
    session?.note(index)
  },
}
