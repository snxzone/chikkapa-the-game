import { skyHat, allBells } from './vale/terrain.ts'
import { heroes } from './avatar/wardrobe.ts'
import './style.css'
import './journey/theme.css'
import './vale/style.css'
import { mapPanel } from './vale/map.ts'
import { Quest, readBook, type Event as QuestEvent } from './journey/quest.ts'
import { realms } from './journey/realms.ts'
import { Stage } from './journey/stage.ts'
import { Controller } from './journey/controller.ts'
import { atlas, ending, gifts, home, rest, reveal, status, update } from './journey/screens.ts'
import { World, type View } from './world.ts'
import { wardrobe, type Look } from './avatar.ts'
import { course, Round, STEP, chapter, phrases, petals, type Helper, type Cue } from './carnival.ts'
import { audio } from './audio.ts'
import { invite, Party, safeLook, slots } from './party.ts'
import {
  closet,
  dialog,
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
const book = readBook(prefs.book)
let chapterId = Math.max(
  0,
  realms.findIndex((r) => r.id === prefs.realm),
)
let blessing = prefs.blessing === 1 ? 1 : 0
let kin: Helper = prefs.kin === 'mama' || prefs.kin === 'papa' ? prefs.kin : 'nani'
let quest: Quest | undefined
let stage: Stage | undefined
function selectStage(i: number) {
  if (stage?.index === i) return
  stage?.dispose()
  stage = new Stage(realms[i], i)
}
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
    localStorage.setItem(
      storage,
      JSON.stringify({ looks, active, muted, best, book, realm: realms[chapterId].id, blessing, kin }),
    )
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
const pad = new Controller()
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
  toastHandle = window.setTimeout(() => (msg.className = ''), view === 'quest' ? 2700 : 1800)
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
    overlay === 'pause'
      ? 'paused'
      : view === 'result' || view === 'ending'
        ? 'win'
        : view === 'quest'
          ? 'quest'
          : view === 'play'
            ? 'play'
            : 'menu',
  )
}
function open(kind: string) {
  down.clear()
  ui.classList.remove('hidden-hud')
  overlay = kind
  dialog.innerHTML =
    kind === 'map' && quest?.roam
      ? mapPanel(quest)
      : kind === 'gifts'
        ? gifts(world, blessing, kin)
        : kind === 'pause' && quest
          ? rest(quest)
          : popup(kind, party, world, looks, active)
  ui.inert = !!kind
  music()
}
function close() {
  if (overlay === 'pending' && !party.room) party.exit()
  open('')
}
function unlocked(i: number) {
  if (i === skyHat) return book.marigold.bells === allBells
  if (i === course.rewardHat) return best > 0
  const source = realms.find((r) => r.hat === i)
  return !source || book[source.id].won
}
function questCue(e: QuestEvent) {
  if (!quest || !stage) return
  stage.event(e, quest)
  const effect = e.effect
  if (effect === 'rise' || effect === 'ice') {
    reveal(quest)
    audio.play('divine')
  } else if (effect === 'bell') audio.note(e.note! - 1)
  else if (effect === 'win' && quest.roam && e.note) audio.discovery(e.note)
  else if (effect !== 'hint')
    audio.play(
      effect === 'win'
        ? 'ring'
        : effect === 'jump'
          ? 'jump'
          : effect === 'hurt'
            ? 'oops'
            : effect === 'call'
              ? 'summon'
              : effect === 'spark'
                ? 'impact'
                : effect === 'danger'
                  ? 'thud'
                  : effect === 'bloom' || effect === 'storm'
                    ? 'spell'
                    : 'star',
    )
  if (e.text && effect !== 'rise' && effect !== 'ice') toast(e.text)
  if (effect === 'loot' || effect === 'win' || effect === 'spark') {
    const p = stage.project(e, 1)
    if (p.visible) burst(p.x, p.y, effect === 'spark' ? 5 : 13)
  }
}
const playing = () => view === 'play' || view === 'quest'
function paint() {
  let body = ''
  switch (view) {
    case 'home':
      body = home(book)
      break
    case 'atlas':
      body = atlas(world, looks, active, chapterId, book)
      break
    case 'quest':
      body = status(quest!, world, look)
      break
    case 'ending':
      body = ending(quest!, book, world, look)
      break
    case 'closet':
      body = closet(world, draft, slot, unlocked, edits, editing)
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
  ui.classList.remove('hidden-hud')
  ui.innerHTML = tools(muted, playing()) + body
  stamp = ''
  if (round) hudUpdate(world, round, party)
}
function show(next: View) {
  down.clear()
  if (next !== 'play') round = undefined
  msg.className = ''
  view = next
  document.body.dataset.view = view
  if (next !== 'quest' && next !== 'ending') quest = undefined
  if (['home', 'closet', 'atlas', 'quest', 'ending'].includes(next))
    selectStage(next === 'home' || quest?.roam ? 0 : chapterId)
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
    case 'realm':
      chapterId = i
      save()
    // Fall through to refresh the live landscape preview.
    case 'atlas':
      close()
      show('atlas')
      break
    case 'gifts':
      open('gifts')
      break
    case 'god':
      blessing = i
      open('gifts')
      break
    case 'kin':
      kin = value as Helper
      open('gifts')
      break
    case 'roam':
      close()
      quest = new Quest(0, active, blessing, kin, book, questCue, save, true)
      accumulator = 0
      show('quest')
      audio.play('go')
      break
    case 'map':
      if (quest?.roam) open('map')
      break
    case 'soar':
      quest?.soar()
      break
    case 'dusk':
      if (quest?.roam) quest.evening = !quest.evening
      break
    case 'visit':
      close()
      quest?.visit(i)
      break
    case 'depart':
      close()
      save()
      quest = new Quest(chapterId, active, blessing, kin, book, questCue, save)
      accumulator = 0

      show('quest')
      audio.play('go')
      break
    case 'call':
      quest?.summon()
      break
    case 'guide':
      if (quest?.roam) {
        quest.visit(quest.target)
        break
      }
      if (quest) {
        quest.go(quest.goal, !!quest.enemies.length)
        stage!.pitch = stage!.angle = 0
      }
      break
    case 'center':
      if (stage) stage.angle = stage.pitch = stage.zoom = 0
      break
    case 'fire':
      if (quest?.roam) action('soar')
      else quest?.fire()
      break
    case 'magic':
      if (quest?.roam) action('map')
      else quest?.spell()
      break
    case 'rise':
      quest?.spell(true)
      break
    case 'leap':
      quest?.jump()
      break
    case 'bell':
      quest?.ring(i)
      break
    case 'sound':
      muted = !muted
      audio.mute(muted)
      save()
      document.querySelector('.tools')!.outerHTML = tools(muted, playing())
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
        save()
        if (view === 'atlas') paint()
        else {
          world.pair(looks[(i + 1) % looks.length])
          open('choose')
        }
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
      if (view === 'ending' && quest) {
        draft.hat = quest.realm.hat
        world.setLook(draft)
      }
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
        draft[s] = s === 'hat' && !unlocked(pick) ? 0 : pick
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
  if (key !== 'sound' && !round && !quest)
    audio.play(['wear', 'shuffle', 'save'].includes(key) ? 'dress' : 'tap')
}

document.addEventListener('click', (e) => {
  const el = (e.target as Element).closest<HTMLButtonElement>('button[data-act]')
  if (el && !el.disabled) action(el.dataset.act!)
  else if (e.target === dialog) close()
})
document.addEventListener('pointerdown', () => audio.unlock(), { passive: true })
let tap: { x: number; z: number } | undefined
let touchY = 0
let touchX: number | undefined
canvas.oncontextmenu = (e) => e.preventDefault()
canvas.onwheel = (e) => {
  if (view !== 'quest' || overlay || !stage) return
  e.preventDefault()
  stage.zoom = Math.max(-1.4, Math.min(3, stage.zoom + 0.004 * e.deltaY))
}
canvas.onpointerdown = (e) => {
  if (overlay) return
  const pan = view === 'quest' && quest?.roam && e.pointerType === 'touch'
  if (pan) tap = { x: e.clientX, z: e.clientY }
  else if (view === 'quest' && quest && e.button === 0) stage!.point(quest, e.clientX, e.clientY)
  if (view === 'closet' || (view === 'quest' && e.button === 2) || pan) {
    touchX = e.clientX
    touchY = e.clientY
    canvas.setPointerCapture(e.pointerId)
  }
  if (round) world.point(e.clientX, e.clientY)
}
canvas.onpointerup = canvas.onpointercancel = (e) => {
  if (tap && e.type === 'pointerup' && !overlay && quest?.roam) stage!.point(quest, tap.x, tap.z)
  touchX = undefined
  tap = undefined
}
canvas.onpointermove = (e) => {
  if (overlay) return
  if (round) world.point(e.clientX, e.clientY, true)
  if (touchX !== undefined) {
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.z) < 8) return
    tap = undefined
    if (view === 'closet') world.yaw += (e.clientX - touchX) * 0.015
    if (view === 'quest') {
      stage!.angle -= (e.clientX - touchX) * 0.008
      if (stage!.index === 0)
        stage!.pitch = Math.max(-0.39, Math.min(0.97, stage!.pitch + (e.clientY - touchY) * 0.005))
      touchY = e.clientY
    }
    touchX = e.clientX
  }
}
function back() {
  if (overlay) close()
  else if (round || view === 'quest') open('pause')
  else if (view !== 'home' && !party.room) toHome()
}
window.addEventListener('keydown', (e) => {
  audio.unlock()
  if (e.code === 'Escape' && !e.repeat) {
    back()
    return
  }
  if (e.code === 'KeyM' && quest?.roam && !e.repeat && (!overlay || overlay === 'map')) {
    open(overlay ? '' : 'map')
    return
  }
  if (overlay) {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement) action('join')
    return
  }
  if (view === 'quest' && quest) {
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault()
    if (e.repeat) return
    down.add(e.code)
    if (e.code === 'Space') quest.jump()
    if (e.code === 'KeyJ' && !quest.roam) quest.fire()
    if (e.code === 'KeyE') quest.spell()
    if (e.code === 'KeyR') quest.spell(true)
    if (e.code === 'KeyF') quest.summon()
    if (e.code === 'KeyG') action('soar')
    if (e.code === 'KeyT') action('dusk')
    if (e.code === 'KeyH' && quest.roam) ui.classList.toggle('hidden-hud')
    if (e.code === 'KeyC') action('center')
    if (/^Digit[1-3]$/.test(e.code)) quest.ring(Number(e.key))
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
  if (document.hidden && playing() && !party.room) open('pause')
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
  pad.read(view === 'quest' && !overlay, !party.room && view !== 'play', action, back)
  if (!overlay || party.room) {
    elapsed += dt
    if (view === 'quest' && quest && stage) {
      accumulator += dt
      const x = axis('Right', 'D') - axis('Left', 'A') || pad.x,
        z = axis('Down', 'S') - axis('Up', 'W') || pad.z
      stage.angle -= pad.turn * dt * 2.7
      const c = Math.cos(stage.angle),
        s = Math.sin(stage.angle)
      while (accumulator >= STEP) {
        quest.step(x * c + z * s, z * c - x * s, !quest.roam && (down.has('KeyJ') || pad.firing))
        accumulator -= STEP
      }
      if (quest.finished) {
        show('ending')
        audio.play('win')
        burst(innerWidth * 0.7, innerHeight * 0.38, 60)
      }
    } else if (round) {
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
    draw()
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
function draw() {
  if (stage && ['home', 'closet', 'atlas', 'quest', 'ending'].includes(view)) {
    stage.render(world, elapsed, view === 'quest' ? quest : undefined)
    if (view === 'quest' && quest) update(quest, stage)
  } else world.render(elapsed)
}
show('home')
draw()
boot.remove()
requestAnimationFrame(frame)
