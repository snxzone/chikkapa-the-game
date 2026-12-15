import { heroes } from './avatar/wardrobe.ts'
import './style.css'
import { World, type View } from './world.ts'
import { wardrobe, type Look } from './avatar.ts'
import { course, Round, STEP, chapter, phrases, petals, type Helper, type Cue } from './carnival.ts'
import { audio } from './audio.ts'
import { invite, Party, safeLook, slots } from './party.ts'
import {
  closet,
  dialog,
  home,
  hud,
  hudUpdate,
  lobby,
  msg,
  popup,
  results,
  story,
  tools,
  ui,
} from './screen.ts'

const canvas = document.querySelector('canvas')!
const boot = document.querySelector<HTMLElement>('#boot')!
const storage = 'chikkapa.v1'
function read() {
  try {
    return JSON.parse(localStorage.getItem(storage) ?? '{}') ?? {}
  } catch {
    return {}
  }
}
const prefs = read()
let active = Number.isInteger(prefs.active) && heroes[prefs.active] ? Number(prefs.active) : 0
let looks = heroes.map((hero, i) => ({ ...safeLook(prefs.looks?.[i] ?? hero.look), hero: i }))
let look = looks[active]
let edits = looks.map((v) => ({ ...v }))
let editing = active
let draft = edits[editing],
  slot: keyof Look = 'hat'
let muted = prefs.muted === true
let best = Number.isInteger(prefs.best) ? prefs.best : 0
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify({ looks, active, muted, best }))
  } catch {
    toast('Saved for this visit only')
  }
}
audio.mute(muted)

let world: World
try {
  world = new World(canvas, look)
} catch (error) {
  boot.textContent = 'The island needs WebGL 2. Try Chrome with graphics acceleration on.'
  throw error
}
let helper: Helper = 'papa',
  index = 0,
  score = 0,
  total = 0
let view: View = 'home',
  overlay = ''
let round: Round | undefined
let reported = false,
  previous = 0,
  accumulator = 0,
  elapsed = 0,
  stamp = ''
let drawSum = 0,
  drawFrames = 0
const down = new Set<string>()
const party = new Party(
  (room, old) => {
    if (room.phase !== old?.phase) close()
    index = Math.max(0, room.round)
    if (room.phase === 'lobby') show('lobby')
    else if (room.phase === 'story') show('story')
    else if (room.phase === 'play') {
      if (old?.phase !== 'play') start()
      for (const [id, peer] of world.peers)
        if (!room.players.some((p) => p.id === id)) {
          peer.avatar.dispose()
          world.peers.delete(id)
        }
      stamp = ''
    } else {
      score = party.me!.score!
      total = party.me!.total
      finish()
    }
  },
  (rider, move) => {
    if (view === 'play') world.peer(rider.id, rider.look, move)
  },
  (inside) => {
    toHome()
    if (!inside) open('online')
    toast(
      inside ? 'Room closed. You can play again.' : 'Check the code. The room may be full or closed.',
    )
  },
)

