import { CatmullRomCurve3, Color, Vector3 } from 'three'
import { Part, sides, tau, type Point } from './parts.ts'
import { swatch, tall, type Look } from './wardrobe.ts'

const cream = '#fff4d7'
const ink = '#281523'
const stripe = '#692b1f'
const gold = '#ffbd11'
const rose = '#f34663'
const faceY = 1.555

// All expressions are fitted to the same curved cheek surface.
function faceZ(x: number, y: number) {
  return 0.348 + 0.312 * Math.sqrt(Math.max(0, 1 - (x / 0.59) ** 2 - ((y - faceY) / 0.482) ** 2))
}

function face(part: Part, look: Look) {
  const skin = swatch(look, 'skin')
  part.ellipsoid([0, faceY, 0.348], [0.59, 0.482, 0.312], skin, 0, 48)
  const blush = ['#fa7355', '#ff8872', '#df5944', '#fd855d', '#c14e3a', '#fe815c'][look.skin]!
  for (const s of sides) {
    const x = s * 0.362
    part.rings(
      4,
      20,
      (r, a) => {
        const px = x + r * 0.034 * Math.cos(a)
        const py = 1.423 + r * 0.017 * Math.sin(a)
        return [px, py, faceZ(px, py) + 0.006]
      },
      blush,
    )
    for (const dx of [-0.025, 0.012]) {
      const px = x + dx
      part.bead(px, 1.436, faceZ(px, 1.436) + 0.007, 0.008, '#ffd291')
    }
    const brow = [0.15, 0.21, 0.27, 0.313].map((d, i): Point => {
      const y = [1.733, 1.754, 1.753, 1.735][i]!
      return [s * d, y, faceZ(d, y) + 0.01]
    })
    part.cord(brow, 0.015, swatch(look, 'hair'))
  }
  part.ellipsoid([0, 1.458, 0.654], [0.04, 0.029, 0.03], skin)
  // Open smile, with a tongue fitted to the inside of the lower lip.
  part.rings(
    4,
    32,
    (r, a) => {
      const x = (r / 3) * 0.126 * Math.cos(a)
      const y = 1.338 + (r / 3) * 0.061 * Math.sin(a) + 0.055 * (x / 0.126) ** 2
      return [x, y, faceZ(x, y) + 0.007]
    },
    '#571828',
  )
  part.rings(
    4,
    24,
    (r, a) => {
      const x = (r / 3) * 0.079 * Math.cos(a)
      const y = 1.31 + (r / 3) * 0.027 * Math.sin(a) + 0.015 * (x / 0.079) ** 2
      return [x, y, faceZ(x, y) + 0.012]
    },
    '#fe6675',
  )
  accessories(part, look)
}

function accessories(part: Part, look: Look) {
  if (look.hair === 4) {
    for (const s of sides) {
      part.ellipsoid([s * 0.075, 1.414, 0.65], [0.088, 0.028, 0.025], ink, -s * 0.22)
    }
  }
  if (look.hair === 6) {
    for (const s of sides) {
      const points: Point[] = []
      for (let i = 0; i < 18; i++) {
        const a = (i * tau) / 18
        points.push([
          0.225 * s + 0.17 * Math.cos(a),
          1.545 + 0.161 * Math.sin(a),
          0.693 - 0.047 * s * Math.cos(a),
        ])
      }
      part.cord(points, 0.018, '#562659', true)
      part.cord(
        [
          [s * 0.39, 1.56, 0.646],
          [s * 0.55, 1.58, 0.41],
        ],
        0.016,
        '#562659',
      )
    }
    part.cord(
      [
        [-0.054, 1.56, 0.74],
        [0, 1.57, 0.741],
        [0.054, 1.56, 0.74],
      ],
      0.018,
      '#562659',
    )
  }
}

