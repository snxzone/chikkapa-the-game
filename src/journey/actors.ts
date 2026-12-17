import * as T from 'three'
import { Part, sides, tau } from '../avatar/parts.ts'
import type { Ritual } from './realms.ts'

export function ring(color: number, radius = 1, width = 0.06, opacity = 1) {
  const mesh = new T.Mesh(
    new T.RingGeometry(radius - width, radius, 64),
    new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}
export function haloTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const ctx = c.getContext('2d')!,
    fill = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
  fill.addColorStop(0, '#fff')
  fill.addColorStop(0.15, '#ffffffac')
  fill.addColorStop(0.47, '#ffffff37')
  fill.addColorStop(1, '#ffffff00')
  ctx.fillStyle = fill
  ctx.fillRect(0, 0, 96, 96)
  return new T.CanvasTexture(c)
}
export function glow(texture: T.Texture, color: number, size: number) {
  const light = new T.Sprite(
    new T.SpriteMaterial({
      map: texture,
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  )
  light.scale.setScalar(size)
  return light
}
export function shadowling(index: number, big = false) {
  const p = new Part()
  const base = ['#4a2357', '#252060', '#241746'][index] ?? '#421854'
  const trim = ['#d14552', '#366ed9', '#7841cd'][index] ?? '#7d4cd6'
  const fire = ['#ff7f2f', '#37eeff', '#f96bff'][index] ?? '#fe7956'
  const gold = '#ffd771'
  p.ellipsoid([0, 0, 0], [0.75, 0.69, 0.67], base, 0, 24)
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9
    p.ellipsoid([0.57 * Math.cos(a), -0.41, 0.46 * Math.sin(a)], [0.23, 0.22, 0.21], trim)
  }
  for (const s of sides) {
    if (index === 1) {
      // Billowing curls for the rain cloud.
      p.bead(0.55 * s, 0.28, 0, 0.34, trim)
      p.bead(0.76 * s, 0.12, 0.04, 0.22, base)
      p.ellipsoid([s * 0.61, -0.58, 0.28], [0.071, 0.19, 0.07], fire)
    } else {
      p.ellipsoid([s * 0.49, 0.47, 0], [0.215, index === 2 ? 0.58 : 0.415, 0.18], trim, -s * 0.48)
      p.ellipsoid([s * 0.53, 0.55, 0.124], [0.1, index === 2 ? 0.43 : 0.265, 0.072], fire, -s * 0.48)
    }
    p.ellipsoid([s * 0.216, 0.026, 0.631], [0.115, 0.16, 0.048], '#fff5a8', s * 0.22)
    p.ellipsoid([s * 0.2, 0.032, 0.67], [0.046, 0.083, 0.018], base, s * 0.15)
    p.ellipsoid([s * 0.378, -0.146, 0.56], [0.093, 0.041, 0.03], fire)
    if (big) {
      if (index === 1) {
        for (let i = 0; i < 4; i++) {
          p.bead(
            s * (0.49 + i * 0.22),
            0.34 + Math.sin(i * 0.91) * 0.21,
            -0.1,
            0.42 - i * 0.035,
            i % 2 ? trim : '#89cff8',
          )
          p.ellipsoid(
            [s * (0.67 + i * 0.19), -0.085 - i * 0.1, 0],
            [0.07, 0.17, 0.09],
            i % 2 ? gold : fire,
            -s * 0.27,
          )
        }
        p.cord(
          [
            [s * 0.64, 0.55, 0.02],
            [s * 0.36, 0.98, 0.1],
            [0, 1.06, 0.1],
          ],
          0.058,
          gold,
        )
      } else if (index === 2) {
        for (let i = 0; i < 5; i++) {
          p.ellipsoid(
            [s * (0.82 + i * 0.22), 0.24 + i * 0.15, -0.14],
            [0.21, 0.93 - i * 0.11, 0.12],
            i % 2 ? trim : '#9b90ff',
            -s * (0.51 + i * 0.13),
          )
          p.star(s * (0.78 + i * 0.23), -0.57 + i * 0.22, -0.12, 0.107, gold)
        }
        p.cord(
          [
            [0, 0.76, 0.077],
            [0.58 * s, 0.91, 0.04],
            [0.78 * s, 1.3, 0.02],
            [0.65 * s, 1.54, 0],
          ],
          0.081,
          gold,
        )
      } else {
        p.cord(
          [
            [s * 0.37, 0.29, 0.17],
            [s * 0.88, 0.62, 0.09],
            [s * 0.96, 1.02, -0.08],
          ],
          0.135,
          gold,
        )
        p.ellipsoid([s * 0.969, 1.043, -0.09], [0.131, 0.36, 0.12], gold, -s * 0.21)
        for (let i = 0; i < 6; i++)
          p.ellipsoid(
            [s * (0.73 + i * 0.063), 0.29 - i * 0.167, -0.078],
            [0.22, 0.57, 0.235],
            i % 2 ? trim : fire,
            -s * (1.22 + i * 0.23),
          )
      }
      p.ellipsoid([s * 0.39, 0.276, 0.528], [0.315, 0.069, 0.09], gold, s * 0.21)
    }
  }
  p.ellipsoid([0, -0.15, 0.65], [0.09, 0.056, 0.046], '#fb9b9c')
  p.star(0, 0.44, 0.523, big ? 0.22 : 0.14, fire)
  if (big) {
    p.star(0, 0.78, 0.19, 0.263, gold)
    p.bead(0, 0.77, 0.245, 0.124, fire)
    p.cord(
      [
        [-0.49, -0.42, 0.2],
        [0, -0.662, 0.4],
        [0.49, -0.42, 0.2],
      ],
      0.052,
      gold,
    )
  }
  return p.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }))
}
function painted(p: Part) {
  return p.mesh(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58 }))
}
export function feather() {
  const p = new Part()
  p.ellipsoid([0, 0.12, 0], [0.29, 0.54, 0.09], '#13a986')
  p.ellipsoid([0, 0.19, 0.064], [0.247, 0.319, 0.06], '#ffd05e')
  p.ellipsoid([0, 0.22, 0.106], [0.189, 0.239, 0.06], '#19e8ec')
  p.ellipsoid([0, 0.22, 0.141], [0.135, 0.15, 0.052], '#3d31b2')
  p.cord(
    [
      [0, -0.7, 0.04],
      [0, -0.37, 0.082],
      [0, -0.124, 0.11],
    ],
    0.028,
    '#ffdf5e',
  )
  for (const s of sides)
    for (let i = 0; i < 4; i++)
      p.ellipsoid([s * 0.17, -0.36 + i * 0.112, 0], [0.06, 0.256, 0.051], '#46dea5', -s * 0.89)
  return painted(p)
}
export function relic(ritual: Ritual, i = 0) {
  const p = new Part()
  const gold = '#ffb51c'
  if (ritual === 'lamp') {
    p.lathe(
      [
        [0, 0.37, 0.37],
        [0.13, 0.52, 0.52],
        [0.41, 0.71, 0.71],
        [0.46, 0.77, 0.77],
        [0.53, 0.76, 0.76],
        [0.54, 0.01, 0.01],
      ],
      (v) => (v.y > 0.4 ? gold : '#ba492a'),
    )
    p.ellipsoid([0, 0.91, 0], [0.202, 0.52, 0.205], '#ff8703', -0.19)
    p.ellipsoid([0, 0.783, 0.117], [0.161, 0.318, 0.12], '#fff888')
    for (let j = 0; j < 12; j++)
      p.bead(0.625 * Math.sin((j * tau) / 12), 0.324, 0.625 * Math.cos((j * tau) / 12), 0.051, gold)
  } else if (ritual === 'song') {
    const color = ['#f54983', '#21c5e1', '#9543e5'][i]
    p.lathe(
      [
        [0, 0.6, 0.6],
        [0.11, 0.61, 0.61],
        [0.24, 0.44, 0.44],
        [0.74, 0.38, 0.38],
        [0.94, 0.2, 0.2],
        [1, 0, 0],
      ],
      (v) => (v.y < 0.15 || v.y > 0.72 ? gold : color),
    )
    p.bead(0, -0.033, 0, 0.146, gold)
    p.star(0, 0.48, 0.422, 0.197, '#ffffc4')
  } else if (ritual === 'wind') {
    for (let j = 0; j < 32; j++)
      p.bead(
        1.32 * Math.sin((j * tau) / 32),
        1.32 * Math.cos((j * tau) / 32),
        0,
        0.142,
        j % 2 ? gold : '#ffee80',
      )
    for (const s of sides)
      p.cord(
        [
          [0, 0.2, 0],
          [s * 0.491, -0.26, 0],
        ],
        0.088,
        '#fff6aa',
      )
  } else {
    for (const s of sides) p.ellipsoid([s * 0.236, 0, 0], [0.36, 0.627, 0.31], gold, -s * 0.72)
    p.star(0, 0, 0.327, 0.249, '#fff7bb')
  }
  return painted(p)
}
// Feathered glider socketed to the shoulders. The two sides hinge independently.
export function wing(s: number) {
  const p = new Part()
  for (let i = 0; i < 6; i++) {
    const x = s * (1.07 - i * 0.137),
      y = 0.4 - i * 0.15
    p.ellipsoid(
      [x, y, 0],
      [0.155, 0.94 - 0.1 * i, 0.093],
      i % 2 ? '#fff9da' : '#ffce58',
      -s * (1.09 + 0.13 * i),
    )
    p.ellipsoid(
      [x * 0.8, y + 0.04, 0.066],
      [0.09, 0.61 - 0.073 * i, 0.074],
      i % 2 ? '#fc8841' : '#f4435b',
      -s * (1.09 + 0.13 * i),
    )
  }
  return painted(p)
}
