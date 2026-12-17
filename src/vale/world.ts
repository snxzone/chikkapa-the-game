import * as T from 'three'
import { meadow, shadeField } from './meadow.ts'
import { atmosphere } from './sky.ts'
import { places } from './places.ts'
import { grove } from './grove.ts'
import { butterflies } from './butterflies.ts'
import { water } from './water.ts'

export function valley() {
  let seed = 14213
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return (seed >>> 0) / 4294967296
  }
  const group = new T.Group()
  const sky = atmosphere()
  const preview = new T.DirectionalLight(0xffebdc, 1.13)
  preview.position.set(0.3, 1, 4)
  group.add(preview)
  const shade = shadeField()
  const forest = grove(group, sky, random, shade.cast)
  const { grass, floor, flowers, grid } = meadow(sky, random, shade.data)
  const spin = places(group, sky)
  const flow = water(group, sky, grid, random)
  group.add(sky.dome, sky.sun, sky.sun.target, sky.fill, sky.rim, floor, grass, flowers)
  const flutter = butterflies(group)
  const flock = new T.BufferGeometry()
  const p = new T.BufferAttribute(new Float32Array(12 * 18), 3)
  flock.setAttribute('position', p)
  const birds = new T.Mesh(flock, new T.MeshBasicMaterial({ color: 0x332747, side: T.DoubleSide }))
  birds.frustumCulled = false
  group.add(birds)
  const n = 132
  const petals = new T.BufferGeometry(),
    v = new T.BufferAttribute(new Float32Array(n * 3), 3)
  petals.setAttribute('position', v)
  const drift = new T.Points(petals, new T.PointsMaterial({ color: 0xffed89, size: 0.039 }))
  drift.frustumCulled = false
  group.add(drift)
  let last = 0,
    dusk = 0
  function update(cam: T.Camera, t: number, evening = false) {
    const f = 1 - Math.exp(-Math.abs(t - last) * 2.5)
    dusk += (Number(evening) - dusk) * (t === 0 ? 1 : f)
    last = t
    sky.light(cam, t, dusk)
    forest(cam)
    flutter(cam.position, t)
    spin(t)
    flow(t)
    for (let i = 0; i < 12; i++) {
      const a = t * 0.108 + 0.057 * i
      const x = 61 * Math.sin(a) + (i % 3) * 3,
        z = 42 * Math.cos(a) - 68 - (i % 4) * 4,
        y = 16 + Math.sin(i) * 3
      for (let j = 0; j < 2; j++) {
        const k = i * 6 + j * 3,
          s = j ? 1 : -1
        p.setXYZ(k, x - 0.42, y, z)
        p.setXYZ(k + 1, x, y, z + 0.39 * s)
        p.setXYZ(k + 2, x + 0.79 * s, y + 0.47 * Math.cos(5 * t + i), z + 1.21 * s)
      }
    }
    p.needsUpdate = true
    const wrap = (a: number, c: number, r: number) => a - r * Math.round((a - c) / r)
    for (let i = 0; i < n; i++)
      v.setXYZ(
        i,
        wrap(i * 7.827 + t * 0.72, cam.position.x, 29),
        wrap(i * 1.197 + Math.sin(i * 0.94 + t), cam.position.y, 11),
        wrap(i * 5.432 + t * 0.27, cam.position.z, 29),
      )
    v.needsUpdate = true
  }
  return {
    group,
    update,
    preview,
    sun: sky.sun,
    fog: sky.fog,
    release() {
      grid.dispose()
      sky.texture.dispose()
    },
  }
}
