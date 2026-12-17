// Shared by walking, camera, map, vegetation and the continuous terrain mesh.
// North is -Z. Home is on a grassy bluff at the origin.
export const limits = { west: -124, east: 124, north: -190, south: 60 }
export const sea = -14
export const skyHat = 12
export const bells = [
  {
    x: -47,
    z: -31,
    view: [0.14, -0.04],
    name: 'Mango Bazaar',
    story: 'The fruit seller saved the sweetest mango for you.',
  },
  {
    x: 41,
    z: -21,
    view: [-0.63, -0.18],
    name: 'Saffron Mill',
    story: 'The wind that spins the sails carries your kite.',
  },
  {
    x: 62,
    z: -57,
    view: [-0.79, -0.065],
    name: 'Rainbow Falls',
    story: 'A little spray tickles your nose.',
  },
  {
    x: 56,
    z: -122,
    view: [-0.71, -0.15],
    name: 'Star Orchard',
    story: 'A blossom lands on your shoulder.',
  },
  {
    x: 0,
    z: -132,
    view: [0.05, -0.25],
    name: 'Sun Palace',
    story: 'The palace echoes with tiny footsteps.',
  },
  {
    x: -73,
    z: -100,
    view: [0.35, -0.26],
    name: 'Hanuman Hill',
    story: 'A warm wind lifts the ribbons of the brave.',
  },
  {
    x: -61,
    z: 27,
    view: [0.58, -0.2],
    name: 'Banyan Shrine',
    story: 'Someone tied a golden thread to this tree.',
  },
] as const
export const allBells = (1 << bells.length) - 1
export const houses = [
  [-59, -38, 1.13],
  [-49, -43, 0.9],
  [-39, -37, 1.16],
  [-33, -27, 0.81],
  [-57, -29, 0.86],
  [-47, -19, 0.84],
  [-68, -32, 0.76],
  [-67, -21, 1.12],
  [57, -38, 0.91],
  [64, -28, 0.78],
  [30, -108, 0.89],
  [38, -113, 1.1],
  [-35, -101, 0.84],
  [-48, -114, 0.84],
  [-28, -109, 0.72],
] as const
export const mills = [
  [50, -31, 1],
  [45, -44, 0.67],
] as const
export const shrine = [-80, -118] as const
export const greatTrees = [
  [64, -131],
  [-68, 17],
] as const
// The low walls and paths are passable. Physical building cores and tree trunks
// keep the player outside the large structures. Flight can clear the smaller roofs.
export const solids = [
  ...[-1, 1].map((k) => ({ x: k * 4, z: -151.3, r: 1.57, h: 14 })),
  ...houses.map(([x, z, s]) => ({ x, z, r: 3.35 * s, h: 5.8 * s })),
  ...mills.map(([x, z, s]) => ({ x, z, r: 2.8 * s, h: 9 * s })),
  ...greatTrees.map(([x, z]) => ({ x, z, r: 1.8, h: 15 })),
  { x: 82, z: river(78), r: 7.3, h: 24 },
  { x: shrine[0], z: shrine[1], r: 6.25, h: 27 },
  { x: 0, z: -164, r: 13.3, h: 39 },
  ...[-1, 1].flatMap((s) => [
    { x: 17 * s, z: -159, r: 6, h: 25 },
    { x: 29 * s, z: -163, r: 4.3, h: 17 },
  ]),
]
export function smooth(a: number, b: number, n: number) {
  const t = Math.max(0, Math.min(1, (n - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const hill = (x: number, z: number, rx: number, rz: number) => Math.exp(-((x / rx) ** 2 + (z / rz) ** 2))
export function river(x: number) {
  return -70 + Math.sin(x * 0.088) * 3.3 + Math.sin(x * 0.051) * 5
}
export function riverWidth(x: number) {
  return 6 + 14 * Math.exp(-(((x + 43) / 31) ** 2)) + 5 * Math.exp(-(((x - 54) / 25) ** 2))
}
// Smooth distance to the road network. Branches fade naturally into the grass.
const routes = [
  [0, 7, 1, -12],
  [1, -12, -11, -41],
  [-11, -41, 0, -58],
  [0, -58, 0, -82],
  [0, -82, 8, -98],
  [8, -98, -1, -121],
  [-1, -121, 0, -155],
  [-4, -23, -47, -31],
  [-47, -31, -60, -34],
  [-47, -31, -61, 27],
  [1, -12, 22, -10],
  [22, -10, 41, -21],
  [41, -21, 62, -57],
  [62, -57, 56, -122],
  [8, -98, 56, -122],
  [-1, -121, -38, -105],
  [-38, -105, -73, -100],
  [-47, -31, -46, -54],
].map(([x, z, ex, ez], i) => ({
  x,
  z,
  dx: ex - x,
  dz: ez - z,
  d2: (ex - x) ** 2 + (ez - z) ** 2,
  w: i < 7 ? 1 : 0.72,
}))
export function pathDistance(x: number, z: number) {
  let d = 1e6
  for (const s of routes) {
    const px = x - s.x,
      pz = z - s.z
    const t = Math.max(0, Math.min(1, (px * s.dx + pz * s.dz) / s.d2))
    d = Math.min(d, ((px - t * s.dx) ** 2 + (pz - t * s.dz) ** 2) / (s.w * s.w))
  }
  return Math.sqrt(d) + 0.3 * Math.sin(x * 0.62 + z * 0.31) + 0.16 * Math.cos(z * 1.28 - x * 0.9)
}
export function terrain(x: number, z: number) {
  const lateral = smooth(3, 42, Math.abs(x))
  const valley = -12.2 * smooth(0, 48, -z) + 24 * smooth(85, 157, -z)
  const rolling =
    Math.sin(0.063 * x + 0.021 * z) * 3.8 +
    Math.sin(0.126 * z + 0.034 * x) * 2.2 +
    Math.sin(0.15 * x - 0.17 * z) * 0.6
  let h = valley + rolling * (0.15 + 0.85 * lateral) * smooth(3, 13, Math.hypot(x, z))
  h +=
    lateral *
    (hill(x - 52, z + 33, 27, 20) * 10 +
      hill(x + 79, z + 119, 26, 27) * 16 +
      hill(x - 67, z + 131, 29, 20) * 6)
  h += 6 * hill(x - 80, z + 58, 13, 15)
  // Wide terraces at the village and palace, and a shelf for the falls.
  h += (-5.4 - h) * (1 - smooth(14, 30, Math.hypot(x + 49, z + 32)))
  h += (12 - h) * (1 - smooth(15, 29, Math.hypot(x * 0.63, z + 163)))
  h += (14 - h) * (1 - smooth(14, 31, Math.hypot(x + 80, z + 118)))
  h += (2.5 - h) * (1 - smooth(9, 20, Math.hypot(x - 47, z + 28)))
  h += (6.6 - h) * (1 - smooth(11, 26, Math.hypot(x - 62, z + 129)))
  const bank = Math.abs(z - river(x)) - riverWidth(x)
  h += (Math.min(h, sea + bank * 0.3) - h) * (1 - smooth(0, 14, bank)) * (1 - smooth(79, 85, x))
  h += Math.sin(x * 0.43 + z * 0.21) * 0.13 * Math.sin(z * 0.54) * smooth(4, 21, Math.abs(x))
  // A level lookout on the western bank, with a view across the pool.
  h += (-11.7 - h) * (1 - smooth(5, 11, Math.hypot(x - 62, z + 57)))
  // Unbroken hills extend far beyond the walkable valley.
  const rim = Math.max(Math.abs(x) - 110, Math.abs(z + 65) - 111)
  h += smooth(0, 57, rim) * (12 + rolling * 1.4 + Math.sin(x * 0.143 + z * 0.082) * 5)
  return h
}
export function deck(z: number) {
  return sea + 2.2 + 1.05 * Math.cos((z + 70) * 0.097)
}
export const bridge = (x: number, z: number) => Math.abs(x) < 3.6 && Math.abs(z + 70) < 19
export function surface(x: number, z: number) {
  const land = terrain(x, z)
  if (bridge(x, z)) return Math.max(land, deck(z))
  return Math.max(sea - 0.58, land)
}
export const swimming = (x: number, z: number) => !bridge(x, z) && terrain(x, z) < sea - 0.45
export function resolve(x: number, z: number, altitude: number) {
  x = Math.max(limits.west, Math.min(limits.east, x))
  z = Math.max(limits.north, Math.min(limits.south, z))
  // A second pass resolves adjoining circular footprints at the palace gate.
  for (let pass = 0; pass < 4; pass++) {
    let moved = false
    for (const s of solids) {
      if (altitude > s.h || Math.abs(x - s.x) > s.r || Math.abs(z - s.z) > s.r) continue
      const dx = x - s.x,
        dz = z - s.z,
        d = Math.hypot(dx, dz)
      if (d < s.r - 0.0001) {
        moved = true
        x = s.x + (d ? dx / d : 0) * s.r
        z = s.z + (d ? dz / d : 1) * s.r
      }
    }
    if (!moved) break
  }
  return { x, z }
}
