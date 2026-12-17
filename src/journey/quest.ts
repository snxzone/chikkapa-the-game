import { allBells, bells, resolve, swimming, surface, solids } from '../vale/terrain.ts'
import { clamp, STEP as dt, type Helper } from '../carnival.ts'
import { blessings, family, halfWidth, mid, powers, realms, type Place, type Realm } from './realms.ts'

export type Save = { stage: number; gems: number; won: boolean; bells?: number }
export type Book = Record<string, Save>
export function readBook(raw: unknown): Book {
  return Object.fromEntries(
    realms.map((r) => {
      const s = (raw as Book | null)?.[r.id]
      const stage = Number.isInteger(s?.stage) ? clamp(s!.stage, 0, r.path.length - 1) : 0
      return [
        r.id,
        {
          stage,
          gems: Number.isInteger(s?.gems) && s!.gems > 0 ? s!.gems & ((1 << r.treasures.length) - 1) : 0,
          won: s?.won === true,
          ...(r.id === 'marigold' && s && Number.isInteger(s.bells) && (s.bells ?? 0) > 0
            ? { bells: s.bells! & allBells }
            : {}),
        },
      ]
    }),
  )
}
export type Enemy = Place & {
  life: number
  max: number
  big: boolean
  hit: number
  timer: number
  aim?: Place
  radius: number
  safe: number
  phase: number
  home: Place
}
export type Magic =
  | 'spark'
  | 'bloom'
  | 'storm'
  | 'rise'
  | 'ice'
  | 'danger'
  | 'loot'
  | 'heal'
  | 'win'
  | 'jump'
  | 'hurt'
  | 'bell'
  | 'call'
  | 'hint'
