import { bells } from '../vale/terrain.ts'
import { icon } from '../art.ts'
import { heroes, wardrobe } from '../avatar/wardrobe.ts'
import { helperLooks, type Look } from '../avatar.ts'
import type { Helper } from '../carnival.ts'
import { btn, circle, modal, selector, ui } from '../screen.ts'
import type { World } from '../world.ts'
import { blessings, family, powers, realms } from './realms.ts'
import { count, inDanger, range, type Book, type Quest } from './quest.ts'
import type { Stage } from './stage.ts'

const touch = matchMedia('(pointer: coarse)')
const seal = `<svg class="thread-seal" viewBox="0 0 520 116" aria-hidden="true">
<g fill="none" stroke="currentColor"><path stroke-width="2" d="M10 80Q110 47 212 75Q170 68 163 84Q157 100 206 83Q240 70 259 77Q268 83 291 74Q312 62 343 72T511 75"/>
<path d="M52 77Q102 69 156 79M367 79Q408 88 456 82"/>
<circle cx="260" cy="52" r="48" stroke-dasharray="1 5" stroke-width="3"/>
<circle cx="260" cy="52" r="39"/>
<path d="M185 55H221M300 55H335M200 49L188 55L200 61M320 49L332 55L320 61"/>
</g><g transform="translate(260 50)rotate(9)" stroke="#fff4ce" stroke-width="2">
<path fill="#ff6944" d="M0-40L-35-2 0 6Z"/><path fill="#f9b641" d="M0-40L35-2 0 6Z"/>
<path fill="#f7d66b" d="M-35-2L0 40V6Z"/><path fill="#2fceba" d="M35-2L0 40V6Z"/>
<path fill="#fffbe3" d="M0-9Q0 2 12 5Q0 7 0 18Q0 7-12 5Q0 2 0-9"/></g>
<path fill="currentColor" d="M120 27q0 17 15 18-15 1-15 18 0-17-15-18 15-1 15-18M395 34l6 9-6 9-6-9zM68 80l4 6-4 6-4-6zM439 49l4 6-4 6-4-6z"/></svg>`
export function home(book: Book) {
  const progress = Object.values(book)
  const started = progress.some((s) => s.stage || s.won || s.gems)
  return `<div class="dusk"></div><div class="opening">
    <h1 aria-label="Chikkapa · The Sky Thread">${seal}<span>Chikkapa</span><small>The Sky Thread</small></h1>
    <div class="routes">${btn('roam', 'Explore the vale', 'play')}
    ${btn('atlas', started ? 'My adventure' : 'Story adventure', 'diamond', 'glass')}
    ${btn('closet', 'Wardrobe', 'shirt', 'glass')}
    ${btn('choose', 'Kite Carnival', 'people', 'glass')}</div>
  </div>`
}
const badge = (k: string) => `<span class="sigil">${icon(k)}</span>`
export function atlas(world: World, looks: Look[], active: number, index: number, book: Book) {
  const r = realms[index],
    save = book[r.id]
  return `<div class="dusk"></div><div class="back">${circle('home', 'Home', 'back')}</div>
  <section class="book">
    <span class="thread-label">The Sky Thread</span>
    <h2>Choose a world</h2>
    <div class="places">${realms
      .map(
        (m, i) => `<button class="${m.landscape}" data-act="realm:${i}" aria-pressed="${i === index}">
    ${badge(['spark', 'lotus', 'peak'][i] ?? 'star')}<b>${m.title}</b><small>${book[m.id].won ? '✓ ' : ''}${count(book[m.id].gems)} / ${m.treasures.length} ${icon('feather')}</small></button>`,
      )
      .join('')}</div>
    <div class="tale"><span class="thread-label">Nani &nbsp; ✦ &nbsp; Age ${r.age}</span>
    <p>${r.opening}</p></div>
    ${selector(world, looks, active)}
    <div class="skill-tip">${icon(active ? 'bolt' : 'lotus')} ${powers[active].name} · ${powers[active].gift}</div>
    ${btn('gifts', save.stage ? 'Continue · ' + (save.stage + 1) + ' / ' + r.path.length : save.won ? 'Visit again' : 'Begin story', 'play')}
  </section>`
}
export function gifts(world: World, choice: number, helper: Helper) {
  return modal(
    'Choose a blessing',
    `
    <div class="gods">${blessings.map((g, i) => `<button aria-pressed="${choice === i}" data-act="god:${i}"><span class="divinity god${i}"></span><b>${g.name}</b><small>${g.power}</small></button>`).join('')}</div>
    <p>${blessings[choice].gift}</p>
    <h3>Who can you call?</h3>
    <div class="helpers">${(Object.keys(family) as Helper[]).map((h) => `<button class="item" aria-pressed="${h === helper}" data-act="kin:${h}"><img src="${world.photo(helperLooks[h])}" alt="">${family[h].name}</button>`).join('')}</div>
    <p>${family[helper].gift}</p>${btn('depart', 'Let’s go!', 'play')}`,
  ).replace('class="modal"', 'class="modal gift-card"')
}
export const rest = (q: Quest) =>
  q.roam
    ? modal(
        'Marigold Vale',
        `
<p>Seven bells are hiding in the valley. Walk up to each one for a song. Find them all for a peacock crown!</p>
<p>Click the ground or use WASD. Right-drag to look, scroll to zoom and press C to reset. G flies or lands. M opens your map. T changes the sky. H hides the buttons.</p>
<p>R calls ${blessings[q.blessing].name}. F brings ${family[q.helper].name}.</p>
<p class="pad-only">Left stick to move, right to turn. X to fly, Y for the map, RB to follow the compass.</p>
${btn('close', 'Keep exploring', 'play')}${btn('home', 'Home', 'home', 'plain')}`,
      )
    : modal(
        'Paused',
        `
  <p>${q.realm.title} · Stop ${q.stage + 1} of ${q.realm.path.length}</p>
  <p>Tap a shadow or hold J to cast. Jump out of red circles with Space. E costs one mana charge. R uses all three.</p>
  <p>Move with WASD or arrows. Right-drag to look around. Scroll to zoom. C resets the view. F calls ${family[q.helper].name}.</p>
  <p class="pad-only">Left stick to run, right to look. Press the right stick to reset. RB follows the arrow and LB calls your family.</p>
  ${btn('close', 'Keep playing', 'play')}${btn('atlas', 'Worlds & helpers', 'diamond', 'plain')}${btn('home', 'Home', 'home', 'plain')}`,
      )