let toastHandle = 0
function toast(text: string) {
  msg.textContent = text
  msg.className = ''
  void msg.offsetWidth
  msg.className = 'show'
  clearTimeout(toastHandle)
  toastHandle = window.setTimeout(() => (msg.className = ''), 1800)
}
function burst(x: number, y: number, count = 13) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let i = 0; i < count; i++) {
    const flake = document.createElement('span')
    flake.className = 'fx'
    const a = Math.random() * Math.PI * 2,
      r = (0.36 + 0.66 * Math.random()) * (count > 15 ? 420 : 80)
    flake.style.cssText =
      'left:' +
      x +
      'px;top:' +
      y +
      'px;--color:' +
      petals[i % 4] +
      ';--x:' +
      Math.sin(a) * r +
      'px;--y:' +
      (Math.cos(a) * r - 38) +
      'px'
    ui.append(flake)
    setTimeout(() => flake.remove(), 1010)
  }
}
function cue(c: Cue) {
  if (typeof c === 'number') audio.note(c)
  else audio.play(c)
  if (c === 'ring' && round?.perfect) toast('Right in the middle!')
  if (c === 'oops') {
    toast(round?.index === 1 ? 'Try the glowing number!' : 'Keep flying! More hoops ahead.')
  } else if (c !== 'jump' && round) {
    const [x, y] = world.project(round.x, round.y + (index === 2 ? 0 : 1), round.z)
    burst(x, y)
  }
}
let melody = 0
function listen() {
  if (!round || index !== 1) return
  const current = round
  const phrase = round.phrase,
    version = ++melody
  phrases[phrase].forEach((key, i) => {
    setTimeout(() => {
      if (round !== current || overlay || round.phrase !== phrase || melody !== version) return
      audio.note(key)
      document
        .querySelectorAll('.pad-numbers .number')
        [key]?.animate([{ scale: 1 }, { scale: 1.31 }, { scale: 1 }], 320)
    }, i * 420)
  })
}
function music() {
  audio.mode(
    overlay === 'pause' ? 'paused' : view === 'result' ? 'win' : view === 'play' ? 'play' : 'menu',
  )
}
function open(kind: string) {
  down.clear()
  overlay = kind
  dialog.innerHTML = popup(kind, party, world, looks, active)
  ui.inert = !!kind
  music()
}
function close() {
  if (overlay === 'pending' && !party.room) party.exit()
  open('')
}
function paint() {
  let body = ''
  switch (view) {
    case 'home':
      body = home()
      break
    case 'closet':
      body = closet(world, draft, slot, best > 0, edits, editing)
      break
    case 'story':
      body = story(world, index, helper, party)
      break
    case 'play':
      body = hud(round!, party)
      break
    case 'lobby':
      body = lobby(world, party)
      break
    case 'result':
      body = results(index, score, total, party, best)
      break
  }
  ui.innerHTML = tools(muted, view === 'play') + body
  stamp = ''
  if (round) hudUpdate(world, round, party)
}
function show(next: View) {
  down.clear()
  if (next !== 'play') round = undefined
  msg.className = ''
  view = next
  world.change(next, round)
  if (next === 'home') world.pair(looks[(active + 1) % looks.length])
  world.restoreBows(next === 'story' ? index : next === 'result' ? index + 1 : 3)
  music()
  paint()
}
function toHome() {
  party.exit()
  close()
  world.setLook(look)
  show('home')
}
function start() {
  reported = false
  round = new Round(index, helper, cue)
  accumulator = 0
  show('play')
  audio.play('go')
}
function finish() {
  if (index === chapter.length - 1) {
    best = Math.max(total, best)
    save()
  }
  show('result')
  audio.play('win')
  burst(innerWidth * 0.69, innerHeight * 0.44, 64)
}
function submit() {
  if (!round || reported) return
  reported = true
  score = round.score
  if (party.room) party.send('done', { score })
  else {
    total += score
    finish()
  }
}
function action(act: string) {
  const [key, value] = act.split(':')
  const i = Number(value)
  switch (key) {
    case 'sound':
      muted = !muted
      audio.mute(muted)
      save()
      document.querySelector('.tools')!.outerHTML = tools(muted, view === 'play')
      break
    case 'expand':
      void (
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
      ).catch(() => toast('Fullscreen unavailable'))
      break
    case 'help':
    case 'choose':
    case 'online':
    case 'pause':
      open(key)
      break
    case 'close':
      close()
      break
    case 'home':
    case 'cancel':
      toHome()
      break
    case 'hero':
      if (view === 'closet') {
        editing = i
        draft = edits[i]
        world.setLook(draft)
        world.yaw = 0
        paint()
      } else {
        active = i
        look = looks[i]
        world.setLook(look)
        world.pair(looks[(i + 1) % looks.length])
        save()
        open('choose')
      }
      break
    case 'original':
      draft = edits[editing] = { ...heroes[editing].look }
      world.setLook(draft)
      world.yaw = 0
      paint()
      break
    case 'closet':
      edits = looks.map((v) => ({ ...v }))
      editing = active
      draft = edits[editing]
      slot = 'hat'
      show('closet')
      break
    case 'tab':
      slot = value as keyof Look
      paint()
      break
    case 'wear':
      draft[slot] = i
      world.setLook(draft)
      world.yaw = 0
      if (slot === 'hair' && [0, 3, 4].includes(draft.hat)) toast('Choose No hat to show all your hair')
      paint()
      break
    case 'turn':
      world.yaw += Math.PI / 2
      break
    case 'shuffle':
      slots.forEach((s) => {
        const pick = Math.floor(Math.random() * wardrobe[s].length)
        draft[s] = s === 'hat' && pick === course.rewardHat && !best ? 0 : pick
      })
      world.setLook(draft)
      world.yaw = 0
      paint()
      break
    case 'save':
      looks = edits.map((v) => ({ ...v }))
      active = editing
      look = looks[active]
      save()
      show('home')
      break
    case 'solo':
      close()
      total = 0
      index = 0
      show('story')
      break
    case 'helper':
      helper = value as Helper
      paint()
      break
    case 'begin':
      if (party.room) party.send('ready')
      else start()
      break
    case 'retry':
      close()
      start()
      break
    case 'next':
      if (party.room) party.send('next')
      else {
        index = (index + 1) % chapter.length
        if (!index) total = 0
        show('story')
      }
      break
    case 'create':
    case 'join': {
      const code =
        key === 'create'
          ? invite()
          : document.querySelector<HTMLInputElement>('#invite')!.value.toUpperCase().replace(/[ -]/g, '')
      if (!/^[A-Z0-9]{10}$/.test(code)) return toast('Enter a 10-character room code')
      open('pending')
      party.connect(code, key === 'create', look)
      break
    }
    case 'copy':
      void navigator.clipboard?.writeText(party.code).then(
        () => toast('Room code copied'),
        () => toast(party.code),
      )
      break
    case 'start':
      party.send('start')
      break
    case 'flower':
      round?.flower(i)
      break
    case 'listen':
      listen()
      break
    case 'summon':
      round?.summon()
      break
    case 'jump':
      round?.jump()
      break
  }
  if (key !== 'sound' && !round) audio.play(['wear', 'shuffle', 'save'].includes(key) ? 'dress' : 'tap')
}