export function makeEye(look: Look, side: number) {
  if (tall(look)) return childEye(look, side)
  const eye = new Part()
  eye.ellipsoid([0, 0, 0], [0.108, 0.132, 0.039], '#261320', 0, 24)
  eye.ellipsoid([0, -0.007, 0.014], [0.097, 0.117, 0.034], '#a6501c', 0, 24)
  eye.ellipsoid([0, 0.018, 0.023], [0.095, 0.105, 0.035], '#231323', 0, 24)
  eye.ellipsoid([-0.033, 0.06, 0.056], [0.037, 0.04, 0.012], '#ffffff', 0, 16)
  eye.ellipsoid([0.045, -0.038, 0.053], [0.017, 0.018, 0.008], '#fff4ea')
  return eye
}

// The inside of the hood follows the forehead and cheeks. Its opening shifts
// down to make space for the animal's face above the child's own eyes.
function hood(p: Part, look: Look, enclosed: boolean) {
  const hat = swatch(look, 'hat')
  const hair = swatch(look, 'hair')
  if (!enclosed) {
    const skin = swatch(look, 'skin')
    p.ellipsoid([0, 1.68, -0.015], [0.699, 0.601, 0.586], hair, 0, 32)
    p.ellipsoid([0, 1.542, 0.176], [0.626, 0.47, 0.461], skin, 0, 32)
    for (const s of sides) {
      p.ellipsoid([s * 0.601, 1.474, 0.243], [0.11, 0.133, 0.107], skin)
      p.ellipsoid([s * 0.633, 1.475, 0.331], [0.051, 0.068, 0.023], '#c05240')
    }
    return
  }
  const profile = [
    // half width, half height, centre height, depth
    [0.538, 0.401, 1.555, 0.45],
    [0.548, 0.413, 1.555, 0.523],
    [0.568, 0.431, 1.555, 0.527],
    [0.596, 0.46, 1.56, 0.498],
    [0.63, 0.491, 1.595, 0.443],
    [0.683, 0.562, 1.64, 0.391],
    [0.736, 0.622, 1.665, 0.285],
    [0.768, 0.653, 1.676, 0.098],
    [0.768, 0.654, 1.676, -0.06],
    [0.738, 0.625, 1.67, -0.246],
    [0.663, 0.548, 1.66, -0.405],
    [0.526, 0.427, 1.64, -0.54],
    [0.401, 0.34, 1.64, -0.617],
    [0.2, 0.182, 1.64, -0.675],
    [0, 0, 1.64, -0.69],
  ]
  function point(r: number, a: number, lift = 0): Point {
    const [w, h, y, z] = profile[r]!
    return [Math.cos(a) * w! * (1 + lift), y! + h! * Math.sin(a) * (1 + lift), z! * (1 + lift)]
  }
  p.rings(
    profile.length,
    56,
    (r, a) => point(r, a),
    (v) => (v.z > 0.46 ? cream : hat),
  )
  if (look.hat === 0) {
    // Reuse the same contour samples as the hood so markings fit the fabric
    // from every camera angle, including the back view during running.
    const band = (angle: number, start: number, end: number, width: number, slant: number) => {
      p.rings(
        end - start + 1,
        5,
        (i, _, col) => {
          const t = i / (end - start)
          const span = width * Math.sin(Math.PI * t) ** 0.61
          return point(i + start, angle + slant * t + (span * (col - 2)) / 2, 0.007)
        },
        stripe,
        false,
      )
    }
    band(Math.PI / 2, 5, 13, 0.109, 0)
    for (const s of sides) {
      const side = s === 1 ? 0 : Math.PI
      band(Math.PI / 2 + s * 0.385, 6, 12, 0.087, s * 0.103)
      band(side + s * 0.122, 4, 13, 0.084, s * 0.365)
      band(side - s * 0.258, 4, 12, 0.089, -s * 0.075)
    }
  }
}

