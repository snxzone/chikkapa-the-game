import { DurableObject } from 'cloudflare:workers'

interface Env {
  ASSETS: Fetcher
  ROOMS: DurableObjectNamespace<KiteRoom>
}

const reject = (status: number) => new Response(null, { status })

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const upgrade = request.headers.get('Upgrade')?.toLowerCase() === 'websocket'
    if (upgrade || url.pathname.startsWith('/room/')) {
      const code = /^\/room\/([A-Z0-9]{10})$/.exec(url.pathname)?.[1]
      if (!code || (url.search && url.search !== '?create=1')) return reject(404)
      if (!upgrade || request.method !== 'GET') return reject(426)
      if (request.headers.get('Origin') !== url.origin) return reject(403)
      return env.ROOMS.getByName(code).fetch(request)
    }

    const asset = await env.ASSETS.fetch(request)
    const response = new Response(asset.body, asset)
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
    response.headers.set('Referrer-Policy', 'no-referrer')
    response.headers.set('X-Frame-Options', 'DENY')
    return response
  },
} satisfies ExportedHandler<Env>

type Phase = 'lobby' | 'story' | 'play' | 'results'
const baseLook = { skin: 0, hair: 0, hat: 0, outfit: 0, gloves: 0, shoes: 0 }
interface Seat {
  player: { id: number; look: typeof baseLook; ready: boolean; score: number | null; total: number }
  order: number
  joined: number
  active: number
  window: number
  packets: number
  nextMove: number
}
type Snapshot = Seat & { phase: Phase; round: number }

const inRange = (v: unknown, min: number, max: number): v is number =>
  typeof v === 'number' && v >= min && v <= max
const count = (v: unknown, max: number): v is number => inRange(v, 0, max) && Number.isInteger(v)
const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v)

function readLook(raw: unknown) {
  if (!record(raw)) return
  const look = { ...baseLook }
  for (const key of Object.keys(look) as (keyof typeof look)[]) {
    const value = raw[key]
    if (!count(value, 31)) return
    look[key] = value
  }
  if (raw.hero !== undefined) {
    if (!count(raw.hero, 31)) return
    return { ...look, hero: raw.hero }
  }
  return look
}

const expires = (s: Seat) => Math.min(s.active + 10 * 60_000, s.joined + 90 * 60_000)

