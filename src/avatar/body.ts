import { Part, sides, tau, type Point } from './parts.ts'
import { swatch, tall, type Look } from './wardrobe.ts'

const cream = '#fff9dc'
const gold = '#ffb70d'
const orange = '#ff7213'
const rose = '#f72d40'
const navy = '#373151'
const white = '#fffaff'
const charcoal = '#262435'

// The school outfits share the same hip, shoulder and neck anchors as the
// costumes. The collar, pleats, seams and piping are part of the torso mesh.
function polo(p: Part, cloth: string) {
  const skirt: Point[] = [
    [0.329, 0.28, 0.22],
    [0.321, 0.419, 0.377],
    [0.335, 0.422, 0.378],
    [0.356, 0.414, 0.362],
    [0.518, 0.359, 0.28],
    [0.611, 0.307, 0.227],
  ]
  p.rings(
    skirt.length,
    96,
    (r, a) => {
      const [y, w, d] = skirt[r]!
      const crease = (0.645 - y) * 0.092 * Math.pow((1 + Math.cos(12 * a)) / 2, 3)
      return [Math.cos(a) * (w - crease), y, Math.sin(a) * (d - crease)]
    },
    (v) => (v.y < 0.334 ? '#9291a4' : '#b1b2c2'),
  )
  p.lathe(
    [
      [0.587, 0.316, 0.237],
      [0.598, 0.319, 0.241],
      [0.657, 0.298, 0.225],
      [0.663, 0.264, 0.197],
    ],
    (v) => (v.y < 0.595 ? '#84859a' : '#a4a5b7'),
  )
  p.lathe(
    [
      [0.638, 0.267, 0.203],
      [0.668, 0.311, 0.235],
      [0.71, 0.313, 0.234],
      [0.826, 0.302, 0.223],
      [0.912, 0.304, 0.19],
      [0.978, 0.247, 0.175],
      [1.019, 0.16, 0.138],
      [1.029, 0.106, 0.11],
    ],
    cloth,
  )
  p.cord(
    [
      [0, 0.837, 0.221],
      [0, 0.94, 0.187],
      [0, 1.005, 0.147],
    ],
    0.014,
    '#bb1458',
  )
  for (const s of sides) {
    p.cord(
      [
        [s * 0.151, 0.594, 0.211],
        [s * 0.165, 0.65, 0.19],
      ],
      0.012,
      '#bcbccd',
    )
  }
  p.bead(0, 0.865, 0.223, 0.013, white)
  p.bead(0, 0.934, 0.203, 0.013, white)
  // Open the collar at the front and angle the two pointed tips downwards.
  p.rings(
    4,
    41,
    (r, _, col) => {
      const a = 0.12 + ((tau - 0.24) * col) / 40
      const point = Math.max(0, 1 - Math.abs(Math.abs(Math.sin(a)) - 0.52) * 2.1)
      const y = [0.983, 0.982, 1.037, 1.045][r]! - Math.max(0, Math.cos(a)) * point * (r < 2 ? 0.066 : 0)
      const w = [0.202, 0.236, 0.18, 0.122][r]!
      return [-Math.sin(a) * w, y, Math.cos(a) * w * 0.96]
    },
    (v) => (v.y < 0.976 ? '#d31768' : '#ff4c99'),
    false,
  )
}

function tank(p: Part, cloth: string, skin: string) {
  p.lathe(
    [
      [0.434, 0.244, 0.144],
      [0.461, 0.297, 0.183],
      [0.548, 0.31, 0.185],
    ],
    charcoal,
  )
  const shirt: Point[] = [
    [0.519, 0.289, 0.199],
    [0.522, 0.336, 0.234],
    [0.539, 0.337, 0.236],
    [0.565, 0.329, 0.229],
    [0.694, 0.306, 0.214],
    [0.846, 0.298, 0.205],
    [0.94, 0.296, 0.188],
    [0.991, 0.246, 0.17],
    [1.006, 0.181, 0.149],
    [1.001, 0.163, 0.135],
    [0.988, 0.146, 0.126],
  ]
  p.rings(
    shirt.length,
    32,
    (r, a) => {
      const [y, w, d] = shirt[r]!
      const scoop = Math.max(0, Math.sin(a)) ** 2 * Math.min(1, Math.max(0, r - 5) / 3)
      return [Math.cos(a) * w, y - scoop * 0.083, Math.sin(a) * (d + scoop * 0.034)]
    },
    (v) => (v.y < 0.54 ? '#256bd2' : cloth),
  )
  // Fit the skin patch inside the curved neckline to keep the straps clear.
  const neck: Point[] = Array.from({ length: 32 }, (_, i) => {
    const a = (tau * i) / 32,
      scoop = Math.max(0, Math.sin(a)) ** 2
    return [0.181 * Math.cos(a), 1.006 - scoop * 0.083, (0.149 + scoop * 0.034) * Math.sin(a)]
  })
  p.rings(
    2,
    32,
    (r, a, col) => (r ? [0.117 * Math.cos(a), 1.032, 0.107 * Math.sin(a)] : neck[col]!),
    skin,
  )
  p.cord(neck, 0.011, '#2962bd', true)
}

