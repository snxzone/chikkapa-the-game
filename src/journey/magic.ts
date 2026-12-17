import * as T from 'three'
import { Part, tau } from '../avatar/parts.ts'
import { ground } from './realms.ts'
import type { Event, Quest } from './quest.ts'

// A rangoli drawn once, then mapped onto a horizontal circle in the scene.
function rosette() {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')!
  ctx.translate(256, 256)
  ctx.lineWidth = 4
  ctx.strokeStyle = 'white'
  for (const r of [78, 99, 221, 245]) {
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, tau)
    ctx.stroke()
  }
  for (let i = 0; i < 16; i++) {
    ctx.beginPath()
    ctx.moveTo(99, 0)
    ctx.quadraticCurveTo(129, -49, 221, 0)
    ctx.quadraticCurveTo(129, 49, 99, 0)
    ctx.moveTo(154, -4)
    ctx.lineTo(178, 0)
    ctx.lineTo(154, 4)
    ctx.closePath()
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(233, 0, 4, 0, tau)
    ctx.stroke()
    ctx.rotate(tau / 16)
  }
  const seal = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(c),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  seal.rotation.x = -Math.PI / 2
  return seal
}

function storm() {
  const p = new Part()
  for (const x of [-1, 0, 1]) {
    p.cord(
      [
        [x * 0.14, 0, 0],
        [x * 0.24 + 0.28, 1.85, 0.13],
        [x * 0.39 - 0.26, 1.74, 0],
        [x * 0.28 + 0.6, 4.21, 0],
        [x * 0.39 + 0.02, 3.94, 0],
        [x * 0.72, 9, 0],
      ],
      x ? 0.028 : 0.065,
      x ? '#5ffeff' : '#ffffff',
    )
  }
  const bolt = p.mesh(
    new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }),
  )
  bolt.castShadow = false
  return bolt
}

export class Enchantment {
  root = new T.Group()
  private seal = rosette()
  private strikes = [storm(), storm(), storm()]
  private petals = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }),
    36,
  )
  private dummy = new T.Object3D()
  private start = -10
  private long = false
  constructor() {
    this.petals.frustumCulled = false
    this.root.add(this.seal, this.petals, ...this.strikes)
  }
  reset() {
    this.start = -10
  }
  begin(e: Event, q: Quest) {
    this.start = q.time
    this.long = e.effect === 'rise' || e.effect === 'ice'
    const color = e.effect === 'bloom' ? 0xff71b6 : e.effect === 'rise' ? 0xffba22 : 0x63faff
    this.seal.material.color.setHex(color)
    this.root.position.set(e.x, ground(q.realm, e.x, e.z) + 0.32, e.z)
    this.strikes.forEach((bolt, i) => {
      const enemy = q.enemies[i]
      bolt.visible = e.effect === 'storm' && !!enemy && Math.hypot(enemy.x - e.x, enemy.z - e.z) < 11
      if (bolt.visible)
        bolt.position.set(enemy.x, ground(q.realm, enemy.x, enemy.z), enemy.z).sub(this.root.position)
    })
    for (let i = 0; i < this.petals.count; i++)
      this.petals.setColorAt(i, new T.Color(i % 3 ? color : 0xfff4b4))
    this.petals.instanceColor!.needsUpdate = true
  }
  update(q: Quest, reduced: boolean) {
    const t = q.time - this.start
    const u = t / (this.long ? 2.4 : 1.18)
    this.root.visible = u >= 0 && u < 1
    if (!this.root.visible) return
    const size = this.long ? 5.3 : 3.7
    const strength = Math.min(1, (1 - u) * 3)
    this.seal.material.opacity = 0.9 * strength
    this.seal.scale.setScalar(size * (reduced ? 1 : 1 + 0.32 * u))
    this.seal.rotation.z = reduced ? 0 : t * 0.78
    for (const bolt of this.strikes) bolt.material.opacity = Math.max(0, 1 - t * 2.4)
    this.petals.visible = !reduced
    if (reduced) return
    const m = this.dummy
    for (let i = 0; i < this.petals.count; i++) {
      const a = (tau * i) / this.petals.count + u * (i % 2 ? -1 : 1) * 1.55
      const d = size * (0.09 + Math.sqrt(u) * (0.38 + (i % 6) * 0.084))
      m.position.set(
        Math.sin(a) * d,
        Math.sin(Math.PI * u) * (0.78 + (i % 7) * 0.43) + u * 0.42,
        Math.cos(a) * d,
      )
      m.rotation.set(u * 3, a, -a + 0.5)
      m.scale.set(0.062, 0.16, 0.047).multiplyScalar(strength)
      m.updateMatrix()
      this.petals.setMatrixAt(i, m.matrix)
    }
    this.petals.instanceMatrix.needsUpdate = true
  }
}
