import { Part, sides } from './parts.ts'
import { swatch, type Look } from './wardrobe.ts'

const cream = '#fff9dc'
const gold = '#ffb70d'
const orange = '#ff7213'
const rose = '#f72d40'
const navy = '#373151'

export function makeBody(look: Look) {
  const p = new Part()
  const style = look.outfit
  const cloth = swatch(look, 'outfit')
  p.ellipsoid([0, 0.53, 0], [0.328, 0.183, 0.257], style === 0 ? '#014f70' : navy, 0, 20)
  p.lathe([[0.447, 0.18, 0.185], [0.462, 0.306, 0.251], [0.501, 0.359, 0.273],
    [0.562, 0.371, 0.286], [0.756, 0.343, 0.273], [0.88, 0.324, 0.25],
    [0.98, 0.263, 0.209], [1.074, 0.18, 0.165], [1.118, 0, 0]], cloth)
  if (style === 1) {
    p.lathe([[0.435, 0.214, 0.189], [0.397, 0.401, 0.305], [0.427, 0.419, 0.319],
      [0.468, 0.421, 0.317], [0.521, 0.425, 0.321], [0.679, 0.362, 0.282]],
      v => v.y < 0.45 ? cream : '#ff69a5')
    p.ellipsoid([0, 0.688, 0], [0.372, 0.059, 0.294], '#c92057', 0, 24)
    for (const s of sides) p.ellipsoid([s * 0.078, 0.694, 0.301], [0.097, 0.058, 0.036], cream, s * 0.34)
    p.bead(0, 0.698, 0.329, 0.041, gold)
    p.flower(0, 0.868, 0.269, 0.073, '#fff0e2')
  } else if (style === 3) {
    p.lathe([[0.372, 0.367, 0.274], [0.392, 0.386, 0.295], [0.421, 0.389, 0.294],
      [0.461, 0.387, 0.293], [0.65, 0.367, 0.293]], v => v.y < 0.422 ? '#cf3c16' : cloth)
    p.cord([[0, 0.634, 0.29], [0, 0.802, 0.265], [0, 1, 0.213]], 0.022, '#d8441a')
    for (let i = 0; i < 4; i++) p.bead(0, 0.675 + i * 0.072, 0.304 - i * 0.011, 0.019, cream)
  } else if (style === 4) {
    for (const s of sides) {
      p.cord([[s * 0.149, 0.787, 0.22], [s * 0.179, 0.925, 0.165], [s * 0.235, 1.004, 0.094]], 0.054, '#1152ad')
      p.bead(s * 0.149, 0.79, 0.271, 0.038, gold)
    }
    p.ellipsoid([0, 0.64, 0.251], [0.156, 0.105, 0.072], '#1152ad')
    p.star(0, 0.643, 0.32, 0.069, gold)
  } else {
    const trim = style === 2 ? '#ba8bff' : gold
    p.lathe([[0.481, 0.354, 0.283], [0.504, 0.373, 0.292], [0.537, 0.377, 0.294],
      [0.554, 0.363, 0.282]], trim)
    p.ellipsoid([0, 0.743, 0.255], [0.157, 0.161, 0.039], style === 0 ? '#006d83' : navy, 0, 24)
    p.ellipsoid([0, 0.752, 0.265], [0.146, 0.146, 0.038], cream, 0, 24)
    if (style === 2) {
      p.ellipsoid([0.037, 0.792, 0.285], [0.115, 0.117, 0.046], navy, 0, 20)
      p.star(0.052, 0.801, 0.331, 0.072, gold)
    } else {
      p.star(0, 0.756, 0.308, 0.136, orange)
      p.star(0, 0.768, 0.314, 0.121, '#ffc715')
    }
  }
  if (style === 0 || style === 5) {
    const scarf = style === 0 ? rose : '#2e69f7'
    p.ellipsoid([0, 1.003, 0], [0.339, 0.088, 0.296], scarf, -0.036, 24)
    p.bead(0.257, 0.97, -0.141, 0.091, scarf)
    if (style === 0) {
      for (const i of [0, 1]) p.ellipsoid([0.407 - i * 0.101, 0.891 - i * 0.063, -0.299],
        [0.101, 0.04, 0.272], scarf, [-0.392 - i * 0.39, -0.897 + i * 0.58, 0.075], 16)
      p.ellipsoid([0, 0.72, -0.279], [0.291, 0.254, 0.141], orange, 0, 16)
      p.ellipsoid([0, 0.773, -0.311], [0.27, 0.174, 0.143], gold, 0, 16)
      p.bead(0, 0.697, -0.447, 0.047, cream)
    } else {
      p.ellipsoid([0, 0.67, -0.349], [0.414, 0.399, 0.071], scarf, [0.413, 0, 0], 20)
    }
  }
  return p
}

export function makeArm(look: Look) {
  const arm = new Part()
  const glove = swatch(look, look.gloves === 1 ? 'skin' : 'gloves')
  const color = look.outfit === 4 ? '#ffc91d' : swatch(look, 'outfit')
  const trim = look.gloves === 0 ? orange : cream
  arm.ellipsoid([0, -0.135, 0], [0.123, 0.239, 0.127], color, 0, 16)
  arm.ellipsoid([0, -0.259, 0], [0.124, 0.071, 0.131], trim, 0, 16)
  arm.ellipsoid([0, -0.395, 0.023], [0.141, 0.161, 0.15], glove, 0, 16)
  arm.ellipsoid([0, -0.351, 0.142], [0.066, 0.092, 0.069], glove, [0.375, 0, 0])
  if (look.gloves === 2) arm.flower(0, -0.408, 0.17, 0.053, '#fff9db')
  if (look.gloves === 5) arm.star(0, -0.413, 0.183, 0.056, gold)
  return arm
}

export function makeLeg(look: Look, side: number) {
  const leg = new Part()
  const shoe = swatch(look, 'shoes')
  const trim = [gold, '#ff8fbc', '#ac9cfe', '#49f7d1', '#ff592d', '#309dec'][look.shoes]!
  leg.ellipsoid([0, -0.105, 0], [0.14, 0.203, 0.137], look.outfit === 3 ? cream : navy, 0, 16)
  leg.ellipsoid([0, -0.214, 0], [0.151, 0.071, 0.143], cream, 0, 16)
  leg.ellipsoid([0, -0.269, 0], [0.16, 0.071, 0.149], trim, 0, 16)
  leg.lathe([[-0.491, 0, 0], [-0.491, 0.129, 0.183], [-0.475, 0.162, 0.217], [-0.442, 0.169, 0.226],
    [-0.411, 0.161, 0.219], [-0.409, 0, 0]], cream, 0, 0.057)
  leg.ellipsoid([0, -0.364, 0.062], [0.163, 0.111, 0.213], shoe, 0, 20)
  if (look.shoes === 1) leg.flower(0, -0.325, 0.247, 0.071, cream)
  else {
    for (let i = 0; i < 2; i++) {
      const lace = look.shoes === 4 ? [rose, '#3293e9'][i]! : cream
      leg.ellipsoid([0, -0.263 - 0.02 * i, 0.159 + 0.049 * i], [0.085, 0.014, 0.021], lace, [0.43, 0, 0])
    }
  }
  leg.bead(side * 0.157, -0.374, 0.042, 0.032, trim)
  return leg
}
