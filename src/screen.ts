import { heroes } from './avatar/wardrobe.ts'
import { icon, bows } from './art.ts'
import { helperLooks, wardrobe, type Look } from './avatar.ts'
import { helpers, chapter, type Helper, type Round, petals, phrases } from './carnival.ts'
import { players, slots, type Party } from './party.ts'
import type { World } from './world.ts'

export const ui = document.querySelector<HTMLElement>('#ui')!
export const dialog = document.querySelector<HTMLElement>('#dialog')!
export const msg = document.querySelector<HTMLElement>('#message')!
export const btn = (act: string, label: string, i = '', color = 'sun', disabled = false) =>
  `<button data-act="${act}" class="btn ${color}" ${disabled ? 'disabled' : ''}>${i ? icon(i) : ''}${label}</button>`
export const circle = (act: string, label: string, i = act) =>
  `<button data-act="${act}" class="circle" title="${label}" aria-label="${label}">${icon(i)}</button>`
const back = (act = 'home') => '<div class="back">' + circle(act, 'Go back', 'back') + '</div>'
const help = `<p><strong>Explore the vale</strong> · Find seven bells. M opens the map, G flies and T brings sunset. Right-drag to look around.</p><p><strong>The Sky Thread</strong> · Click the gold arrow to travel. Tap a shadow to keep firing sparks. Red circles mean jump or move!</p>
<p>Use WASD or arrows to move, Space to jump and J for Spark. E spends one blue charge. R calls a blessing with all three. F brings family help. Drag with the right mouse button to look around. C faces the path.</p>
<p><strong>Kite Carnival</strong> · Click stars and flowers, then point to fly. F calls a helper. Play alone or race in a local room.</p>`
export function tools(muted: boolean, playing = false) {
  return (
    '<div class="tools">' +
    (playing ? '' : circle('help', 'How to play')) +
    circle('sound', muted ? 'Turn sound on' : 'Mute sound', muted ? 'muted' : 'sound') +
    (playing
      ? circle('pause', 'Pause')
      : document.fullscreenEnabled
        ? circle('expand', 'Toggle fullscreen')
        : '') +
    '</div>'
  )
}
export const modal = (title: string, body: string) =>
  `<section role="dialog" aria-modal="true" aria-label="${title}" class="modal"><button class="dismiss" data-act="close" aria-label="Close">${icon('close')}</button><h2>${title}</h2>${body}</section>`
export const connected =
  location.protocol !== 'file:' && !(import.meta.env.DEV || location.port === '4187')