// Each invite gets one room. Attachments survive hibernation, vanish with the
// connection, and keep movement updates off disk. No names, messages or accounts.
export class KiteRoom extends DurableObject<Env> {
  private readonly seats = new Map<WebSocket, Seat>()
  private phase: Phase = 'lobby'
  private round = -1

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env)
    const saved = ctx.getWebSockets().map((ws) => ({ ws, seat: ws.deserializeAttachment() as Snapshot }))
    for (const { ws, seat } of saved.sort((a, b) => a.seat.order - b.seat.order)) {
      this.phase = seat.phase
      this.round = seat.round
      this.seats.set(ws, seat)
    }
  }

  async fetch(request: Request) {
    const create = new URL(request.url).search === '?create=1'
    const current = [...this.seats.values()]
    if (!current.length && !create) return reject(404)
    if (current.length && (create || this.phase !== 'lobby')) return reject(409)
    const id = [1, 2, 3, 4].find((id) => current.every((s) => s.player.id !== id))
    if (!id) return reject(409)

    const { 0: client, 1: ws } = new WebSocketPair()
    const now = Date.now()
    const seat: Seat = {
      player: { id, look: baseLook, ready: false, score: null, total: 0 },
      order: (current.at(-1)?.order ?? 0) + 1,
      joined: now,
      active: now,
      window: now,
      packets: 0,
      nextMove: 0,
    }
    this.ctx.acceptWebSocket(ws)
    this.seats.set(ws, seat)
    ws.send(JSON.stringify({ t: 'hello', id }))
    this.publish()
    if (create) await this.ctx.storage.setAlarm(expires(seat))
    return new Response(null, { status: 101, webSocket: client })
  }

  webSocketMessage(ws: WebSocket, data: string | ArrayBuffer) {
    const seat = this.seats.get(ws)
    if (!seat) return
    const now = Date.now()
    if (now - seat.window >= 1000) {
      seat.window = now
      seat.packets = 0
    }
    if (++seat.packets > 25 || typeof data !== 'string' || data.length > 512) {
      return this.drop(ws, 1008)
    }

    let msg: unknown
    try {
      msg = JSON.parse(data)
    } catch {
      return this.drop(ws, 1007)
    }
    if (!record(msg)) return
    const p = seat.player
    const host = this.seats.keys().next().value === ws
    switch (msg.t) {
      case 'look': {
        const look = readLook(msg.look)
        if (this.phase !== 'lobby' || !look) return
        p.look = look
        break
      }
      case 'start':
        if (!host || this.phase !== 'lobby' || this.seats.size < 2) return
        this.begin(0)
        break
      case 'next':
        if (!host || this.phase !== 'results') return
        this.begin(this.round === 2 ? -1 : this.round + 1)
        break
      case 'ready':
        if (this.phase !== 'story' || p.ready) return
        p.ready = true
        break
      case 'move': {
        const { x, y, z, yaw, n } = msg
        // The flight course is centred on the horizon, so y can be negative.
        if (
          this.phase !== 'play' ||
          p.score !== null ||
          !count(n, 10) ||
          !inRange(x, -10, 10) ||
          !inRange(y, this.round === 2 ? -4 : 0, 10) ||
          !inRange(z, -10, 10) ||
          !inRange(yaw, -8, 8) ||
          now < seat.nextMove - 100
        )
          return
        // 10 Hz with one extra packet of slack for uneven network delivery.
        seat.nextMove = Math.max(now, seat.nextMove) + 100
        seat.active = now
        this.save(ws, seat)
        this.broadcast({ t: 'move', id: p.id, x, y, z, yaw, n }, ws)
        return
      }
      case 'done':
        if (this.phase !== 'play' || p.score !== null || !count(msg.score, 999)) return
        p.score = msg.score
        p.total += msg.score
        break
      default:
        return
    }
    seat.active = now
    this.publish()
  }

  private begin(round: number) {
    this.round = round
    this.phase = round < 0 ? 'lobby' : 'story'
    for (const s of this.seats.values()) {
      s.player.ready = false
      s.player.score = null
      if (round < 0) s.player.total = 0
      s.nextMove = 0
      s.active = Date.now()
    }
  }

  private save(ws: WebSocket, seat: Seat) {
    ws.serializeAttachment({ ...seat, phase: this.phase, round: this.round })
  }

  private publish() {
    const players = [...this.seats.values()].map((s) => s.player)
    if (!players.length) {
      this.begin(-1)
      this.ctx.waitUntil(this.ctx.storage.deleteAlarm())
      return
    }
    // Evaluate both barriers after a departure, even if the host left.
    if (this.phase === 'story' && players.every((p) => p.ready)) this.phase = 'play'
    if (this.phase === 'play' && players.every((p) => p.score !== null)) this.phase = 'results'
    for (const [ws, seat] of this.seats) this.save(ws, seat)
    this.broadcast({ t: 'room', host: players[0].id, players, round: this.round, phase: this.phase })
  }

  private broadcast(message: object, except?: WebSocket) {
    const data = JSON.stringify(message)
    const failed: WebSocket[] = []
    for (const ws of this.seats.keys()) {
      if (ws === except) continue
      try {
        ws.send(data)
      } catch {
        failed.push(ws)
      }
    }
    for (const ws of failed) this.drop(ws, 1011)
  }

  private drop(ws: WebSocket, code?: number) {
    if (!this.seats.delete(ws)) return
    if (code !== 1006) ws.close(code)
    this.publish()
  }

  webSocketClose(ws: WebSocket, code: number) {
    this.drop(ws, code === 1006 ? code : undefined)
  }

  webSocketError(ws: WebSocket) {
    this.drop(ws, 1011)
  }

  async alarm() {
    for (const [ws, seat] of this.seats) {
      if (expires(seat) <= Date.now()) this.drop(ws, 1001)
    }
    if (this.seats.size)
      await this.ctx.storage.setAlarm(Math.min(...[...this.seats.values()].map(expires)))
  }
}