export function makeBody(look: Look) {
  const p = new Part()
  const style = look.outfit
  const cloth = swatch(look, 'outfit')
  if (style === 6 || style === 7) {
    const skin = swatch(look, 'skin')
    p.lathe(
      [
        [0.91, 0.171, 0.155],
        [1.022, 0.122, 0.119],
        [1.177, 0.126, 0.117],
      ],
      skin,
    )
    if (style === 6) polo(p, cloth)
    else tank(p, cloth, skin)
    return p
  }
  p.ellipsoid([0, 0.53, 0], [0.328, 0.183, 0.257], style === 0 ? '#014f70' : navy, 0, 20)
  p.lathe(
    [
      [0.447, 0.18, 0.185],
      [0.462, 0.306, 0.251],
      [0.501, 0.359, 0.273],
      [0.562, 0.371, 0.286],
      [0.756, 0.343, 0.273],
      [0.88, 0.324, 0.25],
      [0.98, 0.263, 0.209],
      [1.074, 0.18, 0.165],
      [1.118, 0, 0],
    ],
    cloth,
  )
  if (style === 1) {
    p.lathe(
      [
        [0.435, 0.214, 0.189],
        [0.397, 0.401, 0.305],
        [0.427, 0.419, 0.319],
        [0.468, 0.421, 0.317],
        [0.521, 0.425, 0.321],
        [0.679, 0.362, 0.282],
      ],
      (v) => (v.y < 0.45 ? cream : '#ff69a5'),
    )
    p.ellipsoid([0, 0.688, 0], [0.372, 0.059, 0.294], '#c92057', 0, 24)
    for (const s of sides) p.ellipsoid([s * 0.078, 0.694, 0.301], [0.097, 0.058, 0.036], cream, s * 0.34)
    p.bead(0, 0.698, 0.329, 0.041, gold)
    p.flower(0, 0.868, 0.269, 0.073, '#fff0e2')
  } else if (style === 3) {
    p.lathe(
      [
        [0.372, 0.367, 0.274],
        [0.392, 0.386, 0.295],
        [0.421, 0.389, 0.294],
        [0.461, 0.387, 0.293],
        [0.65, 0.367, 0.293],
      ],
      (v) => (v.y < 0.422 ? '#cf3c16' : cloth),
    )
    p.cord(
      [
        [0, 0.634, 0.29],
        [0, 0.802, 0.265],
        [0, 1, 0.213],
      ],
      0.022,
      '#d8441a',
    )
    for (let i = 0; i < 4; i++) p.bead(0, 0.675 + i * 0.072, 0.304 - i * 0.011, 0.019, cream)
  } else if (style === 4) {
    for (const s of sides) {
      p.cord(
        [
          [s * 0.149, 0.787, 0.22],
          [s * 0.179, 0.925, 0.165],
          [s * 0.235, 1.004, 0.094],
        ],
        0.054,
        '#1152ad',
      )
      p.bead(s * 0.149, 0.79, 0.271, 0.038, gold)
    }
    p.ellipsoid([0, 0.64, 0.251], [0.156, 0.105, 0.072], '#1152ad')
    p.star(0, 0.643, 0.32, 0.069, gold)
  } else {
    const trim = style === 2 ? '#ba8bff' : gold
    p.lathe(
      [
        [0.481, 0.354, 0.283],
        [0.504, 0.373, 0.292],
        [0.537, 0.377, 0.294],
        [0.554, 0.363, 0.282],
      ],
      trim,
    )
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
      for (const i of [0, 1])
        p.ellipsoid(
          [0.407 - i * 0.101, 0.891 - i * 0.063, -0.299],
          [0.101, 0.04, 0.272],
          scarf,
          [-0.392 - i * 0.39, -0.897 + i * 0.58, 0.075],
          16,
        )
      p.ellipsoid([0, 0.72, -0.279], [0.291, 0.254, 0.141], orange, 0, 16)
      p.ellipsoid([0, 0.773, -0.311], [0.27, 0.174, 0.143], gold, 0, 16)
      p.bead(0, 0.697, -0.447, 0.047, cream)
    } else {
      p.ellipsoid([0, 0.67, -0.349], [0.414, 0.399, 0.071], scarf, [0.413, 0, 0], 20)
    }
  }
  return p
}

