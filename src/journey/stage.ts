import { bells, solids, surface } from '../vale/terrain.ts'
import * as T from 'three'
import { createAvatar, helperLooks } from '../avatar.ts'
import { shadow, makeKite } from '../props.ts'
import { landscape } from './landscape.ts'
import { ground, type Realm, type Place } from './realms.ts'
import { range, type Quest, type Event } from './quest.ts'
import { shadowling, feather, relic, glow, ring, haloTexture, wing } from './actors.ts'
import { Enchantment } from './magic.ts'
import type { World } from '../world.ts'

const lowMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
const ray = new T.Raycaster()
const vec = new T.Vector3()

export class Stage {
  scene = new T.Scene()
  // Leave a margin in front of the lens for overhanging foliage and particles.
  camera = new T.PerspectiveCamera(50, 1, 1.85, 190)
  land: ReturnType<typeof landscape>
  texture = haloTexture()
  cast = new T.Group()
  shade = shadow()
  other = shadow()
  kite = makeKite()
  friend?: ReturnType<typeof createAvatar>
  private last?: Quest
  private time = 0
  angle = 0
  pitch = 0
  private flightView = 0
  private chimes = bells.map((_, i) => relic('song', i % 3))
  zoom = 0
  private combatView = 0
  private magic = new Enchantment()
  private hazards = [0, 1, 2].map(() => {
    const warning = ring(0xff2141, 1, 0.047)
    const fill = ring(0xff2434, 1, 1, 0.34)
    const inside = ring(0x57ffed, 1, 0.048)
    const shadowDisc = shadow()
    const hit = glow(this.texture, 0xff9e66, 3)
    this.cast.add(warning, fill, inside, shadowDisc, hit)
    return { warning, fill, inside, shadowDisc, hit, models: [] as ReturnType<typeof shadowling>[] }
  })
  private mark = ring(0xffd338, 1, 0.07)
  private pool = ring(0x40edff, 1, 0.28)
  private signal = glow(this.texture, 0xffd43b, 3.5)
  private wings = [wing(-1), wing(1)]
  private shield = new T.Mesh(
    new T.SphereGeometry(1.3, 32, 18),
    new T.MeshBasicMaterial({ color: 0x55edff, transparent: true, opacity: 0.26, depthWrite: false }),
  )
  private trail = Array.from({ length: 18 }, () => glow(this.texture, 0xffc326, 0.53))
  private goalPieces = {
    lamp: [relic('lamp')],
    heart: [relic('heart')],
    wind: [relic('wind')],
    song: [0, 1, 2].map((i) => relic('song', i)),
  }
  private gems: ReturnType<typeof feather>[] = []
  private bolts = Array.from({ length: 6 }, () => {
    const mesh = new T.Mesh(
      new T.SphereGeometry(0.151, 10, 8),
      new T.MeshBasicMaterial({ color: 0xffffcc }),
    )
    mesh.add(glow(this.texture, 0xff7e36, 1.35))
    return mesh
  })
  private waves = Array.from({ length: 6 }, () => {
    const mesh = ring(0xffd021, 1, 0.035)
    this.cast.add(mesh)
    return { mesh, born: -5, duration: 0.6, radius: 3 }
  })
  private next = 0
  constructor(
    public realm: Realm,
    public index: number,
  ) {
    this.land = landscape(realm)
    if (realm.id === 'marigold') {
      this.camera.near = 0.22
      this.camera.far = 550
    }
    this.cast.add(...this.chimes)
    this.scene.fog = this.land.fog
    this.scene.add(this.land.group, this.cast, this.shade, this.other, this.kite)
    this.cast.add(this.magic.root)
    this.hazards.forEach((h) => {
      h.models = [shadowling(index), shadowling(index, true)]
      this.cast.add(...h.models)
    })
    this.gems = realm.treasures.map(() => feather())
    this.cast.add(
      ...this.wings,
      this.mark,
      this.pool,
      this.signal,
      this.shield,
      ...this.gems,
      ...this.bolts,
      ...this.trail,
      ...Object.values(this.goalPieces).flat(),
    )
  }
  height(p: Place) {
    return ground(this.realm, p.x, p.z)
  }
  place(o: T.Object3D, p: Place, h = 0) {
    o.position.set(p.x, this.height(p) + h, p.z)
  }
  dispose() {
    // Borrowed heroes are kept alive by World. Only free this realm's assets.
    this.friend?.dispose()
    this.land.sun.shadow.dispose()
    if ('release' in this.land) this.land.release()
    const resources = new Set<{ dispose(): void }>()
    for (const root of [this.cast, this.land.group, this.kite, this.shade, this.other]) {
      root.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
          if (o instanceof T.InstancedMesh) resources.add(o)
          if (!(o instanceof T.Sprite)) resources.add(o.geometry)
          if (o.material.map) resources.add(o.material.map)
          if (root !== this.kite) resources.add(o.material)
        }
      })
    }
    resources.forEach((o) => o.dispose())
    this.scene.clear()
  }
  project(p: Place, height: number) {
    const v = vec.set(p.x, this.height(p) + height, p.z).project(this.camera)
    return {
      x: ((1 + v.x) * innerWidth) / 2,
      y: ((1 - v.y) * innerHeight) / 2,
      visible: v.z < 1 && v.z > 0,
    }
  }
  point(q: Quest, x: number, y: number) {
    const hit = (p: Place, h: number, limit: number) => {
      const screen = this.project(p, h)
      return screen.visible && Math.hypot(x - screen.x, y - screen.y) < limit
    }
    for (const e of q.enemies) {
      if (
        hit(e, e.big ? 1.9 : 1, Math.max(31, ((e.big ? 2 : 1) * innerHeight * 0.72) / (range(e, q) + 4)))
      ) {
        q.go(e, true)
        q.fire()
        return
      }
    }
    for (const [i, p] of this.realm.treasures.entries()) {
      if (!(q.gems & (1 << i)) && hit(p, 1, 34)) {
        q.go(p)
        return
      }
    }
    if (q.roam) {
      for (const [i, p] of bells.entries()) {
        if (hit(p, 1.8, 28) && range(p, q) < 50) {
          q.visit(i)
          return
        }
      }
    }
    if (!q.enemies.length && !q.roam) {
      if (q.nextNote) {
        for (const n of [1, 2, 3]) {
          if (hit(q.bell(n), 1, 35)) {
            if (range(q, q.objective) < 6) q.ring(n)
            else q.go(q.bell(n))
            return
          }
        }
      }
      if (hit(q.goal, 0.6, 40) || hit(q.objective, q.objective.ritual === 'wind' ? 2.25 : 1, 50)) {
        q.go(q.goal)
        return
      }
    }
    ray.setFromCamera(new T.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), this.camera)
    for (let i = 0.5; i < 36; i += 0.22) {
      const p = ray.ray.at(i, vec)
      if (p.y <= this.height(p)) {
        q.go({ x: p.x, z: p.z })
        return
      }
    }
    const p = ray.ray.at(32, vec)
    q.go({ x: p.x, z: p.z })
  }
  event(e: Event, q: Quest) {
    if (e.effect === 'hint' || e.effect === 'hurt') return
    const w = this.waves[this.next++ % this.waves.length]
    w.born = q.time
    const large = ['rise', 'ice'].includes(e.effect)
    const spell = large || ['storm', 'bloom'].includes(e.effect)
    if (spell) this.magic.begin(e, q)
    w.duration = spell ? 0.82 : 0.38
    w.radius = large ? 16 : spell ? 10 : e.effect === 'win' ? 4 : 1.83
    w.mesh.material.color.setHex(
      e.effect === 'danger'
        ? 0xff3153
        : e.effect === 'bloom'
          ? 0xff77c8
          : ['ice', 'storm'].includes(e.effect)
            ? 0x39faff
            : 0xffe93e,
    )
    this.place(w.mesh, e, 0.32)
  }
  private prepare(q: Quest) {
    this.time = 0
    this.last = q
    this.angle = 0
    this.zoom = this.pitch = this.flightView = this.combatView = 0
    this.magic.reset()
    this.friend?.dispose()
    this.friend = createAvatar(helperLooks[q.helper])
    this.cast.add(this.friend.root)
    for (const w of this.waves) w.born = -5
    for (const bolt of this.bolts)
      (bolt.children[0] as T.Sprite).material.color.setHex(q.hero ? 0x42baff : 0xff4884)
  }
  private run(q: Quest, world: World, t: number, dt: number) {
    if (this.last !== q) this.prepare(q)
    const a = this.camera.aspect
    const hero = world.hero.root
    const moving = Math.hypot(q.vx, q.vz) > 0.34
    const airborne = q.soaring || q.flying || q.lifting > 0
    const base = this.height(q),
      size = 0.72 + T.MathUtils.clamp(this.realm.age - 6, 0, 6) * 0.026
    this.place(hero, q, q.y)
    hero.rotation.set(0, q.yaw, 0)
    hero.scale.setScalar(size)
    world.hero.animate(
      q.time,
      q.finished
        ? 'win'
        : airborne
          ? 'fly'
          : q.casting
            ? 'cast'
            : q.y > 0.1
              ? 'jump'
              : moving
                ? 'run'
                : 'idle',
    )
    this.place(this.shade, q, 0.046)
    this.shade.scale.setScalar(Math.max(0.36, 1 - q.y * 0.23))
    const cam = this.camera
    cam.clearViewOffset()
    cam.fov = a < 0.9 ? 60 : q.roam ? 55 : 50
    // A high combat camera keeps the hero, the target, and the ground warning in frame.
    const target = q.combat ? 1 : 0
    this.combatView += (target - this.combatView) * (lowMotion ? 1 : 1 - Math.exp(-dt * 4.5))
    const vale = this.realm.id === 'marigold'
    const follow = lowMotion ? 1 : 1 - Math.exp(-dt * 4)
    this.flightView += ((q.soaring ? 1 : 0) - this.flightView) * follow
    if (q.travelling) {
      const [view, pitch] = bells[q.target].view
      const landing = range(q, q.goal) < 18
      const aim = (landing ? view : Math.atan2(q.x - q.goal.x, q.z - q.goal.z)) - this.angle
      this.angle += Math.atan2(Math.sin(aim), Math.cos(aim)) * follow
      this.pitch += ((landing ? pitch : 0) - this.pitch) * follow
    }
    let distance =
      (a < 0.9 ? 7.54 : q.roam ? 5.84 : 6.18) + this.zoom + this.combatView * 0.83 + this.flightView * 2
    const up =
      (q.roam ? 2.21 + this.flightView * 2.56 : 3.29) + this.combatView * 1.53 + this.zoom * 0.42
    const lift = base + q.y * (q.roam ? 1 : 0.56)
    let viewHeight = up + lift + Math.sin(this.pitch) * distance
    if (vale) {
      distance *= Math.cos(this.pitch)
      for (let d = 0.4; d <= distance; d += 0.4) {
        const x = q.x + Math.sin(this.angle) * d,
          z = q.z + Math.cos(this.angle) * d
        const ground = surface(x, z)
        if (
          d >= 2.4 &&
          solids.some(
            (s) =>
              Math.abs(s.x - x) < s.r + 0.24 &&
              Math.hypot(s.x - x, s.z - z) < s.r + 0.24 &&
              ground + s.h > lift + 1.4 + ((viewHeight - lift - 1.4) * d) / distance,
          )
        ) {
          distance = d - 0.4
          viewHeight = Math.max(viewHeight, lift + 2.2)
          break
        }
        viewHeight = Math.max(viewHeight, ground + 0.64)
      }
    }
    const desired = new T.Vector3(
      q.x + Math.sin(this.angle) * distance,
      viewHeight,
      q.z + Math.cos(this.angle) * distance,
    )
    if (!this.time || cam.position.distanceTo(desired) > 12 || dt <= 0) cam.position.copy(desired)
    else cam.position.lerp(desired, 1 - Math.exp(-dt * 12))
    if (vale) cam.position.y = Math.max(cam.position.y, surface(cam.position.x, cam.position.z) + 0.42)
    const lookAhead = 2.1 - this.combatView * 0.55
    const uphill = this.realm.landscape === 'summit' ? 0.72 * (1 - this.combatView) : 0
    cam.lookAt(
      q.x - Math.sin(this.angle) * lookAhead,
      lift +
        (q.roam ? 1.94 - 0.12 * this.flightView : 1.49) -
        this.combatView * 0.58 +
        uphill -
        Math.sin(this.pitch) * 1.82,
      q.z - Math.cos(this.angle) * lookAhead,
    )
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    this.kite.scale.setScalar(q.roam ? 0.26 : 0.39)
    this.kite.visible = !q.roam || !airborne
    this.chimes.forEach((chime, i) => {
      chime.visible = q.roam && !(q.chimes & (1 << i))
      if (!chime.visible) return
      this.place(chime, bells[i], 1.34 + 0.23 * Math.sin(3 * t + i))
      chime.scale.setScalar(1.57)
      chime.rotation.set(0, this.angle, 0.23 * Math.sin(t * 4 + i))
    })
    this.kite.position.set(
      q.x + 1.22 * Math.cos(this.angle),
      base + 2.18 + q.y + 0.1 * Math.sin(t * 3),
      q.z - 0.56 - 1.22 * Math.sin(this.angle),
    )
    this.kite.rotation.set(0, this.angle, 0.21 * Math.cos(t * 2))
    this.wings.forEach((wing, i) => {
      wing.visible = airborne
      wing.position.set(q.x, hero.position.y + 1, q.z + 0.08)
      wing.rotation.set(0, q.yaw, (i ? 1 : -1) * Math.sin(q.time * 6) * 0.3)
    })
    const f = this.friend!
    f.root.visible = !!q.assist
    if (q.assist) {
      f.root.scale.setScalar(Math.min(1, q.assist * 4, (9 - q.assist) * 5) * 0.69)
      f.root.position.set(
        q.x - 1.48 * Math.cos(this.angle),
        base + 0.34 + q.y + 0.093 * Math.sin(t * 4),
        q.z + 0.23 + 1.48 * Math.sin(this.angle),
      )
      f.root.rotation.y = this.angle + 0.36
      f.animate(t, 'wave')
    }
    this.shield.visible = q.guard > 0 || q.hurt > 0.9
    this.shield.material.color.set(q.guard ? 0x65feff : 0xfe235a)
    this.shield.position.copy(hero.position)
    this.shield.position.y += 1
    this.gems.forEach((gem, i) => {
      gem.visible = !(q.gems & (1 << i))
      this.place(gem, this.realm.treasures[i], 1.01 + 0.17 * Math.sin(t * 3 + i))
      gem.rotation.set(0, this.angle + Math.sin(t) * 0.7, -0.46)
    })
    this.magic.update(q, lowMotion)
    this.hazards.forEach(({ warning, fill, inside, hit, models, shadowDisc }, i) => {
      const e = q.enemies[i]
      for (const model of models) model.visible = false
      shadowDisc.visible = !!e
      warning.visible = fill.visible = !!e?.aim
      inside.visible = !!(e?.aim && e.safe)
      hit.visible = !!e?.hit
      if (!e) return
      const m = models[e.big ? 1 : 0]
      m.visible = true
      m.scale.setScalar((e.big ? 1.86 : 0.94) * (1 - (0.17 * e.hit) / 0.22))
      this.place(m, e, (e.big ? 1.93 : 1.02) + 0.103 * Math.sin(t * 3 + i))
      m.rotation.y = Math.atan2(q.x - e.x, q.z - e.z)
      m.rotation.z = Math.sin(t * 4 + i) * 0.08
      m.material.emissive.setHex(q.stun ? 0x126abc : e.hit ? 0xf02936 : e.aim ? 0x901125 : 0x000000)
      this.place(shadowDisc, e, 0.035)
      hit.position.copy(m.position)
      if (e.aim) {
        // Conform the rings to sloped ground, including the large boss attack.
        for (const mesh of [warning, fill, inside]) {
          if (!mesh.visible) continue
          const rad =
            mesh === inside
              ? e.safe
              : mesh === warning
                ? e.radius
                : e.safe + (e.radius - e.safe) * (1 - e.timer / 1.25)
          const attr = mesh.geometry.attributes.position
          for (let j = 0; j < attr.count; j++) {
            if (mesh === fill && j < 65) {
              const a = (j * Math.PI) / 32
              const inner = e.safe / Math.max(rad, 0.001)
              attr.setXY(j, inner * Math.cos(a), inner * Math.sin(a))
            }
            attr.setZ(
              j,
              ground(this.realm, e.aim.x + rad * attr.getX(j), e.aim.z - rad * attr.getY(j)) + 0.048,
            )
          }
          attr.needsUpdate = true
          mesh.position.set(e.aim.x, 0, e.aim.z)
          mesh.scale.set(rad, rad, 1)
        }
      }
    })
    const goal = q.goal,
      objective = q.objective
    for (const [k, objects] of Object.entries(this.goalPieces))
      objects.forEach((mesh, i) => {
        mesh.visible = !q.roam && objective.ritual === k && !q.enemies.length
        if (!mesh.visible) return
        this.place(
          mesh,
          k === 'song' ? q.bell(i + 1) : objective,
          k === 'song' ? 0.66 : k === 'wind' ? 2.29 : k === 'heart' ? 1 : 0,
        )
        mesh.rotation.y = this.angle
        mesh.rotation.z = k === 'song' ? 0.08 * Math.sin(t * 4 + i) : 0
      })
    this.mark.visible = !q.roam && !q.enemies.length
    this.place(this.mark, goal, 0.102)
    this.mark.scale.setScalar(1 + 0.1 * Math.sin(t * 5))
    this.pool.visible = this.mark.visible && objective.ritual === 'wind'
    this.place(this.pool, q.windPad, 0.125)
    this.pool.scale.setScalar(1.32)
    this.place(this.signal, goal, 0.91)
    this.signal.visible = this.mark.visible
    const next = q.route(goal)
    this.trail.forEach((star, i) => {
      const d = range(q, next),
        u = (i + ((t * 2) % 1)) / this.trail.length
      const p = { x: T.MathUtils.lerp(q.x, next.x, u), z: T.MathUtils.lerp(q.z, next.z, u) }
      star.visible = !q.roam && !q.combat && d * u > 1.4 && d > 1.8
      this.place(star, p, 0.29 + Math.sin(t * 3 + i * 0.4) * 0.09)
    })
    this.bolts.forEach((o, i) => {
      const s = q.sparks[i]
      o.visible = !!s
      if (s) this.place(o, s, s.y)
    })
    this.waves.forEach((w) => {
      const phase = (q.time - w.born) / w.duration
      w.mesh.visible = phase >= 0 && phase < 1
      if (!w.mesh.visible) return
      w.mesh.material.opacity = 1 - phase * phase
      w.mesh.scale.setScalar(0.23 + w.radius * Math.pow(phase, 0.63))
    })
  }
  render(world: World, seconds: number, q?: Quest) {
    const dt = seconds - this.time
    const t = lowMotion ? 0 : seconds
    const hero = world.hero.root
    const cam = this.camera
    if (hero.parent !== this.scene) this.scene.add(hero)
    const a = innerWidth / innerHeight
    const narrow = a < 0.98
    cam.aspect = a
    this.cast.visible = !!q
    this.other.visible = !q && !!world.companion
    if (q) this.run(q, world, t, dt)
    else {
      this.last = undefined
      const pair = world.companion
      const home = world.view === 'home'
      const x = pair ? -0.84 : 0
      const distance = narrow ? (home ? Math.max(10.58, 4.99 / a) : 11.32) : Math.max(5.86, 6.6 / a)
      cam.fov = 39
      cam.position.set(0, 1.32, distance)
      cam.lookAt(0, 1.32, 0)
      cam.setViewOffset(
        innerWidth,
        innerHeight,
        narrow ? 0 : -innerWidth * (home ? 0.214 : 0.21),
        narrow ? innerHeight * (home ? -0.032 : 0.289) : 0,
        innerWidth,
        innerHeight,
      )
      cam.updateMatrixWorld()
      hero.position.set(x, ground(this.realm, x, 0), 0)
      hero.scale.setScalar(1)
      hero.rotation.set(0, world.yaw + (pair ? 0.17 : -0.125), 0)
      world.hero.animate(t, home && t % 8 < 2.4 ? 'wave' : 'idle')
      this.shade.position.set(x, hero.position.y + 0.035, 0)
      this.shade.scale.setScalar(1)
      if (pair) {
        if (pair.root.parent !== this.scene) this.scene.add(pair.root)
        pair.root.position.set(0.81, ground(this.realm, 0.81, -0.34), -0.34)
        pair.root.rotation.set(0, -0.24, 0)
        pair.animate(t + 1.5, t % 8 > 4.6 && t % 8 < 6.8 ? 'wave' : 'idle')
        this.other.position.copy(pair.root.position)
        this.other.position.y += 0.036
      }
      this.kite.visible = true
      this.kite.position.set(pair ? 0 : 1.28, (pair ? 3.22 : 2.32) + 0.068 * Math.sin(t * 2), -1.3)
      this.kite.rotation.set(0, 0, 0.21 + 0.16 * Math.sin(t))
      this.kite.scale.setScalar(pair ? 0.54 : 0.66)
    }
    this.time = seconds
    this.land.update(cam, t, q?.evening ?? false)
    if ('preview' in this.land) this.land.preview.intensity = q ? 0 : 1.13
    world.renderer.render(this.scene, cam)
  }
}