document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLButtonElement>('button[data-act]')
  if (el && !el.disabled) action(el.dataset.act!)
  else if (e.target === dialog) close()
})
document.addEventListener('pointerdown', () => audio.unlock(), { passive: true })
let touchX: number | undefined
canvas.onpointerdown = (e) => {
  if (overlay) return
  if (view === 'closet') {
    touchX = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  if (round) world.point(e.clientX, e.clientY)
}
canvas.onpointerup = canvas.onpointercancel = () => (touchX = undefined)
canvas.onpointermove = (e) => {
  if (overlay) return
  if (round) world.point(e.clientX, e.clientY, true)
  if (view === 'closet' && touchX !== undefined) {
    world.yaw += (e.clientX - touchX) * 0.015
    touchX = e.clientX
  }
}
window.addEventListener('keydown', (e) => {
  audio.unlock()
  if (e.code === 'Escape' && !e.repeat) {
    if (overlay) close()
    else if (round) open('pause')
    else if (view !== 'home' && !party.room) toHome()
    return
  }
  if (overlay) {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) action('join')
    return
  }
  if (!round) return
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
  if (e.repeat) return
  down.add(e.code)
  if (e.code === 'Space') round.jump()
  if (e.code === 'KeyF') round.summon()
  if (/^Digit[1-4]$/.test(e.code) && index === 1) round.flower(Number(e.key) - 1)
})
window.onkeyup = (e) => down.delete(e.code)
window.onblur = () => down.clear()
document.addEventListener('visibilitychange', () => {
  if (document.hidden && round && !party.room) open('pause')
  previous = performance.now()
})
window.onresize = () => {
  world.resize()
  stamp = ''
}
const axis = (a: string, b: string) => Number(down.has('Arrow' + a) || down.has('Key' + b))
function frame(ts: number) {
  const dt = Math.min(0.1, Math.max(0, (ts - previous) / 1000))
  previous = ts
  if (!overlay || party.room) {
    elapsed += dt
    if (round) {
      accumulator += dt
      const dx = axis('Right', 'D') - axis('Left', 'A'),
        dz = axis('Down', 'S') - axis('Up', 'W')
      while (accumulator >= STEP) {
        round.step(dx, dz)
        accumulator -= STEP
      }
      if (party.room && !reported) party.report(round.snapshot(), ts)
      const next = [
        round.n,
        Math.ceil(round.active),
        Math.ceil(round.cooldown),
        ...[...world.peers.values()].map((p) => p.move.n),
      ].join(',')
      if (stamp !== next) {
        hudUpdate(world, round, party)
        stamp = next
      }
      if (round.finished) submit()
    }
  }
  if (!document.hidden) {
    world.render(elapsed)
    if (dt > 0 && !overlay) {
      drawSum += dt
      if (++drawFrames === 90) {
        if (drawSum > 2.55 && world.factor > 0.65) {
          world.factor = Math.max(0.65, world.factor * 0.82)
          world.resize()
        }
        drawFrames = drawSum = 0
      }
    }
  }
  requestAnimationFrame(frame)
}
canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault()
  toast('Restoring the island…')
})
canvas.addEventListener('webglcontextrestored', () => world.resize())
show('home')
world.render(0)
boot.remove()
requestAnimationFrame(frame)