function hairStyle(p: Part, look: Look, enclosed: boolean) {
  const color = swatch(look, 'hair')
  const curls = look.hair === 1
  if (curls) {
    for (let i = -3; i <= 3; i++) {
      p.bead(
        i * 0.135,
        1.96 - Math.abs(i) * 0.045,
        0.493 - Math.abs(i) * 0.009,
        0.101 + (i % 2) * 0.013,
        color,
      )
    }
  } else {
    const swept = look.hair === 2 || look.hair === 4 || look.hair === 6
    p.ellipsoid([-0.211, 1.906, 0.497], [0.291, 0.128, 0.105], color, swept ? 0.46 : 0.39, 24)
    p.ellipsoid([0.253, 1.901, 0.489], [0.257, 0.122, 0.104], color, -0.475, 24)
    if (!swept) p.ellipsoid([0.035, 1.91, 0.543], [0.087, 0.131, 0.075], color, -0.53, 20)
  }
  for (const s of sides) {
    if (enclosed) p.ellipsoid([0.45 * s, 1.714, 0.468], [0.076, 0.184, 0.07], color, s * 0.27, 16)
    else p.ellipsoid([0.492 * s, 1.73, 0.399], [0.091, 0.208, 0.114], color, s * 0.385, 16)
    if (enclosed && look.hair !== 3) continue
    if (look.hair === 0) {
      p.bead(s * 0.666, 1.58, -0.128, 0.126, rose)
      p.ellipsoid([s * 0.789, 1.424, -0.133], [0.179, 0.23, 0.193], color, s * 0.52, 16)
    }
    if (curls) {
      for (let i = look.hat === 5 ? 1 : 0; i < 5; i++) {
        p.bead(s * (0.56 + Math.sin(i * 0.8) * 0.078), 2.02 - 0.123 * i, 0.208, 0.138, color)
      }
    }
    if (look.hair === 3) {
      for (let i = 0; i < 6; i++) {
        p.bead(
          s * (0.591 + (i % 2) * 0.05),
          1.398 - i * 0.087,
          0.156 + 0.008 * i,
          0.11 - 0.005 * i,
          color,
        )
      }
      p.flower(s * 0.632, 1.01, 0.28, 0.089, rose)
    }
  }
  if (look.hair >= 5) {
    p.bead(0, 1.715, 0.656, 0.027, '#b92238')
    if (enclosed) return
    p.ellipsoid([0, 1.902, -0.592], [0.353, 0.344, 0.288], color, 0, 20)
    for (const s of sides) p.bead(s * 0.634, 1.365, 0.333, 0.043, gold)
  }
}

function animal(p: Part, look: Look) {
  const hat = swatch(look, 'hat')
  for (const s of sides) {
    if (look.hat === 0) {
      p.ellipsoid([s * 0.547, 2.204, 0.02], [0.194, 0.247, 0.172], hat, -s * 0.68, 20)
      p.ellipsoid([s * 0.564, 2.228, 0.129], [0.134, 0.162, 0.076], stripe, -s * 0.66, 20)
      p.ellipsoid([s * 0.576, 2.245, 0.175], [0.085, 0.098, 0.052], '#ff9866', -s * 0.66)
    } else if (look.hat === 3) {
      p.bead(s * 0.378, 2.215, 0.171, 0.204, hat)
      p.bead(s * 0.378, 2.231, 0.253, 0.147, '#fffbe5')
      p.ellipsoid([s * 0.369, 2.237, 0.374], [0.071, 0.089, 0.04], ink, 0, 16)
      p.bead(s * 0.369 - 0.02, 2.262, 0.408, 0.019, '#ffffff')
      p.ellipsoid([s * 0.303, 2.071, 0.39], [0.076, 0.035, 0.03], '#fa8e75')
    } else {
      p.ellipsoid([s * 0.373, 2.418, 0.05], [0.139, 0.321, 0.112], hat, -s * 0.35, 20)
      p.ellipsoid([s * 0.382, 2.455, 0.128], [0.081, 0.236, 0.05], cream, -s * 0.35, 20)
    }
    if (look.hat !== 3) {
      p.ellipsoid([s * 0.215, 2.127, 0.404], [0.045, 0.061, 0.036], ink, 0, 16)
      p.bead(s * 0.215 - 0.012, 2.147, 0.436, 0.013, '#ffffff')
      p.ellipsoid([s * 0.051, 2.09, 0.449], [0.075, 0.057, 0.055], cream)
      p.cord(
        [
          [0, 2.084, 0.501],
          [s * 0.031, 2.066, 0.505],
          [s * 0.057, 2.074, 0.504],
        ],
        0.007,
        stripe,
      )
    }
  }
  if (look.hat === 3)
    p.cord(
      [
        [-0.127, 2.142, 0.43],
        [0, 2.102, 0.451],
        [0.127, 2.142, 0.43],
      ],
      0.015,
      ink,
    )
  else p.ellipsoid([0, 2.106, 0.505], [0.038, 0.025, 0.022], look.hat === 0 ? stripe : rose)
}