export function ending(q: Quest, book: Book, world: World, look: Look) {
  const won = realms.filter((r) => book[r.id].won).length
  const next = realms.findIndex((r) => !book[r.id].won)
  return `<div class="dusk"></div><section class="book finale">
  <span class="thread-label">${q.realm.title} · Complete</span>
  <h2>${won === realms.length ? 'Home again' : 'A knot untied'}</h2>
  <p>${q.objective.line} ${q.realm.ending}</p>
  <div class="prize"><img src="${world.photo({ ...look, hat: q.realm.hat })}" alt=""> <div><strong>${wardrobe.hat[q.realm.hat].name}</strong><br>Yours in the wardrobe</div></div>
  <p>Level ${1 + won} &nbsp; ✦ &nbsp; ${count(q.gems)} / ${q.realm.treasures.length} feathers</p>
  ${btn(next >= 0 ? 'realm:' + next : 'home', next >= 0 ? 'Next world' : 'Home', next >= 0 ? 'play' : 'home')}
  ${btn('closet', 'Try it on', 'shirt', 'glass')}</section>`
}
const padKeys: Record<string, string> = {
  soar: 'X',
  map: 'Y',
  dusk: '',
  call: 'LB',
  magic: 'Y',
  rise: 'B',
  fire: 'X',
  leap: 'A',
}
const ability = (act: string, key: string, label: string, art: string) =>
  `<button data-act="${act}" class="ability" aria-label="${label}"><span>${art}<em></em><kbd class="key">${key}</kbd><kbd class="pad-key">${padKeys[act]}</kbd></span>${label}</button>`
