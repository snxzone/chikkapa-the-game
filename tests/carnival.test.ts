import { strict as assert } from 'node:assert'
import test from 'node:test'
import { Round, STEP, phrases, song, stars, type Cue, type Helper } from '../src/carnival.ts'

// Drive the simulation through the same actions used by the keyboard and
// pointer. A time limit turns a stuck destination into a useful failure.
function game(index: number, helper: Helper = 'papa') {
  const cues: Cue[] = []
  const round = new Round(index, helper, (cue) => cues.push(cue))
  return { round, cues }
}

function ticks(round: Round, count: number, dx = 0, dz = 0) {
  for (let i = 0; i < count; i++) round.step(dx, dz)
}

function until(round: Round, done: () => boolean, goal: string, seconds = 4) {
  for (let i = 0; i < seconds / STEP && !done(); i++) round.step()
  assert.ok(done(), `${goal} timed out at ${JSON.stringify(round.snapshot())}`)
}

function close(actual: number, expected: number, tolerance = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `Expected ${expected}, got ${actual}`)
}

test('movement normalises diagonal speed and stops at the rim without bouncing', () => {
  const straight = game(0).round
  const diagonal = game(0).round
  ticks(straight, 35, 1)
  ticks(diagonal, 35, 1, 1)
  close(Math.hypot(diagonal.x, diagonal.z), straight.x)
  ticks(diagonal, 140, 1, 1)
  close(Math.hypot(diagonal.x, diagonal.z), 8.45)
  close(Math.hypot(diagonal.vx, diagonal.vz), 0)
  ticks(diagonal, 12)
  close(Math.hypot(diagonal.x, diagonal.z), 8.45)
  ticks(diagonal, 12, -1, -1)
  assert.ok(Math.hypot(diagonal.x, diagonal.z) < 8)
})

test('manual input overrides a tap and a jump has a single arc and a clean landing', () => {
  const { round, cues } = game(0)
  round.aim(4, 1)
  round.step(-1, 0)
  assert.equal(round.destination, null)
  assert.ok(round.x < 0)
  round.jump()
  ticks(round, 10)
  assert.ok(round.vy > 0)
  round.jump() // Early airborne taps must not supply a second impulse.
  ticks(round, 13)
  assert.ok(round.y > 1.4 && round.y < 1.7)
  ticks(round, 15)
  assert.ok(round.vy < 0)
  ticks(round, 15)
  assert.equal(round.y, 0)
  assert.equal(round.vy, 0)
  assert.deepEqual(cues, ['jump'])
})

test('tapping every star runs the course, leaps for high stars and freezes the final score', () => {
  const { round, cues } = game(0)
  for (const [i, [x, z]] of stars.entries()) {
    round.aim(x, z, i)
    until(round, () => round.taken[i], `star ${i}`)
  }
  assert.ok(round.finished)
  assert.equal(cues.filter((c) => c === 'star').length, stars.length)
  assert.equal(cues.filter((c) => c === 'jump').length, stars.filter((s) => s[2]).length)
  assert.equal(round.score, 200)
  const final = round.snapshot()
  const clock = round.clock
  round.summon()
  ticks(round, 200, 1, -1)
  assert.deepEqual(round.snapshot(), final)
  assert.equal(round.clock, clock)
  assert.equal(round.cooldown, 0)
})

test('a player already under a high star can collect it by tapping or asking Nani', () => {
  for (const action of ['tap', 'guide'] as const) {
    const { round, cues } = game(0, 'nani')
    ticks(round, 53, -1, -1)
    ticks(round, 80)
    const [x, z] = stars[2]
    assert.ok(Math.hypot(round.x - x, round.z - z) < 0.1)
    assert.equal(round.taken[2], false)
    if (action === 'tap') round.aim(x, z, 2)
    else round.summon()
    until(round, () => round.taken[2], `collect directly overhead via ${action}`, 1)
    assert.ok(cues.includes('jump'))
  }
})

test('a wrong flower counts once per visit and leaves the song playable', () => {
  const { round, cues } = game(1)
  round.flower(1)
  until(round, () => round.error > 0, 'wrong flower feedback')
  ticks(round, 60)
  assert.equal(round.error, 0)
  assert.equal(round.misses, 1)
  assert.equal(round.n, 0)
  for (const [phase, phrase] of phrases.entries()) {
    assert.equal(round.phrase, phase)
    assert.equal(round.phraseStart, round.n)
    for (const note of phrase) {
      const before = round.n
      round.flower(note)
      until(round, () => round.n === before + 1, `note ${before + 1}`)
    }
  }
  assert.ok(round.finished)
  assert.deepEqual(cues, ['oops', ...song])
  assert.equal(round.score, 195)
})