function hatStyle(p: Part, look: Look) {
  const hat = swatch(look, 'hat')
  switch (look.hat) {
    case 12: {
      for (let j = 0; j < 19; j++) {
        const a = (tau * j) / 19
        p.bead(0.618 * Math.cos(a), 2.032, 0.591 * Math.sin(a), 0.073, gold)
      }
      for (let j = -2; j <= 2; j++) {
        const x = 0.177 * j,
          y = 2.32 - 0.05 * Math.abs(j),
          r = -0.3 * j
        p.ellipsoid([x, y, 0.465], [0.131, 0.29, 0.066], hat, r)
        p.ellipsoid([x + 0.016 * j, y + 0.095, 0.52], [0.089, 0.121, 0.042], gold, r)
        p.ellipsoid([x + 0.016 * j, y + 0.097, 0.551], [0.058, 0.074, 0.032], '#213b92', r)
      }
      p.star(0, 2.098, 0.641, 0.134, gold)
      break
    }
    case 9:
    case 10:
    case 11: {
      for (let i = 0; i < 29; i++) {
        const a = (i * tau) / 29
        p.bead(Math.cos(a) * 0.624, 2.028, Math.sin(a) * 0.596, 0.052, gold)
      }
      const plumes = look.hat === 9 ? 5 : look.hat === 10 ? 7 : 4
      for (const s of sides) {
        for (let i = 0; i < plumes; i++) {
          const f = i / (plumes - 1)
          const wings = look.hat === 11
          p.ellipsoid(
            [
              s * (wings ? 0.54 + f * 0.15 : f * 0.38),
              2.11 + (1 - f) * 0.18,
              wings ? 0.26 : 0.505 - f * 0.12,
            ],
            [0.074, wings ? 0.34 - 0.18 * f : 0.25 - 0.1 * f, 0.062],
            i % 2 ? cream : hat,
            -s * (wings ? 0.55 + f * 1.02 : f * 1.13),
          )
        }
      }
      p.star(0, 2.045, 0.616, 0.16, gold)
      p.bead(0, 2.06, 0.662, 0.077, hat)
      break
    }
    case 2:
      p.lathe(
        [
          [2.124, 0.423, 0.44],
          [2.194, 0.435, 0.433],
          [2.23, 0.452, 0.45],
        ],
        hat,
      )
      p.rings(
        5,
        32,
        (r, a) => {
          const w = [0.432, 0.498, 0.487, 0.452, 0.388][r]!
          const y = [2.202, 2.291, 2.312, 2.304, 2.192][r]!
          const peak = r > 0 && r < 4 ? Math.max(0, Math.cos(a * 8)) * 0.156 : 0
          return [w * Math.cos(a), y + peak, w * Math.sin(a)]
        },
        '#ffd83c',
      )
      for (let i = 0; i < 8; i++)
        p.bead(Math.cos((i * tau) / 8) * 0.475, 2.464, Math.sin((i * tau) / 8) * 0.475, 0.045, gold)
      p.ellipsoid([0, 2.282, 0.492], [0.065, 0.081, 0.04], rose)
      break
    case 5:
      p.ellipsoid([0, 1.93, -0.042], [0.709, 0.428, 0.615], hat, 0, 32)
      p.ellipsoid([0, 2.017, 0.484], [0.659, 0.068, 0.364], '#ea2147', 0, 32)
      p.bead(0, 2.35, -0.035, 0.064, '#ffce33')
      p.star(0, 2.187, 0.464, 0.122, '#ffed58')
      break
    case 6:
      p.ellipsoid([0, 2.05, -0.05], [0.838, 0.099, 0.773], hat, 0, 32)
      p.lathe(
        [
          [2.047, 0.628, 0.605],
          [2.2, 0.526, 0.534],
          [2.31, 0.425, 0.441],
          [2.5, 0.263, 0.257],
          [2.751, 0.027, 0.023],
        ],
        (v) => (v.y === Math.fround(2.2) ? '#ca79fe' : hat),
      )
      p.bead(0, 2.741, 0, 0.089, gold)
      p.star(0, 2.243, 0.52, 0.124, '#ffdf36')
      break
    case 8:
      // A double silk bow with a gold star pin is the first map reward.
      for (const s of sides) {
        p.ellipsoid([s * 0.24, 2.386, 0.19], [0.244, 0.161, 0.105], hat, s * 0.34, 24)
        p.ellipsoid([s * 0.212, 2.361, 0.28], [0.151, 0.07, 0.041], '#ff77be', s * 0.26)
        p.ellipsoid([s * 0.23, 2.218, 0.184], [0.209, 0.083, 0.099], hat, -s * 0.49)
        p.bead(s * 0.353, 2.445, 0.287, 0.03, '#ffd784')
      }
      p.bead(0, 2.321, 0.256, 0.131, '#ffbd18')
      p.star(0, 2.32, 0.387, 0.111, '#fffb91')
      break
    case 7:
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.312
        p.flower(
          Math.sin(a) * 0.635,
          2.017 - 0.127 * Math.abs(a),
          Math.cos(a) * 0.512,
          0.119,
          [rose, '#ffae09', '#fcf0ff'][(i + 4) % 3]!,
        )
      }
      break
  }
}