function bareHand(arm: Part, side: number, color: string) {
  arm.ellipsoid([0, -0.456, 0], [0.063, 0.069, 0.084], color, 0, 16)
  // Relaxed, slightly cupped fingers with the thumb facing forwards.
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.03
    const length = [0.036, 0.044, 0.048, 0.043][i]!
    arm.ellipsoid(
      [-side * (0.004 + z * 0.72), -0.481 - length * 0.68, z],
      [0.022, length, 0.021],
      color,
      [z * -2.5, 0, -side * 0.235],
      10,
    )
  }
  arm.ellipsoid([-side * 0.03, -0.459, 0.072], [0.03, 0.055, 0.031], color, [
    -0.45,
    0.21 * side,
    -side * 0.48,
  ])
}

export function makeArm(look: Look, side: number) {
  const arm = new Part()
  const skin = swatch(look, 'skin')
  const glove = swatch(look, 'gloves')
  const color = look.outfit === 4 ? '#ffc91d' : swatch(look, 'outfit')
  const trim = look.gloves === 0 ? orange : cream
  const casual = look.outfit === 6 || look.outfit === 7
  if (casual || look.gloves === 1) {
    arm.lathe(
      [
        [-0.446, 0.049, 0.054],
        [-0.413, 0.055, 0.059],
        [-0.368, 0.063, 0.066],
        [-0.287, 0.08, 0.081],
        [-0.24, 0.074, 0.074],
        [-0.148, 0.086, 0.093],
        [-0.035, 0.104, 0.11],
        [0.013, 0.099, 0.11],
        [0.05, 0.075, 0.086],
        [0.069, 0.005, 0.006],
      ],
      skin,
    )
  }
  if (look.outfit === 6) {
    const sleeve: Point[] = [
      [-0.175, 0.078, 0.084],
      [-0.174, 0.119, 0.125],
      [-0.159, 0.121, 0.126],
      [-0.019, 0.122, 0.131],
      [0.043, 0.105, 0.118],
      [0.073, 0.075, 0.088],
      [0.09, 0, 0],
    ]
    arm.lathe(sleeve, (v) => (v.y < -0.16 ? '#de246e' : color))
    arm.rings(
      5,
      5,
      (r, _, col) => {
        const [y, w, d] = sleeve[r + 1]!
        const a = (side > 0 ? 0.43 : Math.PI - 0.955) + (0.525 * col) / 4
        return [Math.cos(a) * (w + 0.003), y, Math.sin(a) * (d + 0.003)]
      },
      white,
      false,
    )
    if (side < 0 && look.gloves === 1) {
      arm.lathe(
        [
          [-0.411, 0.056, 0.061],
          [-0.406, 0.07, 0.072],
          [-0.392, 0.07, 0.072],
          [-0.387, 0.059, 0.061],
        ],
        gold,
      )
      arm.bead(-0.047, -0.403, 0.054, 0.019, '#ffcc32')
    }
  } else if (!casual) {
    arm.ellipsoid([0, -0.135, 0], [0.123, 0.239, 0.127], color, 0, 16)
    arm.ellipsoid([0, -0.259, 0], [0.124, 0.071, 0.131], trim, 0, 16)
  }
  if (look.gloves === 1) {
    bareHand(arm, side, skin)
    return arm
  }
  const y = casual ? -0.058 : 0
  if (casual) arm.ellipsoid([0, -0.342, 0], [0.117, 0.05, 0.125], trim, 0, 16)
  arm.ellipsoid([0, y - 0.395, 0.023], [0.141, 0.161, 0.15], glove, 0, 16)
  arm.ellipsoid([0, y - 0.351, 0.142], [0.066, 0.092, 0.069], glove, [0.375, 0, 0])
  if (look.gloves === 2) arm.flower(0, y - 0.408, 0.17, 0.053, '#fff9db')
  if (look.gloves === 5) arm.star(0, y - 0.413, 0.183, 0.056, gold)
  return arm
}

function socks(leg: Part, look: Look, ankle: number) {
  const grey = look.shoes === 6
  const top = (grey ? -0.187 : -0.234) + (tall(look) ? 0 : 0.071)
  const cloth = grey ? '#cecedb' : white
  leg.lathe(
    [
      [ankle - 0.047, 0.088, 0.092],
      [ankle + 0.02, 0.093, 0.099],
      [top - 0.054, 0.106, 0.107],
      [top - 0.022, 0.111, 0.112],
      [top - 0.006, 0.111, 0.112],
      [top, 0.108, 0.109],
      [top, 0.085, 0.085],
    ],
    cloth,
  )
  for (const offset of [0.016, 0.034]) {
    const y = top - offset
    leg.lathe(
      [
        [y - 0.008, 0.112, 0.113],
        [y, 0.112, 0.113],
      ],
      grey ? '#aaaab9' : '#21223b',
    )
  }
}