test('Papa reaches a flower from farther away and cannot be summoned during cooldown', () => {
  const { round, cues } = game(1)
  round.aim(-3.5, -3)
  ticks(round, 90)
  assert.equal(round.n, 0)
  round.summon()
  round.step()
  assert.equal(round.n, 1)
  assert.ok(round.magnet)
  ticks(round, 420)
  assert.equal(round.magnet, false)
  assert.ok(round.cooldown > 0)
  round.summon()
  assert.equal(round.magnet, false)
  ticks(round, 300)
  round.summon()
  assert.ok(round.magnet)
  assert.deepEqual(cues, ['summon', 0, 'summon'])
})

test('Mama slows the scoring clock and hoop travel while keeping real-time controls', () => {
  const normal = game(2).round
  const slow = game(2, 'mama').round
  slow.summon()
  ticks(normal, 60, 0, -1)
  ticks(slow, 60, 0, -1)
  close(slow.time, normal.time)
  close(slow.clock, normal.clock * 0.48)
  close(slow.distance, normal.distance * 0.48)
  close(slow.y, normal.y)
  ticks(slow, 370)
  const before = slow.clock
  ticks(slow, 60)
  close(slow.clock - before, 1)
})

test('Nani follows the targets after releasing manual controls', () => {
  const { round, cues } = game(1, 'nani')
  round.summon()
  ticks(round, 8, 1)
  assert.ok(round.x > 0)
  until(round, () => round.n === 3, 'guided flower sequence', 6)
  assert.deepEqual(cues, ['summon', ...song.slice(0, 3)])
  assert.equal(round.misses, 0)
})

function steerThroughHoops(round: Round) {
  for (let frame = 0; !round.finished && frame < 30 / STEP; frame++) {
    const difference = round.hoop(round.passed).y - round.flightTarget
    round.step(0, Math.abs(difference) < 0.05 ? 0 : -Math.sign(difference))
    assert.ok(Math.abs(round.y) <= 3.2)
  }
  assert.ok(round.finished)
}

test('all hoops can be steered through using only up and down', () => {
  const { round, cues } = game(2)
  round.jump()
  round.step()
  assert.equal(round.y, 0)
  steerThroughHoops(round)
  assert.equal(round.misses, 0)
  assert.equal(round.passed, round.description.goal)
  assert.deepEqual(cues, Array(round.description.goal).fill('ring'))
  assert.equal(round.score, 200)
})

test('a missed hoop gives feedback, then more hoops arrive until the target is met', () => {
  const { round, cues } = game(2)
  until(round, () => round.misses === 1, 'first missed hoop', 6)
  assert.deepEqual(cues, ['ring', 'oops'])
  assert.ok(round.error > 0)
  steerThroughHoops(round)
  assert.equal(round.error, 0)
  assert.equal(round.passed, round.description.goal + 1)
  assert.equal(round.misses, 1)
  assert.equal(round.score, 195)
})

test('a long flight at the ceiling has a score floor and never locks a child out', () => {
  const { round } = game(2)
  ticks(round, 40 / STEP, 0, -1)
  assert.ok(round.y <= 3.2)
  assert.ok(round.misses > 0)
  assert.equal(round.finished, false)
  assert.equal(round.score, 100)
  steerThroughHoops(round)
  assert.equal(round.score, 100)
})

test('each course can be completed hands-free by re-summoning Nani when ready', () => {
  for (const index of [0, 1, 2]) {
    const { round } = game(index, 'nani')
    for (let i = 0; !round.finished && i < 40 / STEP; i++) {
      if (round.cooldown === 0) round.summon()
      round.step()
    }
    assert.ok(round.finished, `Nani could not finish ${round.description.title}`)
  }
})

test('off-centre successes keep the bow but precise flying scores higher', () => {
  const { round } = game(2)
  while (!round.finished && round.time < 22) {
    round.flightTarget = round.hoop(round.passed).y + 0.63
    round.step()
  }
  assert.ok(round.finished)
  assert.equal(round.misses, 0)
  assert.equal(round.offCentre, 7)
  assert.equal(round.score, 186)
})
