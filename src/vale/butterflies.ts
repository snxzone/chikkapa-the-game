import * as T from 'three'
import { bells, surface } from './terrain.ts'

// Paired wings share one draw. Small flocks circle the flower patches,
// with slight changes in the wing beat as the camera approaches.
export function butterflies(group: T.Group) {
  const spots = [{ x: 0, z: 0 }, ...bells]
  const n = spots.length * 5
  const positions = new T.BufferAttribute(new Float32Array(n * 30), 3)
  const colors = new T.BufferAttribute(new Float32Array(n * 30), 3)
  const geom = new T.BufferGeometry()
  const faces: number[] = []
  const ink = new T.Color()
  const centers = Array.from({ length: n }, (_, i) => {
    const anchor = spots[Math.floor(i / 5)]
    const x = anchor.x + (i % 2 ? 1 : -1) * (2.8 + ((i * 3.17) % 4)),
      z = anchor.z + Math.cos(i * 8.79) * 3.2 - 1.6
    for (let k = 0; k < 2; k++) {
      const j = i * 10 + k * 5
      faces.push(j, j + 1, j + 2, j, j + 2, j + 3, j, j + 3, j + 4)
      const c = [0x199bfe, 0xfb8e16, 0xff63a2, 0xffda40, 0x19e8ed][i % 5]
      for (let p = 0; p < 5; p++) {
        ink.setHex(p === 0 ? 0x311e59 : p === 2 ? 0xfff2c5 : c)
        colors.setXYZ(j + p, ink.r, ink.g, ink.b)
      }
    }
    return { x, z, y: surface(x, z) + 1.02 }
  })
  geom.setIndex(faces)
  geom.setAttribute('position', positions)
  geom.setAttribute('color', colors)
  const mesh = new T.Mesh(geom, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  mesh.frustumCulled = false
  group.add(mesh)
  return (pos: T.Vector3, t: number) => {
    centers.forEach((c, i) => {
      const phase = t * (0.79 + (i % 3) * 0.12) + i * 4.19
      const x = c.x + Math.sin(phase) * 1.34,
        z = c.z + 0.94 * Math.cos(phase * 1.3)
      const y = c.y + 0.38 * Math.sin(phase * 3.3)
      const near = Math.max(0, 1 - Math.hypot(x - pos.x, z - pos.z) / 9)
      const flap = 0.31 + 0.92 * Math.sin(t * 18 + i + near * 3)
      const a = Math.cos(phase),
        b = Math.sin(phase)
      for (let k = 0; k < 2; k++) {
        const j = i * 10 + k * 5,
          s = (k ? 1 : -1) * Math.cos(flap),
          h = Math.sin(flap)
        const corner = (m: number, u: number, v: number) =>
          positions.setXYZ(j + m, x + u * s * a + v * b, y + u * h, z + u * s * b - v * a)
        corner(0, 0, 0)
        corner(1, 0.168, 0.138)
        corner(2, 0.15, 0.013)
        corner(3, 0.123, -0.098)
        corner(4, 0.061, -0.117)
      }
    })
    positions.needsUpdate = true
  }
}