export type Event = Place & { effect: Magic; text?: string; note?: number }
export const range = (a: Place, b: Place) => Math.hypot(a.x - b.x, a.z - b.z)
export function inDanger(p: Place, e: Enemy) {
  if (!e.aim) return false
  const distance = range(p, e.aim)
  return distance >= e.safe && distance < e.radius
}
export const count = (bits: number) => bits.toString(2).split('1').length - 1
export const featherHealth = 3
export const charge = 30
const dec = (t: number) => Math.max(0, t - dt)
export class Quest {
  realm: Realm
  stage: number
  x = 0
  z = 0
  vx = 0
  vz = 0
  y = 0
  vy = 0
  yaw = Math.PI
  time = 0
  life: number
  maxLife: number
  mana = 90
  level: number
  enemies: Enemy[] = []
  sparks: { x: number; z: number; y: number; target: Enemy }[] = []
  destination?: Place
  timeToCast = 0
  spellTime = 0
  giftTime = 0
  guard = 0
  assist = 0
  familyRest = 0
  stun = 0
  casting = 0
  hurt = 0
  jumpBuffer = 0
  lifting = 0
  retreat = 0
  note = 0
  finished = false
  focused?: Enemy
  combat = false
  ready = false
  roam = false
  evening = false
  soaring = false
  travelling = false
  target = 4
  private cruising = 0
  get chimes() {
    return this.save.bells ?? 0
  }
  private choose() {
    if (this.chimes === allBells) {
      this.target = (this.target + 1) % bells.length
      return
    }
    let d = Infinity
    bells.forEach((b, i) => {
      const distance = range(this, b)
      if (!(this.chimes & (1 << i)) && distance < d) {
        this.target = i
        d = distance
      }
    })
  }
  soar() {
    if (!this.roam) return
    this.ready = true
    this.stop()
    this.soaring = !this.soaring
    if (this.soaring) this.say('jump')
  }
  visit(index: number) {
    if (!this.roam || !bells[index]) return
    this.target = index
    this.go(bells[index])
    this.travelling = this.soaring = true
    this.say('jump')
  }
  private discover() {
    for (const [i, site] of bells.entries()) {
      if (this.soaring || range(site, this) > 2.62 || this.y > 1.8 || this.chimes & (1 << i)) continue
      this.save.bells = this.chimes | (1 << i)
      this.persist()
      this.say(
        'win',
        site,
        this.chimes === allBells
          ? 'Seven bells! Peacock crown unlocked'
          : site.name + ' · ' + site.story,
        count(this.chimes),
      )
      this.choose()
    }
  }
  private autoAttack = false
  private hintDelay = 0
  private save: Save
  index: number
  hero: number
  blessing: number
  helper: Helper
  private emit: (event: Event) => void
  private persist: () => void
  constructor(
    index: number,
    hero: number,
    blessing: number,
    helper: Helper,
    book: Book,
    emit: (event: Event) => void = () => {},
    persist: () => void = () => {},
    roam = false,
  ) {
    this.index = index
    this.hero = hero
    this.blessing = blessing
    this.helper = helper
    this.emit = emit
    this.persist = persist
    this.realm = realms[index]
    this.save = book[this.realm.id]
    this.roam = roam && this.realm.id === 'marigold'
    this.stage = this.roam ? 0 : this.save.stage
    this.level = 1 + Object.values(book).filter((s) => s.won).length
    this.maxLife = this.life =
      90 +
      10 * this.level +
      featherHealth * Object.values(book).reduce((total, s) => total + count(s.gems), 0)
    this.checkpoint()
    if (this.roam) {
      if (this.chimes) this.choose()
    } else this.spawn()
  }
  get objective() {
    return this.realm.path[this.stage]
  }
  get gems() {
    return this.save.gems
  }
  get flying() {
    return this.giftTime > 0 && this.blessing === 0
  }
  get guided() {
    return this.assist > 0 && this.helper === 'nani'
  }
  get nextNote() {
    return this.objective.notes?.[this.note]
  }
  get windPad() {
    const { x, z } = this.objective
    return { x, z: z + 4 }
  }
  bell(n: number) {
    return { x: this.objective.x + (n - 2) * 2.65, z: this.objective.z }
  }
  get goal(): Place {
    if (this.roam) return bells[this.target]
    if (this.enemies.length) return this.focused ?? this.nearest()!
    if (this.nextNote) return this.bell(this.nextNote)
    if (this.objective.ritual === 'wind' && this.y < 0.7 && this.lifting === 0) return this.windPad
    return this.objective
  }
  // Route assisted walks and the visible thread over the bridge. Manual
  // walking and custom waypoints remain free to cross the shallows.
  route(target: Place) {
    if (this.realm.id === 'marigold' && !this.roam && target.z < -90) {
      if (this.z > -49) return { x: 0, z: -50 }
      if (this.z > -87) return { x: 0, z: -88 }
    }
    return target
  }
  get task() {
    if (this.roam) return bells[this.target].name
    if (this.enemies.length)
      return !this.ready && range(this, this.goal) < 13
        ? 'Tap the shadow'
        : this.combat
          ? 'Clear the shadows'
          : 'Follow the golden thread'
    if (this.nextNote) return 'Play the bells'
    if (this.objective.ritual === 'wind')
      return this.y > 0.7 ? 'Fly through the ring' : 'Step on the wind pad'
    return this.objective.ritual === 'lamp' ? 'Light the diya' : 'Touch the golden heart'
  }
  private say(effect: Magic, p: Place = this, text?: string, note?: number) {
    this.emit({ effect, x: p.x, z: p.z, text, note })
  }
  private hint(text: string) {
    if (!this.hintDelay) {
      this.hintDelay = 1
      this.say('hint', this, text)
    }
  }
  private checkpoint() {
    const last = this.realm.path[this.stage - 1]
    this.x = last?.x ?? 0
    this.z = last?.z ?? 0
    this.vx = this.vz = this.y = this.vy = this.lifting = 0
    this.yaw = Math.PI
    this.stop()
  }
  private spawn() {
    const p = this.objective
    this.combat = false
    this.note = 0
    this.sparks = []
    this.enemies = Array.from({ length: p.wisps }, (_, i) => {
      const big = p.ritual === 'heart' && i === 0
      const home = { x: p.x + [0, -3, 3][i], z: p.z + (big ? -1 : i ? 1 : 3) }
      const max = big ? 95 + this.index * 46 : 19 + this.index * 6
      return {
        ...home,
        home,
        life: max,
        max,
        big,
        phase: i,
        hit: 0,
        radius: 0,
        safe: 0,
        timer: 1.5 + i * 0.45,
      }
    })
  }
  nearest() {
    let nearest: Enemy | undefined
    for (const e of this.enemies) if (!nearest || range(this, e) < range(this, nearest)) nearest = e
    return nearest
  }
  stop() {
    this.travelling = false
    this.autoAttack = false
    this.destination = undefined
    this.focused = undefined
  }
  go(target: Place, attack = false) {
    this.stop()
    this.ready = true
    this.destination = target
    this.autoAttack = attack
    if (attack && this.enemies.includes(target as Enemy)) this.focused = target as Enemy
  }
  jump() {
    this.ready = true
    if (this.soaring) {
      if (this.cruising <= 19) {
        this.cruising = 24
        this.say('jump')
      }
      return
    }
    this.jumpBuffer = 0.16
  }
  summon() {
    if (this.familyRest > 0 || this.retreat || this.finished) return
    this.ready = true
    if (this.helper === 'nani') {
      if (this.roam) this.visit(this.target)
      else {
        // Bring a lost child back to the story before attempting guidance
        // from behind an outlying building or beyond the palace.
        if (this.realm.id === 'marigold' && (Math.abs(this.x) > 22 || this.z < -148 || this.z > 18))
          this.checkpoint()
        else this.stop()
      }
    }
    this.assist = 9
    this.familyRest = 13
    if (this.helper === 'papa') this.guard = 9
    if (this.helper === 'mama') {
      this.life = this.maxLife
      this.mana = 90
    }
    this.say('call', this, family[this.helper].name + ' · ' + family[this.helper].gift)
  }
  private damage(e: Enemy, amount: number) {
    if (e.life <= 0) return
    e.life = Math.max(0, e.life - amount)
    e.hit = 0.22
    this.say('spark', e)
    if (e.life === 0) {
      this.enemies = this.enemies.filter((other) => other !== e)
      this.life = Math.min(this.maxLife, this.life + 5)
      this.mana = Math.min(90, this.mana + 9)
      if (this.focused === e) this.focused = undefined
      if (!this.enemies.length) {
        this.combat = false
        if (this.autoAttack) this.stop()
        this.say('heal')
      }
    }
  }
  fire() {
    if (this.timeToCast > 0 || this.retreat || this.finished) return
    const e = this.focused ?? this.nearest()
    if (!e || range(this, e) > 12) {
      if (!this.guided && !this.flying) this.hint(e ? 'Move closer to the shadow' : this.task)
      return
    }
    this.ready = true
    this.timeToCast = this.flying ? 0.23 : 0.43
    this.casting = 0.28
    this.yaw = Math.atan2(e.x - this.x, e.z - this.z)
    this.sparks.push({ x: this.x, z: this.z, y: this.y + 1.15, target: e })
  }
  spell(divine = false) {
    if (this.retreat || this.finished) return
    if (divine ? this.giftTime : this.spellTime) return
    const cost = divine ? 90 : charge
    if (this.mana < cost) {
      this.hint('Use Spark to fill the blue bar')
      return
    }
    this.ready = true
    this.mana -= cost
    this.casting = 0.48
    if (divine) {
      this.giftTime = 6
      this.guard = Math.max(this.guard, 6)
      if (this.blessing === 1) {
        this.life = this.maxLife
        this.stun = 6
      }
      this.say(this.blessing === 0 ? 'rise' : 'ice', this, blessings[this.blessing].power)
    } else {
      this.spellTime = 2.4
      if (this.hero === 0) this.life = Math.min(this.maxLife, this.life + 24)
      else this.stun = Math.max(this.stun, 1.65)
      this.say(this.hero === 0 ? 'bloom' : 'storm', this, powers[this.hero].name)
    }
    for (const e of this.enemies)
      if (range(this, e) < (divine ? 16 : 11)) this.damage(e, divine ? 36 : this.hero === 0 ? 17 : 26)
  }
  ring(n: number) {
    if (!this.nextNote || this.enemies.length || this.finished || this.retreat) return
    if (range(this, this.objective) > 6) {
      this.go(this.bell(this.nextNote))
      return
    }
    const hit = this.bell(n)
    if (n !== this.nextNote) {
      this.hint('Try bell ' + this.nextNote)
      return
    }
    this.say('bell', hit, undefined, n)
    this.note++
    if (!this.nextNote) this.advance()
  }
  private advance() {
    const p = this.objective
    this.life = this.maxLife
    this.mana = 90
    this.stop()
    this.say('win', p, p.line)
    if (this.stage === this.realm.path.length - 1) {
      this.save.won = true
      this.save.stage = 0
      this.finished = true
    } else {
      this.save.stage = ++this.stage
      this.spawn()
    }
    this.persist()
  }
  private walk(dx: number, dz: number) {
    const manual = !!(dx || dz)
    if (manual) this.stop()
    const guide = !this.roam && this.guided && !manual && !this.destination
    const target = this.destination ?? (guide ? this.goal : null)
    const attacking = this.autoAttack || guide
    if (target) {
      const waypoint = attacking ? this.route(target) : target
      dx = waypoint.x - this.x
      dz = waypoint.z - this.z
      if ((attacking && this.enemies.length && range(this, target) < 6.4) || Math.hypot(dx, dz) < 0.32) {
        dx = dz = 0
        if (!attacking && !this.travelling) this.destination = undefined
      }
    }
    if (attacking && this.enemies.length && !this.focused && this.autoAttack)
      this.destination = this.nearest()
    const vale = this.realm.id === 'marigold'
    let pace = this.flying ? 10 : vale && swimming(this.x, this.z) ? 4.6 : 6.8
    if (this.soaring) pace = 15
    if (this.travelling) {
      const d = range(this, this.goal)
      pace = Math.min(21, d * 2.6)
      if (d < 0.82) {
        this.yaw = Math.PI + bells[this.target].view[0]
        this.soaring = false
        this.stop()
        this.vy = Math.min(0, this.vy)
        dx = dz = 0
        if (this.chimes & (1 << this.target)) {
          this.say('hint', this, this.task)
          this.choose()
        }
      }
    }
    const speed = pace / Math.max(1, Math.hypot(dx, dz))
    this.vx += (speed * dx - this.vx) * 0.31
    this.vz += (speed * dz - this.vz) * 0.31
    if (Math.hypot(dx, dz) > 0.1 && !this.casting) {
      const turn = Math.atan2(dx, dz) - this.yaw
      this.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.25
    }
    if (vale) {
      const old = surface(this.x, this.z)
      const pos = resolve(this.x + this.vx * dt, this.z + this.vz * dt, this.y)
      this.x = pos.x
      this.z = pos.z
      if (this.soaring || this.y > 0) this.y = Math.max(0, this.y + old - surface(this.x, this.z))
    } else {
      this.z = clamp(this.z + this.vz * dt, this.objective.z - 6, 6)
      const w = halfWidth(this.realm, this.z) - 0.45,
        c = mid(this.realm, this.z)
      this.x = clamp(this.x + this.vx * dt, c - w, c + w)
    }
    if (this.jumpBuffer && this.y <= 0) {
      this.vy = 8.5
      this.jumpBuffer = 0
      this.say('jump')
    }
    if (this.soaring) {
      // Look ahead over sloped ground and tall towers before crossing them.
      const floor = surface(this.x, this.z)
      let height = 12
      for (const s of solids) {
        const margin = range(s, this) - s.r
        height = Math.max(height, s.h + 2 - Math.max(0, margin - 2) * 1.5)
      }
      const ahead = surface(this.x + this.vx * 0.55, this.z + this.vz * 0.55)
      this.cruising = Math.max(height, ahead - floor + 9, this.cruising - dt * 12)
      this.vy = clamp((this.cruising - this.y) * 4, -13, 28)
    } else if (this.flying) {
      this.vy = (2.15 - this.y) * 6
    } else {
      this.vy = Math.max(-19, this.vy - 22 * dt)
      this.cruising = 0
    }
    this.y = Math.max(0, this.y + this.vy * dt)
    if (!this.y) this.vy = 0
    if ((attacking || this.flying) && this.enemies.length) this.fire()
  }
  private enemiesStep() {
    for (const e of this.enemies) {
      e.hit = dec(e.hit)
      if (range(e, this) > 13 && !e.aim) {
        e.x += (e.home.x - e.x) * 0.04
        e.z += (e.home.z - e.z) * 0.04
        continue
      }
      if (this.stun) continue
      e.timer = dec(e.timer)
      if (e.aim) {
        if (e.timer) continue
        this.say('danger', e.aim)
        if (!this.hurt && !this.guard && this.y < 0.65 && inDanger(this, e)) {
          this.life = Math.max(0, this.life - (e.big ? 22 : 12))
          this.hurt = 1.25
          this.say('hurt')
          if (this.life === 0) {
            this.retreat = 1.6
            this.say('hint', this, 'Nani caught you! Take a breath.')
            return
          }
        }
        e.timer = e.big ? 1.5 : 2.45
        e.aim = undefined
        e.phase++
      } else if (!e.timer) {
        const wave = e.big && e.phase % 2 === 1
        const pattern = this.realm.attack
        const leap = wave && pattern === 'pounce'
        e.aim = wave && !leap ? { x: e.x, z: e.z } : { x: this.x, z: this.z }
        e.radius = wave ? (leap ? 4.6 : pattern === 'tide' ? 7.4 : 9.1) : e.big ? 3.2 : 2.05
        e.safe = wave && pattern === 'eclipse' ? 3 : 0
        e.timer = 1.25
      } else {
        const distance = range(e, this)
        if (distance > (e.big ? 3.8 : 2.6)) {
          const move = (dt * (e.big ? 1.45 : 1.8)) / distance
          e.x += (this.x - e.x) * move
          e.z += (this.z - e.z) * move
        }
      }
    }
    this.combat = this.enemies.some((e) => !!e.aim || range(e, this) <= 13)
  }
  step(dx = 0, dz = 0, held = false) {
    if (this.finished) return
    // A child can study the scenery or the controls before anything can hurt them.
    if (dx || dz || held) this.ready = true
    if (!this.ready) return
    this.time += dt
    if (this.retreat) {
      this.retreat = dec(this.retreat)
      if (!this.retreat) {
        this.checkpoint()
        this.guard = 6
        this.mana = 90
        this.life = this.maxLife
        this.familyRest = this.assist = 0
      }
      return
    }
    this.hintDelay = dec(this.hintDelay)
    this.timeToCast = dec(this.timeToCast)
    this.jumpBuffer = dec(this.jumpBuffer)
    this.casting = dec(this.casting)
    this.stun = dec(this.stun)
    this.guard = dec(this.guard)
    this.hurt = dec(this.hurt)
    this.lifting = dec(this.lifting)
    this.spellTime = dec(this.spellTime)
    this.giftTime = dec(this.giftTime)
    this.assist = dec(this.assist)
    this.familyRest = dec(this.familyRest)
    this.mana = Math.min(90, this.mana + dt * 4.5)
    this.walk(dx, dz)
    if (held) this.fire()
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i],
        target = s.target,
        d = range(s, target),
        k = Math.min(1, 0.39 / Math.max(d, 0.001))
      s.x += (target.x - s.x) * k
      s.z += (target.z - s.z) * k
      s.y += ((target.big ? 1.85 : 1) - s.y) * k
      if (k === 1 || !target.life) {
        this.sparks.splice(i, 1)
        if (target.life) {
          this.damage(target, 8 + this.level)
          this.mana = Math.min(90, this.mana + 6)
        }
      }
    }
    this.enemiesStep()
    if (this.retreat) return
    this.realm.treasures.forEach((t, i) => {
      if (!(this.gems & (1 << i)) && range(t, this) < 1.45) {
        this.save.gems |= 1 << i
        this.maxLife += featherHealth
        this.persist()
        this.life = this.maxLife
        this.mana = 90
        this.say('loot', t, 'Peacock feather · +' + featherHealth + ' health forever')
      }
    })
    if (this.roam) {
      this.discover()
      return
    }
    if (this.enemies.length) return
    const d = range(this, this.objective)
    if (this.nextNote) {
      if (range(this, this.bell(this.nextNote)) < 1.12) this.ring(this.nextNote)
    } else if (this.objective.ritual === 'wind') {
      if (!this.lifting && range(this, this.windPad) < 1.35) {
        this.lifting = 1.2
        this.vy = 10.3
        this.go(this.objective)
        this.say('jump')
      }
      if (d < 1.35 && this.y > 0.66) this.advance()
    } else if (d < 1.6) this.advance()
  }
}
