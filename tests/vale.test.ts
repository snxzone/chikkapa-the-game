import test from 'node:test'
import { strict as assert } from 'node:assert'
import { Quest, range, readBook } from '../src/journey/quest.ts'
import {
  bells,
  allBells,
  limits,
  resolve,
  solids,
  surface,
  sea,
  skyHat,
  deck,
  terrain,
} from '../src/vale/terrain.ts'
import { wardrobe } from '../src/avatar/wardrobe.ts'

const start = (book = readBook(null)) => new Quest(0, 1, 0, 'nani', book, undefined, undefined, true)
function arrive(q: Quest, index: number) {
  q.visit(index)
  for (let frame = 0; frame < 1100 && (q.travelling || q.y > 0); frame++) q.step()
  assert(!q.travelling && !q.soaring && q.y === 0, 'Landing at ' + bells[index].name)
  assert(range(q, bells[index]) < 1.6, 'Within reach of ' + bells[index].name)
  assert(q.chimes & (1 << index), 'Collected ' + bells[index].name)
}
test('each pair of bells can be flown in either direction, including a takeoff beside an uncollected bell', () => {
  for (const from of [{ x: 0, z: 0 }, ...bells]) {
    for (const index of bells.keys()) {
      const q = start()
      q.x = from.x
      q.z = from.z
      arrive(q, index)
      assert.equal(q.chimes, 1 << index)
      assert.equal(q.enemies.length, 0)
    }
  }
})
test('seven discoveries earn one wardrobe piece without overwriting story progress', () => {
  const book = readBook({ marigold: { stage: 2, gems: 2, won: true } })
  let writes = 0
  const q = new Quest(0, 0, 1, 'papa', book, undefined, () => writes++, true)
  assert.equal(q.stage, 0)
  for (const index of bells.keys()) arrive(q, index)
  assert.equal(q.chimes, allBells)
  assert.equal(wardrobe.hat[skyHat].name, 'Peacock crown')
  const saved = readBook(JSON.parse(JSON.stringify(book)))
  assert.equal(saved.marigold.bells, allBells)
  assert.equal(saved.marigold.stage, 2)
  assert.equal(saved.marigold.won, true)
  assert(saved.marigold.gems & 2)
  const visits = writes
  arrive(q, 2)
  assert.equal(writes, visits)
  const story = new Quest(0, 0, 1, 'mama', saved)
  assert.equal(story.stage, 2)
  assert(story.enemies.length > 0)
  assert.equal(story.chimes, allBells)
  story.visit(1)
  story.soar()
  assert(!story.roam && !story.soaring)
  assert.equal(readBook({ marigold: { bells: 1024 + 7 } }).marigold.bells, 7)
  assert.equal(readBook({ marigold: { bells: -1 } }).marigold.bells, undefined)
})
test('steering overrides an assisted trip, flapping gains height, then a child can land and walk to a bell', () => {
  const q = start()
  q.summon()
  assert(q.travelling)
  for (let i = 0; i < 90; i++) q.step(1, 0)
  assert(q.soaring && !q.travelling)
  assert(q.x > 18 && q.y > 10)
  const y = q.y
  q.jump()
  for (let i = 0; i < 28; i++) q.step()
  assert(q.y > y + 3)
  q.soar()
  for (let i = 0; i < 150; i++) q.step()
  assert.equal(q.y, 0)
  assert.equal(q.soaring, false)
  q.go(bells[1])
  for (let i = 0; i < 450; i++) q.step()
  assert(q.chimes & 2)
})
test('terrain, bank, bridge and large structure boundaries agree with the walkable world', () => {
  assert.equal(resolve(400, 400, 0).x, limits.east)
  assert.equal(resolve(400, 400, 0).z, limits.south)
  assert.deepEqual(resolve(-800, -800, 0), { x: limits.west, z: limits.north })
  for (let z = -88; z < -51; z++) {
    assert.equal(surface(0, z), Math.max(terrain(0, z), deck(z)))
    assert(surface(0, z) > sea)
  }
  for (const p of bells) {
    assert(surface(p.x, p.z) > sea)
    assert.deepEqual(resolve(p.x, p.z, 0), { x: p.x, z: p.z })
  }
  for (const s of solids) {
    assert(range(resolve(s.x, s.z, 0), s) > s.r - 0.01)
    assert.equal(range(resolve(s.x, s.z, 100), s), 0)
  }
})
test('every cardinal direction is open to free flight and Nani can bring the child back from the edge', () => {
  for (const [x, z] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const q = start()
    q.soar()
    for (let i = 0; i < 1000; i++) q.step(x, z)
    assert(Math.hypot(q.x, q.z) > 55)
    q.summon()
    for (let i = 0; i < 1250; i++) q.step()
    assert(q.chimes > 0 && !q.travelling)
    assert.equal(q.y, 0)
  }
})

test('Nani can recover a lost child and guide the party over the whole bridge', () => {
  const q = new Quest(0, 0, 0, 'nani', readBook({ marigold: { stage: 2 } }))
  q.x = -67
  q.z = -38
  let crossed = 0
  for (let i = 0; i < 3600 && q.stage === 2; i++) {
    if (!q.familyRest) q.summon()
    q.step()
    if (q.z < -51 && q.z > -87) {
      assert(Math.abs(q.x) < 3, 'Guidance stays on the bridge')
      crossed++
    }
  }
  assert(crossed > 280)
  assert.equal(q.stage, 3)
})