export function selector(world: World, looks: Look[], active: number) {
  return (
    '<div class="pick">' +
    looks
      .map(
        (v, i) =>
          `<button class="item" data-act="hero:${i}" aria-pressed="${active === i}"><img src="${world.photo(v)}" alt="">${heroes[i].name}</button>`,
      )
      .join('') +
    '</div>'
  )
}
export function popup(kind: string, party: Party, world: World, looks: Look[], active: number) {
  if (kind === 'help') return modal('How to play', help + btn('close', 'Got it', 'ok'))
  if (kind === 'pause')
    return modal(
      party.room ? 'Race menu' : 'Paused',
      (party.room ? '<p>The race keeps going for everyone.</p>' : '') +
        btn('close', 'Keep playing', 'play') +
        (party.room ? '' : btn('retry', 'Try again', 'retry', 'violet')) +
        btn('home', party.room ? 'Leave room' : 'End adventure', 'home', 'plain'),
    )
  if (kind === 'choose')
    return modal(
      'Pick your hero',
      selector(world, looks, active) +
        btn('solo', 'Just me', 'person') +
        btn('online', 'With cousins', 'people', 'violet'),
    )
  if (kind === 'online' && !connected)
    return modal(
      'With cousins',
      '<p>This copy is for solo play. Open the local room server to test multiplayer on this Mac.</p><p class="small">Run npm run dev:rooms after building, then open http://127.0.0.1:8787 in two browser windows.</p>' +
        btn('solo', 'Play solo', 'play'),
    )
  if (kind === 'online')
    return modal(
      'With cousins',
      btn('create', 'Create room', 'people') +
        '<p>Or enter your invitation code</p><input id="invite" aria-label="Invitation code" placeholder="Room code" maxlength="12" spellcheck="false" autocomplete="off">' +
        btn('join', 'Join room', 'play', 'violet'),
    )
  if (kind === 'pending') return modal('Connecting…', '<p>Looking for your room.</p>')
  return ''
}
export const titles: Record<keyof Look, string> = {
  skin: 'Skin',
  hair: 'Hair',
  hat: 'Hats',
  outfit: 'Clothes',
  gloves: 'Gloves',
  shoes: 'Shoes',
}
export function closet(
  world: World,
  look: Look,
  key: keyof Look,
  unlocked: (index: number) => boolean,
  looks: Look[],
  active: number,
) {
  const tabs = slots
    .map(
      (k) => `<button class="tab" data-act="tab:${k}" aria-pressed="${k === key}">${titles[k]}</button>`,
    )
    .join('')
  const items = wardrobe[key]
    .map(({ name, color }, i) => {
      if (key === 'hat' && !unlocked(i)) return ''
      const model = { ...look, [key]: i }
      if (key === 'hair') model.hat = 1
      const crop =
        key === 'shoes'
          ? 'feet'
          : key === 'gloves'
            ? 'hands'
            : key === 'outfit'
              ? 'body'
              : key === 'hair'
                ? 'hair'
                : 'head'
      const pic =
        key === 'skin'
          ? `<span class="swatch" style="background:${color}"></span>`
          : `<img alt="" src="${world.photo(model, crop)}">`
      return `<button data-act="wear:${i}" aria-pressed="${i === look[key]}" class="item">${pic}${name}</button>`
    })
    .join('')
  return `<section class="panel dressing"><div class="spread"><h2>Wardrobe</h2>${circle('cancel', 'Cancel', 'close')}</div>
  <div class="profile">${selector(world, looks, active)}<button data-act="original" class="tag" title="Restore this hero’s starting look">${icon('retry')}Original</button></div>
  <div class="tabs">${tabs}</div><div class="items ${(key === 'hat' && wardrobe.hat.filter((_, i) => unlocked(i)).length > 8) || key === 'hair' ? 'earned' : ''}">${items}</div>
  <div class="spread">${btn('shuffle', 'Mix it up', 'random', 'violet')}${btn('save', 'Save', 'ok')}</div></section><div class="turn">${circle('turn', 'Turn around', 'retry')}<span>Drag to spin</span></div>`
}
export function story(world: World, index: number, helper: Helper, party: Party) {
  const c = chapter[index]
  const ready = !!party.me?.ready
  const choices = (Object.keys(helpers) as Helper[])
    .map(
      (h) =>
        `<button data-act="helper:${h}" class="item" aria-pressed="${helper === h}" ${ready ? 'disabled' : ''}><img src="${world.photo(helperLooks[h])}" alt="">${helpers[h].name}</button>`,
    )
    .join('')
  return (
    (party.room ? '' : back()) +
    `<section class="panel story">
    <div class="row"><span class="tag">Chapter ${index + 1} / 3</span>${bows(index)}</div>
    <h2>${c.title}</h2><p>${c.speech}</p>
    <div class="how">${c.controls}</div>
    <h3>Pick your helper</h3>
    <div class="helpers">${choices}</div>
    <p class="tip">${helpers[helper].tip}</p>
    ${btn('begin', ready ? 'Waiting for cousins…' : party.room ? 'Ready!' : 'Let’s go!', ready ? '' : 'play', 'sun', ready)}
    ${party.room ? '<button data-act="home">Leave room</button>' : ''}
  </section>`
  )
}
export function lobby(world: World, party: Party) {
  const list = party.room!.players
  return `<section class="panel lobby"><div class="spread"><h2>Cousins’ room</h2>${circle('home', 'Leave room', 'close')}</div>
    <p>Share this code with your family</p>
    <button class="code" data-act="copy">${party.code}</button>
    <div class="items">${list.map((p) => `<div class="item"><img src="${world.photo(p.look)}" alt="">${players[p.id]}${p.id === party.id ? ' (you)' : ''}</div>`).join('')}</div>
    <p>${list.length} / 4 players · ${players[party.room!.host]} hosts</p>
    ${party.host ? btn('start', list.length > 1 ? 'Start adventure' : 'Waiting for cousins…', 'play', 'sun', list.length < 2) : '<p>Waiting for the host to start…</p>'}
  </section>`
}
export function hud(r: Round, party: Party) {
  return `<div class="mission pill"><span>${r.description.task}</span><span class="tag" id="counter"></span></div>
    <div id="notes" class="row"></div><div id="scoreboard"></div>
    <div class="pad-numbers">${r.index === 1 ? petals.map((color, i) => `<button class="number" data-act="flower:${i}" style="--tint:${color}" aria-label="Flower ${i + 1}">${i + 1}</button>`).join('') : ''}</div>
    <div class="quick"><button class="btn violet" data-act="summon" id="summon"></button>
    <span class="pill hint">${r.index === 2 ? 'Point to fly · ↑ ↓' : r.index === 1 ? 'Click a flower · 1 2 3 4' : 'Click to run · Arrows to move'}</span>
    ${r.index === 0 ? btn('jump', 'Jump', 'up') : r.index === 1 ? btn('listen', 'Listen', 'sound') : ''}</div>
    ${party.room ? '<div id="waiting" hidden>Well done! Waiting for cousins…</div>' : ''}`
}
export function hudUpdate(world: World, r: Round, party: Party) {
  const counter = document.querySelector('#counter')!
  counter.textContent = r.n + ' / ' + r.description.goal
  const summon = document.querySelector<HTMLButtonElement>('#summon')!
  summon.disabled = r.cooldown > 0
  summon.textContent = r.active
    ? helpers[r.helper].power + ' · ' + Math.ceil(r.active)
    : r.cooldown
      ? 'Resting · ' + Math.ceil(r.cooldown)
      : 'F · Call ' + helpers[r.helper].name
  if (r.index === 1) {
    const symbols = phrases[r.phrase]
      .map(
        (k, i) =>
          `<span style="--tint:${petals[k]}" class="number ${r.n - r.phraseStart > i ? 'sung' : r.n - r.phraseStart === i ? 'current' : ''}">${k + 1}</span>`,
      )
      .join('')
    document.querySelector('#notes')!.innerHTML = symbols
    world.pads.forEach((pad, i) => {
      const [x, y] = world.project(pad.position.x, 0.6, pad.position.z)
      const el = document.querySelectorAll<HTMLElement>('.pad-numbers .number')[i]
      el.style.left = x + 'px'
      el.style.top = y + 'px'
    })
  }
  if (party.room) {
    document.querySelector('#scoreboard')!.innerHTML = party.room.players
      .map((p) => {
        const n =
          p.score !== null
            ? r.description.goal
            : p.id === party.id
              ? r.n
              : (world.peers.get(p.id)?.move.n ?? 0)
        return `<span class="tag">${players[p.id]}${p.id === party.id ? ' (you)' : ''} · ${n}</span>`
      })
      .join('')
    document.querySelector<HTMLElement>('#waiting')!.hidden = !r.finished
  }
}
export function results(index: number, score: number, total: number, party: Party, best: number) {
  const end = index === chapter.length - 1
  const headline = end ? 'Kite Carnival!' : chapter[index].prize + ' bow!'
  const board = party.room
    ? [...party.room.players]
        .sort((a, b) => b.total - a.total)
        .map(
          (p) =>
            `<div class="spread"><span>${players[p.id]}${p.id === party.id ? ' (you)' : ''}</span><span>+${p.score} · ${p.total} pts</span></div>`,
        )
        .join('')
    : ''
  const podium =
    party.room && end
      ? party.room.players
          .filter((p) => p.total === Math.max(...party.room!.players.map((p) => p.total)))
          .map((p) => players[p.id])
      : []
  const cta = party.room
    ? party.host
      ? btn('next', end ? 'Back to room' : 'Next chapter', 'play')
      : '<p>Waiting for the host…</p>'
    : btn('next', end ? 'Play again' : 'Next chapter', end ? 'retry' : 'play')
  return `<section class="panel results">${bows(index + 1)}
    <h2>${headline}</h2><p>${end ? '“I can fly again!” Chikkapa dances over the trees. The festival can begin!' : index === 0 ? 'One bow stitched on! The next one is hidden in the flowers.' : 'Two bows stitched on! The last one is up in the clouds.'}</p>
    ${end ? '<div class="tag">★ Sky bow unlocked in your wardrobe</div>' : ''}
    <div class="bonus">${icon('star')}${end ? total : score} points</div>
    ${podium.length ? '<h3>' + podium.join(' & ') + (podium.length === 1 ? ' wins!' : ' share the win!') + '</h3>' : ''}
    ${board || (end ? '<p>Your best · ' + best + ' points</p>' : '<p>Total · ' + total + ' points</p>')}
    ${cta}${btn('home', party.room ? 'Leave room' : 'Home', 'home', 'plain')}
  </section>`
}
