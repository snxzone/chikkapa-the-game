import * as T from 'three'
import { Scenery } from '../island.ts'
import { deck, greatTrees, houses, mills, shrine, terrain } from './terrain.ts'
import { grain, type Sky } from './sky.ts'

type Point = [number, number, number]
const tau = 2 * Math.PI
const cube = new T.BoxGeometry()
const drum = new T.CylinderGeometry(1, 1, 1, 16)
const terrace = new T.CylinderGeometry(1.1, 1, 1, 16)
const finial = new T.ConeGeometry(1, 1, 12)
const hip = new T.CylinderGeometry(0.32, 1, 1, 4).rotateY(Math.PI / 4)
const globe = new T.SphereGeometry(1, 10, 8)
const arch = new T.CircleGeometry(1, 12, 0, Math.PI)
const dome = new T.LatheGeometry(
  [
    [1, 0],
    [1.09, 0.26],
    [1.02, 0.58],
    [0.8, 0.82],
    [0.43, 1.02],
    [0.18, 1.17],
    [0, 1.48],
  ].map((p) => new T.Vector2(...p)),
  24,
)
const cream = 0xffe2ab,
  white = 0xfff3d2,
  coral = 0xd05430,
  brick = 0x902d27,
  maroon = 0x751e29,
  gold = 0xffb224,
  teal = 0x088795,
  wood = 0x70352a,
  ink = 0x35203c
const palette = [coral, teal, 0xe28b26, 0xb23252, 0x506ba9]
function material() {
  const paint = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  paint.onBeforeCompile = (sh) => {
    sh.vertexShader =
      'varying vec3 masonry;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nmasonry=position;')
    sh.fragmentShader =
      'varying vec3 masonry;\n' +
      grain +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `
     #include <color_fragment>
     vec2 st=masonry.xz*.73+masonry.y;
     float variation=.45*noise(st)+.33*noise(st*4.3)+.22*noise(st*21.);
     diffuseColor.rgb*=.86+variation*.26;
   `,
      )
  }
  return paint
}

