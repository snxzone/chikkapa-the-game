import { heroes } from './avatar/wardrobe.ts'
import { defaultLook, wardrobe, type Look } from './avatar.ts'
import type { Move } from './carnival.ts'

export const players = ['', 'Mango', 'Lotus', 'Coconut', 'Berry']
export const slots = Object.keys(wardrobe) as (keyof Look)[]
export function safeLook(data?: Partial<Look & { hero: number }> | null) {
  const look = { ...defaultLook }
  for (const key of slots) {
    const n = data?.[key]
    if (typeof n === 'number' && Number.isInteger(n) && wardrobe[key][n]) look[key] = n
  }
  if (typeof data?.hero === 'number' && Number.isInteger(data.hero) && heroes[data.hero])
    return { ...look, hero: data.hero }
  return look
}

export type Rider = { id: number; look: Look; ready: boolean; score: number | null; total: number }
export interface Room {
  host: number
  players: Rider[]
  round: number
  phase: 'lobby' | 'story' | 'play' | 'results'
}
export function invite() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from(crypto.getRandomValues(new Uint8Array(10)), (n) => alphabet[n % 32]).join('')
}
export class Party {
  id = 0
  room?: Room
  code = ''
  private socket?: WebSocket
  private last = 0
  constructor(
    private update: (next: Room, prev?: Room) => void,
    private move: (r: Rider, m: Move) => void,
    private lost: (inRoom: boolean) => void,
  ) {}
  get host() {
    return this.id === this.room?.host
  }
  get me() {
    return this.room?.players.find((p) => p.id === this.id)
  }
  connect(code: string, create: boolean, look: Look) {
    this.exit()
    this.code = code
    const socket = new WebSocket(
      (location.protocol === 'https:' ? 'wss://' : 'ws://') +
        location.host +
        '/room/' +
        code +
        (create ? '?create=1' : ''),
    )
    this.socket = socket
    const limit = setTimeout(() => {
      if (!this.room) socket.close()
    }, 6500)
    socket.onmessage = (e) => {
      if (socket !== this.socket) return
      const data = JSON.parse(e.data)
      if (data.t === 'hello') {
        this.id = data.id
        this.send('look', { look })
      } else if (data.t === 'room') {
        clearTimeout(limit)
        const last = this.room
        const next: Room = data
        next.players.forEach((p) => {
          p.look = safeLook(p.look)
        })
        this.room = next
        this.update(next, last)
      } else if (data.t === 'move') {
        const rider = this.room?.players.find((p) => p.id === data.id)
        if (rider) this.move(rider, data)
      }
    }
    socket.onclose = () => {
      clearTimeout(limit)
      if (this.socket !== socket) return
      const inside = !!this.room
      this.exit()
      this.lost(inside)
    }
  }
  send(t: string, extra: object = {}) {
    if (this.socket?.readyState === WebSocket.OPEN) this.socket.send(JSON.stringify({ t, ...extra }))
  }
  report(move: Move, time: number) {
    if (time - this.last >= 100 && this.socket && this.socket.bufferedAmount < 1024) {
      this.send('move', move)
      this.last = time
    }
  }
  exit() {
    this.socket?.close()
    this.socket = undefined
    this.room = undefined
    this.id = 0
  }
}
