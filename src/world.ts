import { tall as longLimbs } from './avatar/wardrobe.ts'
import * as T from 'three'
import { createAvatar, helperLooks, type Look } from './avatar.ts'
import { createIsland } from './island.ts'
import { clamp, Round, stars, flowers, type Move } from './carnival.ts'
import { streamer, flowerPad, makeKite, makeStar, hoop, shadow, skyProps } from './props.ts'

export type View =
  'home' | 'closet' | 'story' | 'play' | 'result' | 'lobby' | 'atlas' | 'quest' | 'ending'
type Doll = ReturnType<typeof createAvatar>
const vector = new T.Vector3()
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
function lamps(parent: T.Object3D) {
  const sun = new T.DirectionalLight(0xffefcf, 2.1)
  sun.position.set(-5, 10, 6)
  const rim = new T.DirectionalLight(0xffefde, 1.15)
  rim.position.set(3, 5, -5)
  parent.add(new T.HemisphereLight(0xfffaff, 0xffe1e6, 1.83), sun, rim)
  return sun
}
export class World {
  scene = new T.Scene()
  renderer: T.WebGLRenderer
  view: View = 'home'
  round?: Round
  close = new T.PerspectiveCamera(39, 1, 0.1, 90)
  far = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 100)
  camera: T.Camera = this.close
  island = createIsland()
  sky = skyProps()
  kite = makeKite()
  ribbon = streamer()
  hills = this.island.distant.map((mesh) => mesh.clone())
  hero: Doll
  companion?: Doll
  secondShade = shadow()
  friend?: Doll
  shade = shadow()
  yaw = 0
  treasures = stars.map((s) => makeStar(!!s[2]))
  pads = flowers.map((_, i) => flowerPad(i))
  rings = [hoop(), hoop(), hoop(), hoop()]
  peers = new Map<number, { avatar: Doll; move: Move }>()
  pointer = new T.Mesh(new T.RingGeometry(0.38, 0.46, 24), new T.MeshBasicMaterial({ color: '#fff' }))
  sun: T.DirectionalLight
  factor = 1
  private photos = new Map<string, string>()
  constructor(canvas: HTMLCanvasElement, look: Look) {
    this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = T.PCFShadowMap
    this.hero = createAvatar(look)
    this.scene.add(
      this.island.root,
      this.hero.root,
      this.shade,
      this.secondShade,
      this.kite,
      this.sky.clouds,
      this.sky.balloons,
    )
    this.sun = lamps(this.scene)
    this.sun.position.multiplyScalar(2)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(1024, 1024)
    Object.assign(this.sun.shadow.camera, {
      left: -11,
      right: 11,
      top: 11,
      bottom: -11,
      near: 0.5,
      far: 50,
    })
    this.sun.shadow.normalBias = 0.032
    this.sun.shadow.bias = -0.0007
    this.sun.shadow.radius = 2.8
    stars.forEach(([x, z], i) => {
      const { group, base } = this.treasures[i]
      group.position.set(x, 1, z)
      group.rotation.x = -0.55
      base.position.set(x, 0.07, z)
      this.scene.add(group, base)
    })
    flowers.forEach(([x, z], i) => {
      this.pads[i].position.set(x, 0, z)
      this.scene.add(this.pads[i])
    })
    this.pointer.rotation.x = -Math.PI / 2
    this.scene.add(...this.rings, this.pointer, this.ribbon.trail, ...this.hills)
    this.resize()
  }
  restoreBows(count: number) {
    for (let i = 0; i < 3; i++) this.kite.getObjectByName('bow' + i)!.visible = i < count
  }
  pair(look: Look) {
    this.companion?.dispose()
    this.companion = createAvatar(look)
    this.scene.add(this.companion.root)
  }
  setLook(look: Look) {
    this.hero.dispose()
    this.hero = createAvatar(look)
    this.scene.add(this.hero.root)
  }
  // Small wardrobe thumbnails use the existing GL context and are cached per visit.
  photo(look: Look, crop: 'head' | 'body' | 'feet' | 'hands' | 'hair' = 'head') {
    const key = JSON.stringify(look) + crop
    if (this.photos.has(key)) return this.photos.get(key)!
    const tmp = new T.Scene()
    lamps(tmp)
    const model = createAvatar(look)
    tmp.add(model.root)
    const [size, y, x] = (
      longLimbs(look)
        ? {
            head: [1.63, 2.04, 0],
            body: [1.34, 1.09, 0],
            feet: [0.97, 0.37, 0],
            hands: [0.61, 0.81, 0.47],
            hair: [1.61, 2, 0],
          }
        : {
            head: [2.07, 1.78, 0],
            body: [1.56, 0.77, 0],
            feet: [0.98, 0.29, 0],
            hands: [0.69, 0.58, 0.46],
            hair: [2.15, 1.69, 0],
          }
    )[crop]
    const cam = new T.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0.1, 20)
    cam.position.set(x, y + 0.35, 6)
    cam.lookAt(x, y, 0)
    const r = this.renderer
    const prev = r.getViewport(new T.Vector4())
    const dim = 144,
      side = dim / r.getPixelRatio()
    r.setViewport(0, 0, side, side)
    r.render(tmp, cam)
    const c = document.createElement('canvas')
    c.width = c.height = dim
    c.getContext('2d')!.drawImage(r.domElement, 0, r.domElement.height - dim, dim, dim, 0, 0, dim, dim)
    r.setViewport(prev)
    model.dispose()
    const uri = c.toDataURL()
    if (this.photos.size >= 90) this.photos.clear()
    this.photos.set(key, uri)
    return uri
  }
  resize() {
    const w = innerWidth,
      h = innerHeight
    this.renderer.setPixelRatio(
      Math.min(2, devicePixelRatio, Math.sqrt(2400000 / (w * h))) * this.factor,
    )
    this.renderer.setSize(w, h, false)
    this.layout()
  }
  layout() {
    const a = innerWidth / innerHeight
    const tall = a < 0.98
    const play = this.view === 'play'
    const flight = play && this.round?.index === 2
    const closet = this.view === 'closet'
    this.camera = play ? this.far : this.close
    if (play) {
      const height = flight ? Math.max(11, 13 / a) : Math.max(20, 22 / a)
      Object.assign(this.far, {
        left: (-height * a) / 2,
        right: (height * a) / 2,
        top: height / 2,
        bottom: -height / 2,
      })
      this.far.position.set(0, flight ? 0 : 20, flight ? 24 : 17)
      this.far.lookAt(0, flight ? 0 : 0.75, 0)
      this.far.updateProjectionMatrix()
    } else {
      const title = this.view === 'home'
      const width = innerWidth
      const offset = tall ? 0 : title ? 0.241 : 0.208
      this.close.position.set(
        0,
        1.58,
        tall
          ? title
            ? Math.max(10.4, 4.78 / a)
            : 11.2
          : title
            ? Math.max(5.78, 9.35 / a)
            : a < 1.25
              ? 6.38
              : 5.53,
      )
      this.close.lookAt(0, 1.28, 0)
      this.close.setViewOffset(
        width,
        innerHeight,
        -width * offset,
        tall ? innerHeight * (title ? -0.014 : 0.292) : 0,
        width,
        innerHeight,
      )
    }
    this.camera.updateMatrixWorld()
    this.island.root.visible = !flight
    this.kite.visible = !play && !closet && (a > 1.28 || (tall && this.view !== 'home'))
    this.shade.visible = !flight
    this.ribbon.trail.visible = flight
    for (const hill of this.hills) hill.visible = flight
    this.sky.balloons.visible = !play || flight
    this.sky.clouds.visible = !play || flight
    this.treasures.forEach(({ group, base }) => {
      group.visible = base.visible = play && this.round?.index === 0
    })
    this.pads.forEach((p) => (p.visible = play && this.round?.index === 1))
    this.rings.forEach((p) => (p.visible = flight))
    this.pointer.visible = false
    if (flight) {
      this.sky.clouds.scale.setScalar(0.91)
      this.sky.clouds.position.y = -4
      this.sky.balloons.position.y = -3
    } else {
      this.sky.clouds.scale.setScalar(1)
      this.sky.clouds.position.y = 0
      this.sky.balloons.position.y = 0
    }
  }
  change(view: View, round?: Round) {
    if (this.hero.root.parent !== this.scene) this.scene.add(this.hero.root)
    this.hero.root.scale.setScalar(1)
    this.view = view
    this.round = round
    this.companion?.dispose()
    this.companion = undefined
    this.secondShade.visible = view === 'home'
    this.friend?.dispose()
    this.friend = undefined
    this.yaw = 0
    for (const { avatar } of this.peers.values()) avatar.dispose()
    this.peers.clear()
    this.layout()
  }
  peer(id: number, look: Look, move: Move) {
    if (!this.peers.has(id)) {
      const avatar = createAvatar(look)
      avatar.root.scale.setScalar(0.72)
      avatar.root.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.material.transparent = true
          obj.material.opacity = 0.58
          obj.material.depthWrite = false
          obj.castShadow = false
        }
      })
      this.scene.add(avatar.root)
      this.peers.set(id, { avatar, move })
    } else this.peers.get(id)!.move = move
  }
  project(x: number, y: number, z: number) {
    vector.set(x, y, z).project(this.camera)
    return [((vector.x + 1) * innerWidth) / 2, ((1 - vector.y) * innerHeight) / 2]
  }
  point(clientX: number, clientY: number, moveOnly = false) {
    const round = this.round
    if (!round) return
    const mouse = new T.Vector2((clientX / innerWidth) * 2 - 1, 1 - (2 * clientY) / innerHeight)
    if (round.index === 2) {
      round.flightTarget = clamp(mouse.y * this.far.top, -3.1, 3.1)
      return
    }
    if (moveOnly) return
    const caster = new T.Raycaster()
    caster.setFromCamera(mouse, this.camera)
    if (!caster.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), vector)) return
    vector.clampLength(0, 8.4)
    const { x, z } = vector
    if (round.index === 0) {
      let i = -1,
        best = Math.max(24, this.project(1, 0, 0)[0] - innerWidth / 2)
      stars.forEach(([sx, sz], j) => {
        if (round.taken[j]) return
        const [u, v] = this.project(sx, this.treasures[j].group.position.y, sz)
        const d = Math.hypot(clientX - u, clientY - v)
        if (d < best) {
          best = d
          i = j
        }
      })
      if (i < 0)
        i = stars.findIndex(([sx, sz], j) => !round.taken[j] && Math.hypot(x - sx, z - sz) < 1.2)
      if (i >= 0) {
        round.aim(stars[i][0], stars[i][1], i)
        return
      }
    } else {
      const i = flowers.findIndex(([sx, sz]) => Math.hypot(x - sx, z - sz) < 1.92)
      if (i >= 0) {
        round.flower(i)
        return
      }
    }
    round.aim(x, z)
  }
  render(t: number) {
    const time = reduced ? 0 : t
    const r = this.round
    const fly = r?.index === 2
    const hero = this.hero.root
    this.island.animate(time)
    this.sky.clouds.position.x =
      fly && r ? 4 * Math.sin(r.distance * 0.04) : 0.47 * Math.sin(time * 0.21)
    this.sky.balloons.position.x = 0.36 * Math.sin(time * 0.46)
    this.kite.position.set(
      Math.min(1.53, (innerWidth / innerHeight) * 0.89),
      2.19 + 0.072 * Math.sin(time * 2),
      -0.85,
    )
    this.kite.rotation.z = -0.23 + 0.088 * Math.sin(time * 1.65)
    this.kite.scale.setScalar(0.71)
    if (innerWidth / innerHeight < 0.98) {
      this.kite.position.set(1.42, 1.85 + 0.07 * Math.sin(time * 2), -0.72)
      this.kite.scale.setScalar(0.58)
    }
    if (!r) {
      hero.position.set(0, 0, 0)
      hero.rotation.set(0, this.yaw - 0.12, 0)
      this.hero.animate(
        time,
        this.view === 'result' ? 'win' : this.view === 'home' && time % 8 < 2.5 ? 'wave' : 'idle',
      )
      if (this.view === 'home' && this.companion) {
        const narrow = innerWidth / innerHeight < 0.98
        const gap = narrow ? 0.785 : 0.82
        this.kite.position.set(-0.03, 3.08 + 0.048 * Math.sin(time * 2), -1.25)
        this.kite.scale.setScalar(0.55)
        this.kite.rotation.z = 0.22 + 0.11 * Math.sin(time * 1.3)
        hero.position.x = -gap
        hero.rotation.y = 0.16
        this.companion.root.position.set(gap, 0, -0.28)
        this.companion.root.rotation.y = -0.22
        this.secondShade.position.set(gap, 0.024, -0.28)
        this.companion.animate(time + 2.1, time % 8 > 4 && time % 8 < 6.5 ? 'wave' : 'idle')
      }
    } else {
      const moving = Math.hypot(r.vx, r.vz) > 0.3
      hero.position.set(r.x, r.y - (fly ? 1.13 : 0), r.z)
      hero.rotation.set(0, fly ? 0.89 : r.yaw, fly ? r.vy * 0.045 : 0)
      this.hero.animate(t, r.finished ? 'win' : fly ? 'fly' : r.y ? 'jump' : moving ? 'run' : 'idle')
      if (r.index === 0)
        this.treasures.forEach(({ group, base }, i) => {
          group.visible = base.visible = !r.taken[i]
          group.position.y = (stars[i][2] ? 2.45 : 0.96) + 0.14 * Math.sin(time * 3 + i)
          group.rotation.y = 0.46 * Math.sin(time * 2 + i)
        })
      if (fly) {
        this.ribbon.update(r.time, r.y - 0.18)
        this.hills.forEach((hill, i) => {
          const x = 15 - ((r.distance * 0.31 + 6 + i * 16) % 32)
          hill.position.set(x, -4.04 - 0.42 * i, -9)
          hill.scale.setScalar(0.62 + i * 0.3)
        })
      }
      if (fly)
        this.rings.forEach((ring, i) => {
          const p = r.hoop(r.passed + i)
          ring.position.set(p.x, p.y, 0)
        })
      this.pointer.visible = !!r.destination && !fly
      if (r.destination) this.pointer.position.set(r.destination[0], 0.06, r.destination[1])
      if (r.active > 0 && !this.friend) {
        this.friend = createAvatar(helperLooks[r.helper])
        this.scene.add(this.friend.root)
      }
      if (this.friend) {
        this.friend.root.visible = r.active > 0
        const k = Math.min(1, r.active * 3, (7 - r.active) * 4)
        this.friend.root.scale.setScalar(k * 0.76)
        this.friend.root.position.set(
          r.x + (fly ? -1.82 : r.x < 0 ? 1.6 : -1.6),
          hero.position.y + 0.55 + 0.13 * Math.sin(t * 4),
          r.z - 0.72,
        )
        this.friend.root.rotation.y = fly ? 0.88 : 0
        this.friend.animate(t, fly ? 'fly' : 'wave')
      }
      for (const { avatar, move } of this.peers.values()) {
        const pos = avatar.root.position
        const next = vector.set(move.x, move.y - (fly ? 0.83 : 0), move.z)
        const dist = pos.distanceTo(next)
        pos.lerp(next, 0.26)
        avatar.root.rotation.y = fly ? 0.89 : move.yaw
        avatar.root.visible = !move.n || move.n < r.description.goal
        avatar.animate(t, fly ? 'fly' : move.y ? 'jump' : dist > 0.08 ? 'run' : 'idle')
      }
    }
    this.shade.position.set(hero.position.x, 0.024, hero.position.z)
    this.shade.scale.setScalar(1 - Math.max(0, hero.position.y) * 0.2)
    this.renderer.render(this.scene, this.camera)
  }
}