export function status(q: Quest, world: World, look: Look) {
  if (q.roam)
    return `<div id="adventure" class="wandering">
   <button class="trailhead" data-act="map" aria-label="Map"><span>${icon('map')}</span><div>Marigold Vale<small id="chimes"></small></div><kbd class="key">M</kbd><kbd class="pad-key">Y</kbd></button>
   <button class="direction" data-act="guide" title="Fly to the next bell">${badge('compass')}<b></b><span></span></button>
   <div class="kin">${ability('call', 'F', family[q.helper].name, `<img src="${world.photo(helperLooks[q.helper])}" alt="">`)}
   ${ability('rise', 'R', blessings[q.blessing].name, `<i class="divinity god${q.blessing}"></i>`)}</div>
   <div class="skills">
     ${ability('dusk', 'T', 'Sunset', icon('moon'))}
     ${ability('leap', 'Space', 'Jump', icon('up'))}
     ${ability('soar', 'G', 'Fly', icon('feather'))}
   </div><div id="footnote"></div><div id="reveal"></div></div>`
  return `<div id="adventure">
  <div class="vitals">
    <img src="${world.photo(look)}" alt="">
    <div class="stats">
      <strong>${heroes[q.hero].name} <small>Lv. ${q.level}</small></strong>
      <div class="meter health" role="meter" aria-label="Health" aria-valuemin="0" aria-valuemax="${q.maxLife}">${icon('heart')}<span><i></i></span><b></b></div>
      <div class="meter mana" role="meter" aria-label="Mana" aria-valuemin="0" aria-valuemax="90">${icon('mana')}<span><i></i></span><b></b></div>
    </div>
  </div>
  <button class="direction" data-act="guide" title="Go to the next goal">
    <kbd class="pad-key">RB</kbd>${badge('compass')}<div><small></small><b></b></div><span></span>
  </button>
  <div id="foes">${Array.from({ length: 3 }, () => '<div hidden><small></small><span><i></i></span></div>').join('')}</div>
  <div id="melody"></div>
  <div id="footnote"></div>
  <div class="kin">${ability('call', 'F', family[q.helper].name, `<img src="${world.photo(helperLooks[q.helper])}" alt="">`)}</div>
  <div class="skills">
  ${ability('rise', 'R', blessings[q.blessing].name, `<i class="divinity god${q.blessing}"></i>`)}
  ${ability('magic', 'E', q.hero ? 'Thunder' : 'Lotus', icon(q.hero ? 'bolt' : 'lotus'))}
  ${ability('fire', 'J', 'Spark', icon('spark'))}
  ${ability('leap', 'Space', 'Jump', icon('up'))}
  </div><div id="reveal"></div><div id="hurt"></div></div>`
}
export function reveal(q: Quest) {
  const panel = document.querySelector('#reveal')!
  panel.innerHTML = `<div class="appearance"><i class="divinity god${q.blessing}"></i><strong>${blessings[q.blessing].name}<small>${blessings[q.blessing].power}</small></strong></div>`
}
export function update(q: Quest, stage: Stage) {
  const node = (sel: string) => ui.querySelector<HTMLElement>(sel)!
  const write = (sel: string, txt: string) => {
    const el = node(sel)
    if (el.textContent !== txt) el.textContent = txt
  }
  if (q.roam) {
    write('#chimes', count(q.chimes) + ' / ' + bells.length + ' bells  ·  Map')
    write('.direction b', q.task)
    const goal = q.goal
    node('.direction .sigil').style.transform =
      'rotate(' + (Math.atan2(goal.x - q.x, q.z - goal.z) + stage.angle) + 'rad)'
    write('.direction > span:last-child', Math.ceil(range(q, goal)) + ' m')
    const label = (key: string, title: string, art: string) => {
      const el = node('[data-act="' + key + '"]')
      if (el.ariaLabel === title) return
      el.ariaLabel = title
      el.lastChild!.textContent = title
      el.querySelector('svg')!.outerHTML = icon(art)
    }
    label('soar', q.soaring ? 'Land' : 'Fly', q.soaring ? 'compass' : 'feather')
    label('leap', q.soaring ? 'Flap' : 'Jump', 'up')
    label('dusk', q.evening ? 'Day' : 'Sunset', q.evening ? 'sun' : 'moon')
    for (const [key, cd] of [
      ['call', q.familyRest],
      ['rise', q.giftTime || Math.ceil((90 - q.mana) / 4.5)],
    ] as const) {
      write('[data-act="' + key + '"] em', cd ? String(Math.ceil(cd)) : '')
    }
    write(
      '#footnote',
      q.travelling
        ? 'Steer to take over'
        : q.ready
          ? ''
          : document.body.classList.contains('gamepad')
            ? 'X flies   ·   Y opens the map'
            : touch.matches
              ? 'Tap to run   ·   Drag to look'
              : 'WASD to run   ·   Right-drag to look',
    )
    return
  }
  const bar = (key: string, n: number, max: number, label: string) => {
    const m = node(key)
    if (m.ariaValueMax !== String(max)) m.ariaValueMax = String(max)
    if (m.ariaValueNow !== String(Math.floor(n))) m.ariaValueNow = String(Math.floor(n))
    node(key + ' i').style.transform = 'scaleX(' + n / max + ')'
    write(key + ' b', label)
  }
  bar('.health', q.life, q.maxLife, q.life + ' Health')
  bar('.mana', q.mana, 90, Math.floor(q.mana) + ' Mana')
  const r = q.realm
  write(
    '.direction small',
    r.title +
      '  ·  ' +
      (q.stage + 1) +
      '/' +
      r.path.length +
      '     ✦ ' +
      count(q.gems) +
      '/' +
      r.treasures.length,
  )
  write('.direction b', q.task)
  const goal = q.route(q.goal)
  node('.direction .sigil').style.transform =
    'rotate(' + (Math.atan2(goal.x - q.x, q.z - goal.z) + stage.angle) + 'rad)'
  write('.direction > span:last-child', Math.ceil(range(q, goal)) + ' m')
  const hazard = q.enemies.find((e) => inDanger(q, e))
  const evade = hazard?.safe
    ? 'Move into the middle!'
    : hazard && hazard.timer < 0.55
      ? 'Jump now!'
      : 'Move out of the red!'
  const explore = q.enemies.length
    ? 'Click the gold arrow to follow'
    : q.nextNote
      ? 'Tap the bells in order'
      : q.objective.ritual === 'wind'
        ? 'Find the blue wind pad'
        : 'Follow the golden lights'
  write(
    '#footnote',
    q.retreat
      ? 'Nani caught you!'
      : q.giftTime
        ? blessings[q.blessing].power + '  ·  ' + Math.ceil(q.giftTime)
        : hazard && !q.stun && !q.guard
          ? evade
          : q.guided
            ? 'Nani is guiding you'
            : document.body.classList.contains('gamepad')
              ? q.combat
                ? 'Hold X to cast'
                : 'RB follows the arrow'
              : q.combat
                ? 'Tap a shadow or hold J'
                : !q.ready
                  ? 'Click to run  ·  WASD to move'
                  : explore,
  )
  node('#hurt').style.opacity = q.hurt > 1 ? '1' : '0'
  node('#footnote').classList.toggle('warn', !!hazard && !q.stun && !q.guard)
  const buttons = [
    ['call', q.assist || q.familyRest, !!q.assist],
    ['magic', q.spellTime, q.mana >= 30],
    ['rise', q.giftTime, q.mana >= 90],
  ] as const
  for (const [key, cooldown, ready] of buttons) {
    const sel = '[data-act="' + key + '"]'
    node(sel).classList.toggle('drained', key === 'call' ? !ready && !!cooldown : !ready || !!cooldown)
    node(sel).classList.toggle('ready', key === 'call' ? ready : key === 'rise' && ready && !cooldown)
    write(sel + ' em', cooldown ? String(Math.ceil(cooldown)) : '')
  }
  ui.querySelectorAll<HTMLElement>('#foes > div').forEach((div, i) => {
    const e = q.enemies[i]
    if (!e) {
      div.hidden = true
      return
    }
    const at = stage.project(e, e.big ? 4.71 : 2.18)
    const top = innerWidth / innerHeight < 1.25 ? 145 : innerHeight * 0.14
    div.hidden = (!e.big && (!at.visible || at.y < top)) || range(q, e) > 22
    div.style.transform = e.big ? '' : `translate(-50%, -100%) translate(${at.x}px,${at.y}px)`
    div.classList.toggle('boss', e.big)
    div.querySelector('i')!.style.transform = 'scaleX(' + e.life / e.max + ')'
    const name = div.querySelector('small')!
    if (name.textContent !== (e.big ? r.shadow : '')) name.textContent = e.big ? r.shadow : ''
  })
  const notes = node('#melody')
  const sig = q.nextNote && !q.enemies.length && range(q, q.objective) < 8 ? q.stage + '-' + q.note : ''
  if (notes.dataset.key !== sig) {
    notes.dataset.key = sig
    notes.innerHTML = sig
      ? q.objective
          .notes!.map(
            (n, i) =>
              `<button class="number ${i === q.note ? 'current' : i < q.note ? 'sung' : ''}" style="--tint:${['#f34975', '#13b2c9', '#8046cb'][n - 1]}" data-act="bell:${n}">${n}</button>`,
          )
          .join('')
      : ''
  }
}