// Local builders batch fixed parts by district. Only moving sails, lights and
// fabric need separate draws. Model north faces away from the starting hill.
export function places(group: T.Group, sky: Sky) {
  let b = new Scenery()
  const cloth = new Scenery(),
    lights = new Scenery()
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) =>
    b.part(cube, [x, y, z], [w, h, d], c)
  const tower = (
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: number,
    g: T.BufferGeometry = drum,
  ) => b.part(g, [x, y + h * 0.5, z], [r, h, r], c)
  const batch = () => {
    const m = b.mesh(material())
    m.receiveShadow = m.castShadow = true
    group.add(m)
    b = new Scenery()
  }
  function flag(x: number, y: number, z: number, s: number) {
    b.between([x, y, z], [x, y + s * 3, z], s * 0.048, wood)
    b.orb([x, y + s * 3, z], s * 0.12, gold)
    const p: Point = [x, y + s * 2.92, z]
    cloth.triangle(p, [x, y + s * 1.81, z], [x + s * 2.65, y + s * 2.58, z], 0xff4812)
    cloth.triangle(p, [x, y + s * 2.58, z], [x + s * 2.65, y + s * 2.58, z], gold)
  }
  function garland(p: Point, q: Point, n: number) {
    const point = (i: number): Point => {
      const t = i / n
      return [
        p[0] + (q[0] - p[0]) * t,
        p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * 0.83,
        p[2] + (q[2] - p[2]) * t,
      ]
    }
    for (let i = 0; i < n; i++) {
      const a = point(i),
        c = point(i + 1),
        mid = point(i + 0.5)
      b.between(a, c, 0.022, wood)
      mid[1] -= 0.65
      cloth.triangle(a, c, mid, [gold, 0xfc4757, 0xfb7c16, 0x00c5b2, white][i % 5])
    }
  }
  function crown(x: number, y: number, z: number, r: number, c: number) {
    tower(x, y - 0.21 * r, z, r * 1.27, r * 0.15, brick, terrace)
    tower(x, y - 0.06 * r, z, 1.21 * r, 0.1 * r, gold)
    b.part(dome, [x, y, z], [r, r, r], c)
    tower(x, y + 1.09 * r, z, 0.34 * r, 0.23 * r, gold)
    tower(x, y + 1.24 * r, z, 0.24 * r, 0.74 * r, gold, finial)
    b.orb([x, y + 1.69 * r, z], 0.114 * r, gold)
  }
  function balcony(x: number, y: number, z: number, r: number, h: number, color: number) {
    tower(x, y, z, r, h, color)
    tower(x, y + h - 0.45, z, r * 1.17, 0.46, white, terrace)
    tower(x, y + 0.32, z, r * 1.05, 0.22, coral)
    const n = r > 6 ? 16 : 10
    for (let i = 0; i < n; i++) {
      const a = (tau * (i + 0.5)) / n
      const at = (k: number, dy: number): Point => [
        x + Math.sin(a) * r * k,
        y + dy,
        z + Math.cos(a) * r * k,
      ]
      const rot = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a)
      const w = Math.min(r * 0.32, h * 0.34),
        top = h * 0.62
      for (const j of [0, 1]) {
        const width = w * (j ? 0.76 : 1),
          c = j ? ink : gold
        b.part(cube, at(1 + j * 0.011, h * 0.41), [width, h * 0.42, 0.09], c, rot)
        b.part(arch, at(1 + j * 0.012 + 0.01, top), [width * 0.5, width * 0.8, 1], c, rot)
      }
      b.part(cube, at(1.02, h * 0.41), [0.065, h * 0.42, 0.12], gold, rot)
      if (i % 2) lights.orb(at(1.06, h * 0.34), Math.min(0.21, w * 0.28), 0xffb534)
    }
  }
  // Sun Palace rises in tiers of jharokhas and small domed pavilions.
  const [cx, cz] = [0, -164]
  const y = terrain(cx, cz)
  for (const s of [-1, 1]) {
    box(18 * s, y + 3, -163, 25, 12, 7, 0xf2945a)
    box(18 * s, y + 9, -163, 25, 0.56, 8, cream)
    box(18 * s, y + 8, -163, 25, 0.36, 8, brick)
    for (let i = 0; i < 10; i++) box((i * 2 + 10) * s, y + 10, -163, 1.47, 1.7, 7, coral)
    for (const [x, z, r, h] of [
      [29, -163, 4.2, 14],
      [17, -159, 5.1, 19],
      [10.7, -169, 3.9, 26],
    ]) {
      const a = s * x
      tower(a, y - 8, z, r, 8 + h - 5, 0xe67e54)
      for (let m = 0; m < 2; m++) tower(a, y + 2 + m * 3, z, r * 1.04, 0.42, cream)
      balcony(a, y + h - 5, z, r, 5.5, cream)
      balcony(a, y + h + 0.5, z, r * 0.72, 4.2, white)
      crown(a, y + h + 4.76, z, r * 0.77, x === 17 ? teal : coral)
      flag(a, y + h + 4.8 + r * 1.42, z, 1.19)
    }
    for (let i = 0; i < 5; i++) {
      const x = s * (3.54 + i * 0.1),
        z = -151 + i * 3.86,
        base = terrain(x, z)
      tower(x, base - 1, z, 0.51, 2.14, coral)
      tower(x, base + 0.95, z, 0.69, 0.26, cream)
      lights.orb([x, base + 1.48, z], 0.39, 0xffb927)
      if (i % 2 === 0) flag(x, base + 1, z, 0.99)
    }
  }
  tower(0, y - 2, cz, 12.8, 3.2, maroon)
  balcony(0, y + 1, cz, 12.5, 10, coral)
  balcony(0, y + 11, cz, 10, 7.7, cream)
  balcony(0, y + 18.7, cz, 8.8, 5.6, 0xffbc68)
  crown(0, y + 24.3, cz, 8.45, 0x197e95)
  flag(0, y + 39.3, cz, 2.26)
  for (const s of [-1, 1]) {
    box(4 * s, y + 4.8, -151.3, 2.2, 9.9, 4, cream)
    balcony(s * 4, y + 9, -151.3, 1.71, 3.2, coral)
    crown(s * 4, y + 12.24, -151.3, 1.59, gold)
  }
  box(0, y + 8.7, -151.3, 9, 3.45, 3.5, coral)
  box(0, y + 10.4, -151.3, 10, 0.51, 4.3, white)
  b.part(arch, [0, y + 6.95, -149.49], [3, 2.89, 1], ink)
  for (let i = 0; i < 3; i++)
    b.part(
      new T.TorusGeometry(3 + i * 0.17, 0.107, 6, 24, Math.PI),
      [0, y + 6.9, -149.39],
      [1, 1, 1],
      i === 1 ? brick : gold,
    )
  garland([-4, y + 9.75, -149], [4, y + 9.75, -149], 13)
  batch()
  for (const [i, [x, z, s]] of houses.entries()) {
    const h = terrain(x, z),
      roof = palette[i % palette.length]
    box(x, h + 0.7 * s, z, 6 * s, 5.4 * s, 5 * s, [cream, 0xffcb7a, 0xe89e74, white][i % 4])
    box(x, h + 0.22 * s, z, 6.1 * s, 0.56 * s, 5.1 * s, brick)
    for (const [dy, sz, c] of [
      [4, 1.03, wood],
      [4.24, 1, roof],
      [4.56, 0.85, roof],
    ]) {
      b.part(hip, [x, h + dy * s, z], [5.36 * sz * s, 1.95 * s, 4.9 * sz * s], c)
    }
    box(x, h + 5.56 * s, z, 2.48 * s, 0.2 * s, 2.23 * s, brick)
    box(x, h + 1.13 * s, z + 2.52 * s, 1.65 * s, 2.51 * s, 0.21 * s, wood)
    box(x, h + 1.09 * s, z + 2.64 * s, 1.36 * s, 2.21 * s, 0.086 * s, roof)
    b.orb([x + 0.42 * s, h + 1.1 * s, z + 2.78 * s], 0.09 * s, gold)
    for (const d of [-1, 1]) {
      const a = x + d * 2 * s
      box(x + d * 2.9 * s, h + 1.69 * s, z + 2.52 * s, 0.23 * s, 3.45 * s, 0.18 * s, wood)
      box(a, h + 1.84 * s, z + 2.51 * s, 1.35 * s, 1.49 * s, 0.14 * s, wood)
      lights.part(cube, [a, h + 1.84 * s, z + 2.59 * s], [0.96 * s, 1.07 * s, 0.08 * s], 0xffb83d)
      box(a, h + 1.84 * s, z + 2.66 * s, 0.1 * s, 1.09 * s, 0.07 * s, wood)
      box(a, h + 1.08 * s, z + 2.74 * s, 1.64 * s, 0.21 * s, 0.54 * s, coral)
      box(x + d * 3.015 * s, h + 1.77 * s, z, 0.1 * s, 1.5 * s, 1.63 * s, roof)
      box(x + d * 3.075 * s, h + 1.77 * s, z, 0.09 * s, 1.2 * s, 1.22 * s, ink)
    }
    if (i < 5) {
      for (let k = -5; k <= 5; k++) {
        const p = x + k * 0.55 * s
        b.part(
          cube,
          [p, h + 2.95 * s, z + 3.34 * s],
          [0.55 * s, 0.12 * s, 1.93 * s],
          k % 2 ? white : roof,
          new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), 0.27),
        )
        box(p, h + 2.54 * s, z + 4.26 * s, 0.55 * s, 0.38 * s, 0.11 * s, k % 2 ? white : roof)
      }
      box(x - 1.6 * s, h + 0.49 * s, z + 3.29 * s, 2.48 * s, s, 0.96 * s, wood)
      for (let k = 0; k < 24; k++)
        b.orb(
          [
            x + (-2.6 + (k % 8) * 0.27) * s,
            h + (k % 3 === 1 ? 1.23 : 1.08) * s,
            z + (3 + Math.floor(k / 8) * 0.29) * s,
          ],
          0.18 * s,
          k % 3 ? gold : 0xf63222,
        )
    }
  }
  garland([-59, -0.7, -35], [-39, -0.7, -34], 26)
  garland([-56, -0.7, -28], [-40, -0.7, -34], 22)
  batch()
  const rotors: T.Mesh[] = []
  for (const [x, z, s] of mills) {
    const h = terrain(x, z)
    b.part(new T.CylinderGeometry(1.94, 3.16, 9, 18), [x, h + 3.5 * s, z], [s, s, s], white)
    tower(x, h + 6 * s, z, 2.56 * s, 0.48 * s, brick)
    tower(x, h + 7 * s, z, 2.56 * s, 3.92 * s, coral, finial)
    box(x, h + 1.03 * s, z + 2.88 * s, 1.59 * s, 2.67 * s, 0.6 * s, wood)
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      b.part(
        cube,
        [x + 2.27 * s * Math.sin(a), h + 4.66 * s, z + 2.27 * s * Math.cos(a)],
        [0.68 * s, 1.27 * s, 0.55 * s],
        ink,
      )
    }
    const rotor = new Scenery()
    rotor.orb([0, 0, 0.19], 0.62, wood)
    rotor.orb([0, 0, 0.49], 0.45, gold)
    for (let i = 0; i < 4; i++) {
      const a = (tau * i) / 4
      const p = (r: number, k: number): Point => [
        r * Math.sin(a) + k * Math.cos(a),
        r * Math.cos(a) - k * Math.sin(a),
        0,
      ]
      rotor.between(p(0, 0), p(5.71, 0), 0.11, wood)
      for (let j = 0; j < 7; j++)
        rotor.part(
          cube,
          p(2 + j * 0.55, -0.55),
          [1.14, 0.54, 0.13],
          j === 5 ? coral : cream,
          new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -a),
        )
    }
    const wheel = rotor.mesh(material())
    wheel.castShadow = true
    wheel.position.set(x, h + 7.65 * s, z + 2.85 * s)
    wheel.scale.setScalar(s)
    group.add(wheel)
    rotors.push(wheel)
  }
  for (let i = 0; i < 38; i++) {
    const z = i - 89
    b.part(
      cube,
      [0, deck(z + 0.5) - 0.26, z + 0.5],
      [7.18, 0.5, 1],
      i % 3 ? 0xc37e47 : 0xd2945a,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), deck(z) - deck(z + 1)),
    )
    for (const x of [-3.4, 3.4]) {
      for (const k of [0.46, 1.11])
        b.between([x, deck(z) + k, z], [x, deck(z + 1) + k, z + 1], 0.098, brick)
      if (i % 2 === 0) {
        tower(x, deck(z) - 5, z, 0.18, 6.31, coral)
        tower(x, deck(z) + 1.22, z, 0.25, 0.12, gold)
        if (i % 6 === 0) lights.orb([x, deck(z) + 1.55, z], 0.24, 0xffbe43)
      }
    }
  }
  batch()
  // Hanuman's monumental gada, a ring of sun rays and saffron pennants.
  const [x, z] = shrine,
    h = terrain(x, z)
  for (let i = 0; i < 6; i++) tower(x, h + i * 0.58 - 0.64, z, 6.7 - i * 0.55, 1, i % 2 ? coral : cream)
  tower(x, h + 3, z, 0.85, 13, brick)
  for (let i = 0; i < 12; i++) tower(x, h + 3 + i, z, 0.91, 0.3, gold)
  const halo = new T.TorusGeometry(7.59, 0.18, 6, 54)
  b.part(halo, [x, h + 15, z - 2], [1, 1, 1], gold)
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24
    b.between(
      [x + 7.6 * Math.sin(a), h + 15 + 7.6 * Math.cos(a), z - 2],
      [x + Math.sin(a) * (i % 2 ? 8.55 : 9.82), h + 15 + Math.cos(a) * (i % 2 ? 8.55 : 9.82), z - 2],
      0.21,
      gold,
      finial,
    )
    b.part(
      globe,
      [x + 2.78 * Math.sin(a), h + 15, z + 2.78 * Math.cos(a)],
      [1.19, 3.61, 1.19],
      i % 2 ? 0xe78218 : gold,
    )
  }
  tower(x, h + 17.6, z, 2, 1.21, coral)
  tower(x, h + 18.6, z, 1.2, 2.7, gold, finial)
  for (const dx of [-6, 6]) flag(x + dx, h, z + 3, 3.32)
  for (const [tx, tz] of greatTrees) {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12,
        px = tx + 5 * Math.sin(a),
        pz = tz + 5 * Math.cos(a),
        py = terrain(px, pz)
      b.between([px, py + 3.46, pz], [px, py + 9, pz], 0.025, gold)
      lights.part(globe, [px, py + 3.21, pz], [0.34, 0.49, 0.34], i % 2 ? 0xff9238 : 0xffdf6d)
      tower(px, py + 2.69, pz, 0.24, 0.16, brick)
      tower(px, py + 3.58, pz, 0.26, 0.14, brick)
      b.between([px, py + 2.71, pz], [px, py + 2.11, pz], 0.055, coral)
    }
  }
  batch()
  const m = material()
  m.onBeforeCompile = (sh) => {
    sh.uniforms.clock = sky.clock
    sh.vertexShader =
      'uniform float clock;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        `
     #include <begin_vertex>
     transformed.z+=.16*sin(position.x*2.94+clock*4.2);
   `,
      )
  }
  const lanterns = lights.mesh(new T.MeshBasicMaterial({ vertexColors: true }))
  group.add(cloth.mesh(m), lanterns)
  // One batch of warm pools of light beneath the hanging lanterns.
  const gleams = new Scenery()
  for (const [tx, tz] of greatTrees) {
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12,
        x = tx + 5 * Math.sin(a),
        z = tz + 5 * Math.cos(a)
      gleams.part(globe, [x, terrain(x, z) + 3.2, z], [1.02, 1.12, 1.02], 0xffac2e)
    }
  }
  const glow = new T.MeshBasicMaterial({
    vertexColors: true,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  glow.onBeforeCompile = (sh) => {
    sh.uniforms.evening = sky.evening
    sh.fragmentShader =
      'uniform float evening;\n' +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\ndiffuseColor.a=(.08+.49*evening)*pow(max(0.,edge),2.8);',
      )
    // Basic materials have no view normal, so pass it explicitly.
    sh.vertexShader =
      'varying float edge;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nedge=dot(normalize(normalMatrix*normal),normalize(-mvPosition.xyz));',
      )
    sh.fragmentShader = 'varying float edge;\n' + sh.fragmentShader
  }
  group.add(gleams.mesh(glow))
  return (t: number) =>
    rotors.forEach((m, i) => {
      m.rotation.z = -t * (0.56 + i * 0.19)
    })
}
