import { Part, sides, tau, type Point } from './parts.ts'
import { swatch, type Look } from './wardrobe.ts'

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
    part.rings(4, 20, (r, a) => {
      const px = x + r * 0.034 * Math.cos(a)
      const py = 1.423 + r * 0.017 * Math.sin(a)
      return [px, py, faceZ(px, py) + 0.006]
    }, blush)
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
  part.rings(4, 32, (r, a) => {
    const x = (r / 3) * 0.126 * Math.cos(a)
    const y = 1.338 + (r / 3) * 0.061 * Math.sin(a) + 0.055 * (x / 0.126) ** 2
    return [x, y, faceZ(x, y) + 0.007]
  }, '#571828')
  part.rings(4, 24, (r, a) => {
    const x = (r / 3) * 0.079 * Math.cos(a)
    const y = 1.31 + (r / 3) * 0.027 * Math.sin(a) + 0.015 * (x / 0.079) ** 2
    return [x, y, faceZ(x, y) + 0.012]
  }, '#fe6675')
  if (look.hair === 4) {
    for (const s of sides) {
      part.ellipsoid([s * 0.075, 1.414, 0.65], [0.088, 0.028, 0.025], ink, -s * 0.22)
    }
  }
  if (look.hair === 6) {
    for (const s of sides) {
      const points: Point[] = []
      for (let i = 0; i < 18; i++) {
        const a = i * tau / 18
        points.push([0.225 * s + 0.17 * Math.cos(a), 1.545 + 0.161 * Math.sin(a), 0.693 - 0.047 * s * Math.cos(a)])
      }
      part.cord(points, 0.018, '#562659', true)
      part.cord([[s * 0.39, 1.56, 0.646], [s * 0.55, 1.58, 0.41]], 0.016, '#562659')
    }
    part.cord([[-0.054, 1.56, 0.74], [0, 1.57, 0.741], [0.054, 1.56, 0.74]], 0.018, '#562659')
  }
}

export function makeEye() {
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
  p.rings(profile.length, 56, (r, a) => point(r, a), v => v.z > 0.46 ? cream : hat)
  if (look.hat === 0) {
    // Reuse the same contour samples as the hood so markings fit the fabric
    // from every camera angle, including the back view during running.
    const band = (angle: number, start: number, end: number, width: number, slant: number) => {
      p.rings(end - start + 1, 5, (i, _, col) => {
        const t = i / (end - start)
        const span = width * Math.sin(Math.PI * t) ** 0.61
        return point(i + start, angle + slant * t + span * (col - 2) / 2, 0.007)
      }, stripe, false)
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
      p.bead(i * 0.135, 1.96 - Math.abs(i) * 0.045, 0.493 - Math.abs(i) * 0.009, 0.101 + (i % 2) * 0.013, color)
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
        p.bead(s * (0.591 + (i % 2) * 0.05), 1.398 - i * 0.087, 0.156 + 0.008 * i, 0.11 - 0.005 * i, color)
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
      p.cord([[0, 2.084, 0.501], [s * 0.031, 2.066, 0.505], [s * 0.057, 2.074, 0.504]], 0.007, stripe)
    }
  }
  if (look.hat === 3) p.cord([[-0.127, 2.142, 0.43], [0, 2.102, 0.451], [0.127, 2.142, 0.43]], 0.015, ink)
  else p.ellipsoid([0, 2.106, 0.505], [0.038, 0.025, 0.022], look.hat === 0 ? stripe : rose)
}

function hatStyle(p: Part, look: Look) {
  const hat = swatch(look, 'hat')
  switch (look.hat) {
    case 2:
      p.lathe([[2.124, 0.423, 0.44], [2.194, 0.435, 0.433], [2.23, 0.452, 0.45]], hat)
      p.rings(5, 32, (r, a) => {
        const w = [0.432, 0.498, 0.487, 0.452, 0.388][r]!
        const y = [2.202, 2.291, 2.312, 2.304, 2.192][r]!
        const peak = r > 0 && r < 4 ? Math.max(0, Math.cos(a * 8)) * 0.156 : 0
        return [w * Math.cos(a), y + peak, w * Math.sin(a)]
      }, '#ffd83c')
      for (let i = 0; i < 8; i++) p.bead(Math.cos(i * tau / 8) * 0.475, 2.464, Math.sin(i * tau / 8) * 0.475, 0.045, gold)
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
      p.lathe([[2.047, 0.628, 0.605], [2.2, 0.526, 0.534], [2.31, 0.425, 0.441],
        [2.5, 0.263, 0.257], [2.751, 0.027, 0.023]], v => v.y === Math.fround(2.2) ? '#ca79fe' : hat)
      p.bead(0, 2.741, 0, 0.089, gold)
      p.star(0, 2.243, 0.52, 0.124, '#ffdf36')
      break
    case 7:
      for (let i = -4; i <= 4; i++) {
        const a = i * 0.312
        p.flower(Math.sin(a) * 0.635, 2.017 - 0.127 * Math.abs(a), Math.cos(a) * 0.512, 0.119,
          [rose, '#ffae09', '#fcf0ff'][(i + 4) % 3]!)
      }
      break
  }
}

export function makeHead(look: Look) {
  const head = new Part()
  const enclosed = [0, 3, 4].includes(look.hat)
  hood(head, look, enclosed)
  face(head, look)
  hairStyle(head, look, enclosed)
  if (enclosed) animal(head, look)
  else hatStyle(head, look)
  return head
}