export function makeLeg(look: Look, side: number) {
  const leg = new Part()
  const shoe = swatch(look, 'shoes')
  const trim = [gold, '#ff8fbc', '#ac9cfe', '#49f7d1', '#ff592d', '#309dec', '#dbd9ef', '#18449f'][
    look.shoes
  ]!
  // The taller rig stretches the leg from the hip. Map shoe heights back
  // towards the sole to keep tread, straps and laces at their natural size.
  const scale = tall(look) ? 0.46 : 1
  const y = (height: number) => -0.491 + height * scale
  const ankle = y(0.239)
  const athletic = look.outfit === 7
  const casual = look.outfit === 6 || athletic
  const sneakers = look.shoes === 6 || look.shoes === 7
  if (casual || sneakers || tall(look)) {
    leg.lathe(
      [
        [ankle - 0.018, 0.079, 0.081],
        [-0.225, 0.099, 0.098],
        [-0.19, 0.105, 0.105],
        [-0.126, 0.111, 0.115],
        [-0.02, 0.133, 0.14],
        [0.05, 0.131, 0.141],
      ],
      casual ? swatch(look, 'skin') : look.outfit === 3 ? cream : navy,
    )
    if (athletic) {
      leg.lathe(
        [
          [-0.125, 0.098, 0.109],
          [-0.127, 0.159, 0.165],
          [-0.113, 0.159, 0.168],
          [0.011, 0.153, 0.166],
          [0.054, 0.129, 0.151],
          [0.058, 0.069, 0.082],
        ],
        (v) => (v.x * side > 0.11 && Math.abs(v.z) < 0.032 ? white : charcoal),
      )
    }
  } else {
    leg.ellipsoid([0, -0.105, 0], [0.14, 0.203, 0.137], look.outfit === 3 ? cream : navy, 0, 16)
  }
  if (sneakers) socks(leg, look, ankle)
  else {
    leg.ellipsoid([0, y(0.277), 0], [0.151, 0.071 * scale, 0.143], cream, 0, 16)
    leg.ellipsoid([0, y(0.222), 0], [0.16, 0.071 * scale, 0.149], trim, 0, 16)
  }
  leg.lathe(
    [
      [y(0), 0, 0],
      [y(0), 0.129, 0.183],
      [y(0.016), 0.162, 0.217],
      [y(0.049), 0.169, 0.226],
      [y(0.08), 0.161, 0.219],
      [y(0.082), 0, 0],
    ],
    sneakers ? (v) => (v.y < y(0.015) ? (look.shoes === 6 ? trim : charcoal) : white) : cream,
    0,
    0.057,
  )
  leg.ellipsoid([0, y(0.127), 0.062], [0.163, 0.111 * scale, 0.213], shoe, 0, 20)
  if (sneakers) {
    leg.ellipsoid([0, y(0.168), -0.009], [0.145, 0.104 * scale, 0.141], shoe, 0, 16)
    leg.ellipsoid([0, y(0.214), 0.093], [0.083, 0.088 * scale, 0.075], trim, 0, 16)
    if (look.shoes === 6) {
      for (const i of [0, 1]) {
        const center: Point = [0, y(0.271 - 0.038 * i), 0.133 + 0.053 * i]
        leg.ellipsoid(center, [0.109, 0.026 * scale, 0.042], trim, [0.47 * scale, 0, 0])
        leg.ellipsoid([0, center[1] + 0.012 * scale, center[2]], [0.105, 0.024 * scale, 0.037], white, [
          0.47 * scale,
          0,
          0,
        ])
      }
    } else {
      for (const i of [0, 1, 2]) {
        const z = 0.129 + i * 0.037
        const h = 0.275 - i * 0.028
        leg.cord(
          [
            [-0.084, y(h - 0.029), z - 0.01],
            [0, y(h + 0.011), z],
            [0.084, y(h - 0.03), z + 0.01],
          ],
          0.01,
          white,
        )
      }
    }
  } else if (look.shoes === 1) leg.flower(0, y(0.166), 0.247, 0.071, cream)
  else {
    for (let i = 0; i < 2; i++) {
      const lace = look.shoes === 4 ? [rose, '#3293e9'][i]! : cream
      leg.ellipsoid([0, y(0.228 - 0.02 * i), 0.159 + 0.049 * i], [0.085, 0.014 * scale, 0.021], lace, [
        0.43 * scale,
        0,
        0,
      ])
    }
  }
  leg.ellipsoid([side * 0.157, y(0.117), 0.042], [0.024, 0.032 * scale, 0.032], trim)
  return leg
}
