// Run npm run build first so Wrangler serves the same assets as a release.
// The harness starts local workerd on a free port and forgets all test data.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { after, before, test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import WebSocket from 'ws'

process.env.WRANGLER_SEND_METRICS = 'false'
process.env.WRANGLER_LOG_PATH = '.wrangler/logs'
const { createTestHarness } = await import('wrangler')
const server = createTestHarness({ workers: [{ configPath: './wrangler.jsonc' }] })
const sockets = new Set()
let url
before(async () => {
  url = (await server.listen()).url
})
after(async () => {
  for (const ws of sockets) ws.terminate()
  await server.close()
})

function connect(code, create = false, origin = url.origin) {
  const path = '/room/' + code + (create ? '?create=1' : '')
  const ws = new WebSocket('ws://' + url.host + path, { origin, handshakeTimeout: 4000 })
  sockets.add(ws)
  ws.once('close', () => sockets.delete(ws))
  return ws
}

async function rejected(status, ...args) {
  await assert.rejects(
    once(connect(...args), 'open'),
    new RegExp('Unexpected server response: ' + status),
  )
}

async function join(code, create) {
  const ws = connect(code, create)
  const messages = []
  ws.on('message', (buf) => messages.push(JSON.parse(buf.toString())))
  await once(ws, 'open')
  // Consume messages in order, including those received before the waiter ran.
  async function receive(type, matches = () => true) {
    const deadline = Date.now() + 3500
    while (Date.now() < deadline) {
      const msg = messages.shift()
      if (!msg) await delay(5)
      else if (msg.t === type && matches(msg)) return msg
    }
    assert.fail('Expected ' + type + ' matching ' + matches)
  }
  const { id } = await receive('hello')
  return {
    id,
    ws,
    receive,
    room: (predicate) => receive('room', predicate),
    send: (t, data = {}) => ws.send(JSON.stringify({ t, ...data })),
    async leave() {
      const closed = once(ws, 'close')
      ws.close()
      await closed
    },
  }
}

test('the web build is unlisted, and upgrades require a valid same-origin invite', async () => {
  const asset = await fetch(url)
  assert.equal(asset.status, 200)
  assert.match(asset.headers.get('X-Robots-Tag'), /noindex/)
  assert.equal(asset.headers.get('Referrer-Policy'), 'no-referrer')
  await asset.body.cancel()
  assert.equal((await fetch(new URL('/room/AAAABBBB00', url))).status, 426)
  await rejected(403, 'AAAABBBB00', true, 'https://example.com')
  await rejected(404, 'aaaabbbb00', true)
  await rejected(404, 'AAAABBBB00')
})

test('four seats, filtered looks, host controls and all three races', async () => {
  const code = 'ABCDEF0123'
  const host = await join(code, true)
  host.send('start') // A single player cannot start a multiplayer game.
  await rejected(409, code, true)
  const peers = [host, await join(code), await join(code), await join(code)]
  assert.deepEqual(
    peers.map((p) => p.id),
    [1, 2, 3, 4],
  )
  await rejected(409, code)
  const guest = peers[1]
  guest.send('start')
  const look = { hero: 1, skin: 1, hair: 4, hat: 3, outfit: 31, gloves: 2, shoes: 0 }
  guest.send('look', { look: { ...look, name: 'ignored' } })
  guest.send('look', { look: { ...look, skin: 32 } })
  guest.send('look', { look: { ...look, hat: 'bad' } })
  const lobby = await host.room((m) => m.players[1]?.look.hat === 3)
  assert.deepEqual(lobby.players[1].look, look)
  assert.equal(lobby.phase, 'lobby')
  for (let round = 0; round < 3; round++) {
    host.send(round ? 'next' : 'start')
    const story = await guest.room((m) => m.round === round && m.phase === 'story')
    assert.ok(story.players.every((p) => !p.ready && p.score === null))
    assert.deepEqual(story.players[1].look, look)
    if (!round) await rejected(409, code)
    for (const p of peers.slice(1)) p.send('ready')
    const waiting = await host.room((m) => m.players.filter((p) => p.ready).length === 3)
    assert.equal(waiting.phase, 'story')
    host.send('ready')
    await host.room((m) => m.phase === 'play' && m.round === round)
    const move = { x: 1, y: round === 2 ? -3.2 : 0, z: -2, yaw: 0.5, n: 4 }
    // Send a different invalid move each round so this fast-forwarded match
    // stays inside the normal packet budget for a single second.
    const invalid = [{ n: -1 }, { z: 21 }, { y: -5 }]
    host.send('move', { ...move, ...invalid[round] })
    host.send('move', { ...move, id: 4, text: 'ignored' })
    assert.deepEqual(await guest.receive('move'), { t: 'move', id: 1, ...move })
    guest.send('done', { score: 1000 })
    guest.send('done', { score: 3.5 })
    guest.send('done', { score: 67 })
    guest.send('done', { score: 99 })
    host.send('next') // Too early.
    const playing = await host.room((m) => m.players[1].score !== null)
    assert.equal(playing.phase, 'play')
    assert.equal(playing.players[1].score, 67)
    for (const p of [host, peers[2], peers[3]]) p.send('done', { score: 0 })
    const result = await guest.room((m) => m.phase === 'results')
    assert.equal(result.round, round)
    assert.equal(result.players[1].total, 67 * (round + 1))
    assert.ok(result.players.every((p) => p.score !== null))
    guest.send('next') // Host only.
    await host.room((m) => m.phase === 'results' && m.round === round)
  }
  host.send('next')
  const again = await guest.room((m) => m.phase === 'lobby')
  assert.equal(again.round, -1)
  assert.ok(again.players.every((p) => p.total === 0 && !p.ready && p.score === null))
  await Promise.all(peers.map((p) => p.leave()))
})

test('departures hand over hosting, release both barriers and retire the invite', async () => {
  const code = 'LEAVEROOM1'
  const host = await join(code, true)
  const second = await join(code)
  const third = await join(code)
  host.send('start')
  await third.room((m) => m.phase === 'story')
  await rejected(409, code)
  second.send('ready')
  third.send('ready')
  await host.room((m) => m.players.filter((p) => p.ready).length === 2)
  await host.leave()
  const play = await third.room((m) => m.phase === 'play')
  assert.equal(play.host, second.id)
  third.send('done', { score: 999 })
  await second.room((m) => m.players.find((p) => p.id === third.id)?.score === 999)
  await second.leave()
  const result = await third.room((m) => m.phase === 'results')
  assert.equal(result.host, third.id)
  assert.equal(result.players.length, 1)
  third.send('next')
  await third.room((m) => m.phase === 'story' && m.round === 1)
  await third.leave()
  await rejected(404, code)
  const fresh = await join(code, true)
  assert.equal((await fresh.room()).round, -1)
  await fresh.leave()
})

test('oversized, binary, invalid JSON and excessive packets disconnect only their sender', async () => {
  const code = 'SIZELIMIT1'
  const host = await join(code, true)
  for (const [data, expected] of [
    ['a'.repeat(513), 1008],
    [Buffer.from('abc'), 1008],
    ['{', 1007],
    [null, 1008],
  ]) {
    const peer = await join(code)
    await host.room((m) => m.players.length === 2)
    const close = once(peer.ws, 'close')
    if (data) peer.ws.send(data)
    else for (let i = 0; i < 30; i++) peer.send('ready')
    const [codeReceived] = await close
    assert.equal(codeReceived, expected)
    assert.equal((await host.room((m) => m.players.length === 1)).host, host.id)
  }
  await host.leave()
})
