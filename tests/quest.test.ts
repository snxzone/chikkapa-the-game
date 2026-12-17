import test from 'node:test'
import { strict as assert } from 'node:assert'
import {
  Quest,
  readBook,
  range,
  count,
  inDanger,
  featherHealth,
  type Event,
} from '../src/journey/quest.ts'
import { realms, ground, mid, halfWidth, powers } from '../src/journey/realms.ts'
import { heroes, wardrobe } from '../src/avatar/wardrobe.ts'

function tick(q: Quest, n: number) {
  for (let i = 0; i < n; i++) q.step()
}
function start() {
  return new Quest(0, 0, 0, 'nani', readBook(null))
}

test('every adventure stop, note, crest and feather has a reachable and valid definition', () => {
  assert.equal(powers.length, heroes.length)
  assert.equal(new Set(realms.map((r) => r.id)).size, realms.length)
  assert.equal(new Set(realms.map((r) => r.hat)).size, realms.length)
  for (const r of realms) {
    assert.ok(wardrobe.hat[r.hat])
    assert.ok(r.path.length > 1 && r.path.at(-1)?.ritual === 'heart')
    let last = 0
    for (const stop of r.path) {
      assert.ok(stop.z < last - 8 && stop.z >= (r.id === 'marigold' ? -190 : -96))
      assert.ok(stop.wisps >= 1 && stop.wisps <= 3)
      last = stop.z
      if (stop.ritual === 'song') {
        assert.ok(stop.notes?.length)
        assert.ok(stop.notes.every((n, i) => n >= 1 && n <= 3 && n !== stop.notes![i - 1]))
      }
    }
    for (const p of [...r.path, ...r.treasures]) {
      const span = halfWidth(r, p.z)
      assert.ok(Math.abs(p.x - mid(r, p.z)) < span - 0.45)
      assert.ok(Number.isFinite(ground(r, p.x, p.z)))
    }
  }
})

test('each world works with either hero, just the objective button or repeated help from Nani', () => {
  for (const guide of [true, false])
    for (const hero of heroes.keys()) {
      const book = readBook(undefined)
      for (const [index, r] of realms.entries()) {
        let writes = 0
        const cues: Event[] = []
        const q = new Quest(
          index,
          hero,
          hero,
          'nani',
          book,
          (e) => cues.push(e),
          () => writes++,
        )
        assert.equal(q.level, index + 1)
        for (let t = 0; t < 60 * 120 && !q.finished; t++) {
          if (guide) q.summon()
          else if (t % 42 === 0) q.go(q.goal, !!q.enemies.length)
          q.step()
          assert.ok(q.life >= 0 && q.life <= q.maxLife && q.mana >= 0 && q.mana <= 90)
          assert.ok(Math.abs(q.x - mid(r, q.z)) <= halfWidth(r, q.z))
        }
        assert.ok(q.finished, `${r.id} hero ${hero}, guide ${guide}, stop ${q.stage}`)
        assert.ok(book[r.id].won)
        assert.equal(book[r.id].stage, 0)
        assert.equal(writes, r.path.length + count(q.gems))
        assert.equal(cues.filter((e) => e.effect === 'win').length, r.path.length)
        assert.equal(
          cues.filter((e) => e.effect === 'bell').length,
          r.path.flatMap((p) => p.notes ?? []).length,
        )
        assert.ok(cues.some((e) => e.effect === 'jump'))
        assert.ok(!cues.some((e) => e.text?.includes('Nani caught')))
      }
    }
})

test('keyboard steering and free sparks alone can reach the ending in every world', () => {
  for (const i of realms.keys()) {
    const q = new Quest(i, 1, 1, 'mama', readBook({}))
    for (let frame = 0; frame < 7200 && !q.finished; frame++) {
      const p = q.goal
      const aim = (d: number) => (Math.abs(d) > 0.24 ? Math.sign(d) : 0)
      const near = q.enemies.length && range(q, p) < 6
      q.step(near ? 0 : aim(p.x - q.x), near ? 0 : aim(p.z - q.z), !!q.enemies.length)
    }
    assert.ok(q.finished, q.realm.title + ' stop ' + q.stage)
  }
})

test('time stands still before input, then a telegraph can be escaped by jumping', () => {
  for (const avoid of [true, false]) {
    const q = start()
    tick(q, 60 * 120)
    assert.equal(q.life, 100)
    assert.equal(q.time, 0)
    q.step(1)
    tick(q, 144)
    const enemy = q.enemies[0]
    assert.ok(inDanger(q, enemy))
    if (avoid) q.jump()
    tick(q, 24)
    assert.equal(q.life, avoid ? 100 : 88)
    assert.equal(enemy.aim, undefined)
  }
})

