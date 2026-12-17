import { icon } from '../art.ts'
import { count, type Quest } from '../journey/quest.ts'
import { allBells, bells, houses, limits, mills, pathDistance, terrain, sea } from './terrain.ts'

// Draw once, on demand, from the same height and road functions that the player walks.
let chart = ''
function paint() {
  const page = document.createElement('canvas')
  page.width = 744
  page.height = 750
  const ctx = page.getContext('2d')!
  ctx.scale(3, 3)
  ctx.translate(-limits.west, -limits.north)
  const colors = [
    '#68b9c5',
    '#81cdd0',
    '#99d6ca',
    '#f7da8f',
    '#c1cf79',
    '#bfd077',
    '#b4ca72',
    '#a3c576',
    '#8abb75',
    '#70a76b',
    '#72a263',
    '#5a916e',
    '#649983',
    '#7da69a',
    '#b7c4b2',
    '#eae2be',
  ]
  for (let z = limits.north; z < limits.south; z++)
    for (let x = limits.west; x < limits.east; x++) {
      const y = terrain(x, z)
      const path = pathDistance(x, z) < 1.5
      const band =
        y < sea
          ? Math.max(0, Math.floor(y - sea + 3))
          : Math.min(15, 3 + Math.floor((y - sea + 2.4) * 0.303))
      ctx.fillStyle = path && y >= sea ? '#ffedac' : colors[band]
      ctx.fillRect(x, z, 1, 1)
    }
  ctx.fillStyle = '#a05738'
  ctx.fillRect(-3, -89, 6, 38)
  for (const [x, z] of [...houses, ...mills]) {
    ctx.fillStyle = '#815444'
    ctx.fillRect(x - 2, z - 2, 5, 5)
    ctx.fillStyle = '#f6b260'
    ctx.fillRect(x - 2, z - 2, 4, 4)
  }
  for (let i = 0; i < 1200; i++) {
    const x = Math.sin(i * 213) * 122,
      z = Math.cos(i * 1.74) * 123 - 65
    if (
      terrain(x, z) < sea + 2 ||
      pathDistance(x, z) < 5 ||
      Math.abs(x) < 13 ||
      Math.cos(i * 0.67 + x * 0.076) < -0.12
    )
      continue
    ctx.fillStyle = i % 2 ? '#0f555959' : '#366f3e70'
    ctx.beginPath()
    ctx.moveTo(x, z - 1.85)
    ctx.lineTo(x + 1.58, z + 1.4)
    ctx.lineTo(x - 1.58, z + 1.4)
    ctx.fill()
  }
  return page.toDataURL()
}
export function mapPanel(q: Quest) {
  chart ||= paint()
  const xy = (x: number, z: number) =>
    'left:' + ((x - limits.west) / 248) * 100 + '%;top:' + ((z - limits.north) / 250) * 100 + '%'
  return `<section role="dialog" aria-modal="true" aria-label="Marigold Vale" class="atlas-page">
   <button class="dismiss" data-act="close" aria-label="Close">${icon('close')}</button>
   <h2>Marigold Vale</h2>
   <p>${count(q.chimes)} / ${bells.length} bells &nbsp; ✦ &nbsp; Pick a place to fly</p>
   <div class="cartography" style="background-image:url(${chart})">
     <span class="north">N ${icon('compass')}</span>
     ${bells.map((b, i) => `<button class="map-pin ${q.chimes & (1 << i) ? 'visited' : ''}" style="${xy(b.x, b.z)}" data-act="visit:${i}" aria-label="Fly to ${b.name}"><i>${icon(q.chimes & (1 << i) ? 'ok' : 'chime')}</i><span>${b.name}</span></button>`).join('')}
     <i class="here" aria-label="You are here" style="${xy(q.x, q.z)}">${icon('star')}</i>
   </div>
   <p>${q.chimes === allBells ? 'Your peacock crown is in the wardrobe!' : 'Find all seven to earn the peacock crown.'}</p>
 </section>`
}