export function makeHead(look: Look) {
  const head = new Part()
  const enclosed = [0, 3, 4].includes(look.hat)
  if (enclosed || look.hair < 7) hood(head, look, enclosed)
  if (tall(look)) childFace(head, look, enclosed)
  else face(head, look)
  if (look.hair >= 7) childHair(head, look, enclosed)
  else hairStyle(head, look, enclosed)
  if (enclosed) animal(head, look)
  else hatStyle(head, look)
  return head
}

// The two taller players share one articulated face. Its curved accessories
// follow a continuous cheek surface, with individual hair, lashes and smiles.
function isGirl(look: Look) {
  if ('hero' in look) return look.hero === 0
  return look.hair === 7 || (look.hair !== 8 && look.outfit === 6)
}

function childEye(look: Look, s: number) {
  const p = new Part()
  const girl = isGirl(look)
  const h = girl ? 0.101 : 0.094
  const iris = h * 0.959
  const x = -s * 0.005
  p.ellipsoid([0, 0, 0], [0.151, h, 0.056], '#fffaf7', 0, 28)
  p.ellipsoid([x, 0, 0.028], [iris, iris, 0.048], '#371b1d', 0, 24)
  p.ellipsoid(
    [x, -0.002, 0.035],
    [iris * 0.886, iris * 0.89, 0.045],
    (v) => (v.y < -0.046 ? '#994621' : v.y < 0 ? '#72321c' : '#482124'),
    0,
    24,
  )
  p.ellipsoid([x, 0.01, 0.056], [iris * 0.69, iris * 0.752, 0.029], '#19101a', 0, 24)
  p.ellipsoid([x + 0.031, 0.049, 0.08], [0.022, 0.025, 0.009], '#ffffff', 0, 14)
  p.ellipsoid([x - 0.039, -0.035, 0.075], [0.009, 0.009, 0.006], '#fffaf3')
  // The eyelids and lashes blink together with the iris.
  const lash: Point[] = []
  for (let i = 0; i <= 9; i++) {
    const a = (i / 9) * Math.PI
    lash.push([Math.cos(a) * 0.148 * s, Math.sin(a) * h + Math.cos(a) * 0.012, 0.019])
  }
  p.cord(lash, girl ? 0.012 : 0.009, '#381720')
  if (girl) {
    for (let i = 0; i < 3; i++) {
      const a = 0.38 + i * 0.197
      const edge = s * Math.cos(a) * 0.148
      const y = Math.sin(a) * h + 0.01
      p.ellipsoid(
        [edge + 0.009 * s, y + 0.011, 0.026],
        [0.009, 0.027, 0.006],
        '#381720',
        -s * (0.78 - i * 0.14),
      )
    }
  }
  return p
}