test('the eclipse has a safe centre, an unsafe ring and a safe exterior', () => {
  const book = readBook({ moon: { stage: 3 } })
  const q = new Quest(2, 0, 0, 'nani', book)
  const boss = q.enemies[0]
  q.go(boss)
  for (let t = 0; t < 600 && !boss.safe; t++) q.step()
  assert.ok(boss.aim && boss.safe > 0)
  assert.equal(inDanger(boss.aim, boss), false)
  assert.equal(inDanger({ x: boss.aim.x + 4, z: boss.aim.z }, boss), true)
  assert.equal(inDanger({ x: boss.aim.x - 10, z: boss.aim.z }, boss), false)
})

test('wrong bells preserve earlier notes, falling health returns players to their last stop', () => {
  const book = readBook({ lotus: { stage: 1 } })
  const q = new Quest(1, 0, 1, 'mama', book)
  const last = q.realm.path[0]
  assert.equal(range(q, last), 0)
  q.life = 1
  q.go(q.goal)
  for (let i = 0; i < 600 && !q.retreat; i++) q.step()
  assert.ok(q.retreat)
  while (q.retreat) q.step()
  assert.equal(range(q, last), 0)
  assert.equal(q.life, q.maxLife)
  assert.ok(q.guard)
  assert.equal(q.stage, 1)
  q.go(q.goal, true)
  for (let i = 0; i < 600 && q.enemies.length; i++) q.step()
  assert.equal(q.enemies.length, 0)
  q.go(q.objective)
  tick(q, 240)
  q.ring(1)
  q.ring(2)
  assert.equal(q.note, 1)
  q.ring(3)
  q.ring(2)
  assert.equal(book.lotus.stage, 2)
  const resumed = new Quest(1, 1, 0, 'papa', readBook(JSON.parse(JSON.stringify(book))))
  assert.equal(resumed.stage, 2)
  assert.equal(range(resumed, resumed.realm.path[1]), 0)
})

test('spells spend charges, sparks work when empty, helpers guard or restore and blessings differ', () => {
  const q = start()
  q.life = 50
  q.spell()
  assert.equal(q.life, 74)
  q.spell()
  q.spell(true)
  assert.equal(q.mana, 60)
  assert.equal(q.giftTime, 0)
  q.mana = 0
  q.fire()
  tick(q, 36)
  assert.ok(q.mana > 6)
  assert.equal(q.enemies.length, 0)
  q.mana = 90
  q.spell(true)
  assert.equal(q.mana, 0)
  tick(q, 25)
  assert.ok(q.flying && q.y > 1 && q.guard)
  const t = new Quest(0, 1, 1, 'mama', readBook(null))
  t.life = 20
  t.spell()
  assert.ok(t.stun > 0)
  assert.equal(t.life, 25)
  t.summon()
  assert.equal(t.mana, 90)
  assert.equal(t.life, t.maxLife)
  t.life = 10
  t.summon()
  assert.equal(t.life, 10)
  t.spell(true)
  assert.ok(!t.flying && t.stun === 6 && t.life === t.maxLife)
  const p = new Quest(0, 0, 0, 'papa', readBook(null))
  p.summon()
  tick(p, 300)
  assert.ok(p.guard && p.life === p.maxLife)
})

test('old saves, corrupt data and duplicate feathers cannot inflate levels or health', () => {
  const book = readBook({
    lotus: { stage: -9, won: 'false', gems: 1024 },
    moon: { stage: 55.1, gems: -1 },
    old: { won: true },
  })
  assert.deepEqual(book, readBook(null))
  let writes = 0
  const q = new Quest(0, 0, 0, 'nani', book, undefined, () => writes++)
  q.go(q.realm.treasures[0])
  tick(q, 120)
  assert.equal(q.gems, 1)
  assert.equal(q.maxLife, 100 + featherHealth)
  const replay = new Quest(0, 0, 0, 'nani', book, undefined, () => writes++)
  replay.go(replay.realm.treasures[0])
  tick(replay, 120)
  assert.equal(writes, 1)
  assert.equal(replay.maxLife, q.maxLife)
  assert.equal(new Quest(1, 1, 0, 'papa', book).maxLife, q.maxLife)
})