function childFace(p: Part, look: Look, enclosed: boolean) {
  const skin = swatch(look, 'skin')
  const girl = isGirl(look)
  const peach = new Color(skin)
  const cheek = new Color('#ff675a')
  const blush = Array.from(
    { length: 13 },
    (_, i) =>
      '#' +
      peach
        .clone()
        .lerp(cheek, i * 0.028)
        .getHexString(),
  )
  const ears = '#' + peach.clone().lerp(new Color('#a13821'), 0.555).getHexString()
  const simple = enclosed || look.hair < 7
  const z = (x: number, y: number) => {
    if (simple) return faceZ(x, y)
    const t = (y - 1.62) / 0.566
    return 0.18 - 0.095 * t + 0.474 * Math.sqrt(Math.max(0, 1 - t * t - (x / 0.59) ** 2))
  }
  const cheeks = (v: Vector3) => {
    const l = ((Math.abs(v.x) - 0.336) / 0.154) ** 2 + ((v.y - 1.411) / 0.096) ** 2
    return v.z < 0.35 ? skin : blush[Math.round(12 * Math.max(0, 1 - l))]!
  }
  if (simple) p.ellipsoid([0, faceY, 0.348], [0.59, 0.482, 0.312], cheeks, 0, 56)
  else {
    p.rings(
      42,
      64,
      (r, a) => {
        const angle = (r / 41) * Math.PI
        const t = -Math.cos(angle),
          d = Math.sin(angle)
        return [0.59 * d * Math.cos(a), 1.62 + 0.566 * t, 0.18 - 0.095 * t + 0.474 * d * Math.sin(a)]
      },
      cheeks,
    )
    for (const s of sides) {
      p.ellipsoid([s * 0.605, 1.434, 0.156], [0.131, 0.154, 0.081], skin, -s * 0.4, 20)
      p.ellipsoid([s * 0.618, 1.443, 0.222], [0.088, 0.109, 0.023], ears, -s * 0.39, 18)
      p.ellipsoid([s * 0.595, 1.417, 0.236], [0.051, 0.062, 0.022], skin, -s * 0.34, 14)
    }
  }
  for (const s of sides) {
    const brow: Point[] = [0.107, 0.197, 0.282, 0.363].map((x, i) => {
      const y = [1.748, 1.772, 1.772, 1.732][i]!
      return [s * x, y, z(x, y) + 0.009]
    })
    sweptLock(p, brow, girl ? 0.017 : 0.023, 0.012, girl ? '#683727' : '#412629')
  }
  const noseY = 1.426
  p.ellipsoid([0, noseY + 0.025, z(0, noseY) - 0.026], [0.038, 0.08, 0.041], skin, 0, 18)
  p.ellipsoid([0, noseY, z(0, noseY) + 0.005], [0.064, 0.036, 0.044], skin, 0, 20)
  for (const s of sides) {
    p.ellipsoid([0.036 * s, noseY - 0.016, z(0, noseY) + 0.034], [0.008, 0.005, 0.006], ears)
  }
  // A narrow lip, dark smile and inset upper teeth share a curved baseline.
  function arc(width: number, height: number, offset: number, depth: number, color: string) {
    p.rings(
      5,
      32,
      (r, a) => {
        const x = (r / 4) * width * Math.cos(a)
        const y = 1.291 + 0.036 * (x / 0.18) ** 2 + (r / 4) * height * Math.sin(a) + offset
        return [x, y, z(x, y) + depth]
      },
      color,
    )
  }
  arc(0.164, girl ? 0.039 : 0.028, -0.002, 0.009, '#e26f5c')
  arc(0.174, girl ? 0.024 : 0.016, 0.007, 0.015, '#753336')
  arc(0.14, girl ? 0.016 : 0.008, 0.011, 0.021, '#fff8f4')
  accessories(p, look)
}

// Shape tapered locks along a smooth three-dimensional spine. Keeping these
// in the same mesh as the scalp avoids a draw call for each strand.
function sweptLock(p: Part, path: Point[], width: number, depth: number, color: string) {
  const spine = new CatmullRomCurve3(path.map((point) => new Vector3(...point)))
  const steps = path.length * 3
  const front = new Vector3(0, 0, 1)
  const centres = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const tangent = spine.getTangent(t)
    const u = new Vector3().crossVectors(tangent, front).normalize()
    const v = new Vector3().crossVectors(u, tangent)
    const weight = Math.sin(t * Math.PI) ** 0.64
    return {
      origin: spine.getPoint(t),
      u: u.multiplyScalar(width * weight),
      v: v.multiplyScalar(depth * weight),
    }
  })
  p.rings(
    steps + 1,
    12,
    (i, a) => {
      const { origin, u, v } = centres[i]!
      return origin.clone().addScaledVector(u, Math.cos(a)).addScaledVector(v, Math.sin(a)).toArray()
    },
    color,
  )
}

function childHair(p: Part, look: Look, enclosed: boolean) {
  const girl = look.hair === 7
  const base = swatch(look, 'hair')
  const sheen = girl ? '#54312b' : '#352c40'
  const dark = girl ? '#281619' : '#171421'
  const cap = look.hat === 5 || look.hat === 6
  if (!enclosed) {
    p.ellipsoid([0, 1.735, -0.082], [0.638, 0.596, 0.61], base, 0, 40)
    if (!cap) p.ellipsoid([0, 2.046, 0.188], [0.531, 0.267, 0.31], base, 0, 32)
    for (const s of sides) {
      p.ellipsoid([s * 0.516, 1.766, 0.205], [0.118, 0.295, 0.172], base, s * 0.12, 22)
      sweptLock(
        p,
        [
          [s * 0.438, 2.066, 0.277],
          [s * 0.521, 1.831, 0.351],
          [s * 0.572, 1.518, 0.302],
        ],
        0.065,
        0.069,
        dark,
      )
    }
  }
  if (girl) {
    for (const s of sides) {
      // Parted fringe and softly curled twin ponytails.
      if (enclosed || cap) {
        sweptLock(
          p,
          [
            [0, 1.985, 0.49],
            [s * 0.174, 1.937, 0.541],
            [s * 0.402, 1.852, 0.513],
            [s * 0.494, 1.612, 0.419],
          ],
          0.071,
          0.069,
          base,
        )
      } else {
        sweptLock(
          p,
          [
            [s * 0.011, 2.235, 0.21],
            [s * 0.139, 2.116, 0.458],
            [s * 0.39, 1.965, 0.413],
            [s * 0.57, 1.67, 0.253],
          ],
          0.125,
          0.095,
          base,
        )
        sweptLock(
          p,
          [
            [s * 0.02, 2.23, 0.294],
            [s * 0.18, 2.128, 0.543],
            [s * 0.412, 1.981, 0.478],
            [s * 0.538, 1.823, 0.359],
          ],
          0.009,
          0.013,
          sheen,
        )
        sweptLock(
          p,
          [
            [s * 0.015, 2.212, 0.281],
            [s * 0.091, 2.066, 0.509],
            [s * 0.262, 1.989, 0.489],
            [s * 0.408, 1.926, 0.387],
          ],
          0.04,
          0.033,
          base,
        )
      }
      if (enclosed) continue
      const tie = s * 0.649
      const path: Point[] = [
        [s * 0.56, 1.79, -0.123],
        [s * 0.837, 1.794, -0.123],
        [s * 0.96, 1.576, -0.151],
        [s * 0.925, 1.302, -0.177],
        [s * 0.792, 1.192, -0.128],
        [s * 0.698, 1.276, -0.032],
      ]
      sweptLock(p, path, 0.178, 0.196, base)
      for (let i = 0; i < 3; i++) {
        const d = i * 0.047
        sweptLock(
          p,
          [
            [s * 0.632, 1.817, -0.052],
            [s * (0.806 + d), 1.84 - d, 0.015],
            [s * (0.874 + d), 1.58, 0.038],
            [s * (0.85 + d), 1.302, -0.026],
            [s * 0.716, 1.242, 0.004],
          ],
          0.035,
          0.027,
          i === 1 ? sheen : dark,
        )
      }
      p.ellipsoid([tie, 1.797, -0.12], [0.058, 0.138, 0.143], '#ffc07b', s * 0.164, 20)
      p.ellipsoid([tie + 0.036 * s, 1.8, -0.12], [0.043, 0.14, 0.144], '#ffe1a0', s * 0.164, 20)
      // Ridges follow the centre part into the hair ties at the back.
      for (let i = 0; i < 4; i++) {
        const t = i / 3
        sweptLock(
          p,
          [
            [s * 0.004, 2.296 - t * 0.77, -0.277 - 0.376 * Math.sin(t * 1.86)],
            [s * 0.213, 2.217 - t * 0.62, -0.411 - 0.248 * Math.sin(t * 1.94)],
            [s * 0.482, 2.02 - t * 0.3, -0.376 - 0.091 * t],
            [tie, 1.798, -0.12],
          ],
          0.055,
          0.032,
          base,
        )
      }
    }
  } else {
    if (!enclosed && !cap) {
      for (let i = 0; i < 7; i++) {
        const d = i / 6
        sweptLock(
          p,
          [
            [0.43, 2.086, 0.198],
            [0.251 - d * 0.18, 2.242 + d * 0.074, 0.196],
            [-0.132 - d * 0.16, 2.325 - d * 0.102, 0.087],
            [-0.478 - d * 0.068, 2.114 - d * 0.112, 0.099],
          ],
          0.089,
          0.085,
          i % 2 ? dark : base,
        )
      }
      for (let i = 0; i < 4; i++) {
        const d = i / 3
        sweptLock(
          p,
          [
            [0.133, 2.208, 0.154],
            [0.332 + d * 0.07, 2.284 - d * 0.08, 0.192],
            [0.408 + d * 0.134, 2.348 - d * 0.154, 0.151],
          ],
          0.056,
          0.037,
          i % 2 ? dark : base,
        )
      }
    }
    for (let i = 0; i < 7; i++) {
      const d = i / 6
      const tucked = enclosed || cap
      const top = tucked ? 1.979 : 2.222
      const end = 1.821 + d * 0.118 + Math.sin(i * 3.6) * 0.026
      const tx = -0.492 + d * 0.683
      const path: Point[] = tucked
        ? [
            [0.235, top, 0.465],
            [tx * 0.45 + 0.072, 1.943, 0.505],
            [tx + 0.051, end + 0.039, 0.522],
            [tx, end, 0.498 + Math.sin(Math.PI * d) * 0.084],
          ]
        : [
            [0.171 + d * 0.223, top - 0.14 * d, 0.218],
            [tx * 0.51 + 0.17, top - 0.085 - 0.043 * d, 0.439 - 0.027 * d],
            [tx + 0.083, end + 0.109, 0.457 + 0.034 * Math.sin(Math.PI * d)],
            [tx, end, 0.399 + Math.sin(Math.PI * d) * 0.146],
          ]
      sweptLock(p, path, tucked ? 0.061 : 0.094, tucked ? 0.061 : 0.09, i % 3 === 0 ? dark : base)
      if (!tucked)
        sweptLock(
          p,
          path.map(([x, y, z], j) => [x - 0.016, y + 0.01, z + [0, 0.075, 0.065, -0.015][j]!]),
          0.01,
          0.01,
          sheen,
        )
    }
  }
}
