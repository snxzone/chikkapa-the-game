import { valley } from '../vale/world.ts'
import * as T from 'three'
import { Scenery } from '../island.ts'
import { ground, halfWidth, mid, pathX, type Realm } from './realms.ts'
type Point = [number, number, number]
const box = new T.BoxGeometry()
const rod = new T.CylinderGeometry(1, 1, 1, 10)
const spire = new T.CylinderGeometry(0.08, 1, 1, 10)
const bud = new T.SphereGeometry(1, 7, 5)
const stone = new T.DodecahedronGeometry(1)
const pine = new T.ConeGeometry(1, 1, 8)
const axis = new T.Vector3(0, 1, 0)
const spin = (a: number) => new T.Quaternion().setFromAxisAngle(axis, a)
const tau = Math.PI * 2
const gold = 0xffb939,
  cream = 0xffefb9,
  red = 0xc94e31
const palettes = {
  grove: {
    sky: 0x399fe6,
    haze: 0xffe9b6,
    far: 0x887eb4,
    leaf: [0x277c6b, 0x75ac48, 0xcde64e],
    grass: 0x95cc50,
    trail: 0xf5ce87,
    bark: 0x824440,
    stone: 0xa37d71,
    roof: 0xe9572c,
    water: 0x35bcbf,
  },
  lake: {
    sky: 0x355acf,
    haze: 0xffbdb3,
    far: 0x7769a8,
    leaf: [0xbc477f, 0xf67894, 0xffb6bc],
    grass: 0x60bda0,
    trail: 0xffc88e,
    bark: 0x6e3b50,
    stone: 0x687daa,
    roof: 0x1a939a,
    water: 0x229dbc,
  },
  summit: {
    sky: 0x101042,
    haze: 0x967edb,
    far: 0x484891,
    leaf: [0x284385, 0x297ea7, 0xbcf4ff],
    grass: 0xacdbff,
    trail: 0x88a0eb,
    bark: 0x373363,
    stone: 0x515488,
    roof: 0x434195,
    water: 0x4073ca,
  },
}
function sky(r: Realm) {
  const c = palettes[r.landscape]
  // The dome follows the eye. Its sun and long sky gradient stay at infinity.
  return new T.Mesh(
    new T.SphereGeometry(161, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        zenith: { value: new T.Color(c.sky) },
        haze: { value: new T.Color(c.haze) },
        night: { value: r.landscape === 'summit' ? 1 : 0 },
      },
      vertexShader: `varying vec3 vRay;void main(){vRay=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 vRay;uniform vec3 zenith,haze;uniform float night;
    void main(){
      vec3 d=normalize(vRay);
      float height=smoothstep(-.06,.48,d.y);
      vec3 color=mix(haze,zenith,height);
      float dist=distance(d,normalize(vec3(.35-.14*night,.196+.072*night,-1.)));
      vec3 sun=mix(vec3(1.,.67,.21),vec3(.32,.77,1.),night);
      color+=sun*(.5*exp(-5.*dist)+1.25*exp(-19.*dist));
      color+=vec3(1.,1.,.9)*(1.-smoothstep(.055+night*.05,.058+night*.05,dist));
      if(night>.5){
        vec2 uv=vec2(atan(d.x,d.z),d.y);
        float h=sin(uv.x*5.+sin(uv.x*11.))*.055+.31;
        color+=vec3(.015,.34,.43)*exp(-abs(h-d.y)*13.)*(.76+.19*sin(uv.x*175.));
        vec2 id=floor(uv*135.);
        float k=fract(sin(dot(id,vec2(31.17,72.3)))*5344.3);
        if(k>.94)color+=vec3((1.-smoothstep(.01,.19,length(fract(uv*135.)-.5))));
      }
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
}
export function landscape(realm: Realm) {
  if (realm.id === 'marigold') return valley()
  const group = new T.Group()
  const c = palettes[realm.landscape]
  const lake = realm.landscape === 'lake',
    snow = realm.landscape === 'summit'
  let seed = realm.seed
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const floor = new Scenery(),
    side = new Scenery(),
    distant = new Scenery(),
    shimmer = new Scenery()
  const base = (x: number, z: number) => ground(realm, x, z)
  const tint = (a: number, b: number, t: number) => new T.Color(a).lerp(new T.Color(b), t).getHex()
  const groundMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const unlit = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  // One continuous deck. The central stripe is blended into the verge by vertex colour.
  const rows: [Point, number][][] = []
  for (let j = 0; j <= 224; j++) {
    const z = 9 - j * 0.5
    const row: [Point, number][] = []
    const w = halfWidth(realm, z),
      m = mid(realm, z),
      x0 = pathX(realm, z)
    for (let i = 0; i <= 52; i++) {
      const x = m + (i / 26 - 1) * w,
        dist = Math.abs(x - x0)
      const amount = T.MathUtils.smoothstep(dist + rnd() * 0.5, 1.82, 2.63)
      const grass = tint(
        c.grass,
        snow ? 0xf3ffff : lake ? 0x1c7e7f : 0x43965e,
        0.14 + 0.15 * Math.sin(x + z * 0.74) + rnd() * 0.18,
      )
      const tile =
        lake && w < 8 ? (j % 2 === 0 ? 0xbb6850 : 0xffb475) : tint(c.trail, cream, rnd() * 0.28)
      row.push([[x, base(x, z), z], tint(tile, grass, amount)])
    }
    rows.push(row)
  }
  floor.strip(rows, false)
  for (const s of [-1, 1]) {
    floor.strip(
      rows.map((row) => {
        const [x, y, z] = row[s < 0 ? 0 : 52][0]
        return [
          [[x, y, z], c.stone],
          [[x + s * 0.6, y - 1, z], c.stone],
          [[x + s * 1.2, y - 6, z], c.far],
        ]
      }),
      false,
    )
  }
  function tower(x: number, y: number, z: number, scale: number, b: Scenery = side) {
    const make = (g: T.BufferGeometry, h: number, w: number, l: number, color: number) => {
      b.part(g, [x, y + h * scale, z], [w * scale, l * scale, w * scale], color)
    }
    make(rod, 0.24, 1.73, 0.48, red)
    make(rod, 0.54, 1.82, 0.17, gold)
    make(rod, 0.74, 1.66, 0.23, cream)
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8,
        dx = x + 1.29 * scale * Math.sin(a),
        dz = z + 1.29 * scale * Math.cos(a)
      for (const [h, w, l, col] of [
        [1.95, 0.134, 2.42, cream],
        [1, 0.22, 0.4, red],
        [2.93, 0.204, 0.27, gold],
      ]) {
        b.part(rod, [dx, y + h * scale, dz], [w * scale, l * scale, w * scale], col)
      }
      b.part(
        box,
        [x + Math.sin(a) * scale * 1.25, y + 2.91 * scale, z + Math.cos(a) * scale * 1.25],
        [0.95 * scale, 0.29 * scale, 0.22 * scale],
        red,
        spin(a),
      )
    }
    make(rod, 3.15, 1.64, 0.24, red)
    make(rod, 3.32, 1.94, 0.15, gold)
    make(spire, 3.62, 1.91, 0.57, c.roof)
    make(rod, 3.89, 1.27, 0.26, cream)
    make(bud, 4.13, 1.13, 1.05, c.roof)
    make(spire, 4.98, 0.79, 1.05, c.roof)
    make(rod, 5.34, 0.36, 0.2, gold)
    make(bud, 5.56, 0.26, 0.3, gold)
    make(rod, 6.17, 0.042, 1.3, gold)
    b.triangle(
      [x, y + 6.85 * scale, z],
      [x + 1.36 * scale, y + 6.53 * scale, z + 0.1],
      [x, y + 6.18 * scale, z],
      0xff501d,
    )
    shimmer.part(bud, [x, y + 2.04 * scale, z], [0.3 * scale, 0.66 * scale, 0.3 * scale], 0xffe17d)
  }
  function tree(x: number, y: number, z: number, s: number) {
    const tilt = (rnd() - 0.5) * s
    side.between([x, y - 0.4, z], [x + tilt, y + 3.55 * s, z], 0.24 * s, c.bark, spire)
    if (snow) {
      for (let i = 0; i < 4; i++) {
        const w = (1.7 - i * 0.29) * s
        side.part(pine, [x + tilt, y + (1.82 + i * 0.8) * s, z], [w, s * 2.66, w], c.leaf[i % 2])
        side.part(
          pine,
          [x + tilt, y + (2.1 + i * 0.8) * s, z],
          [w * 0.94, s * 2.19, w * 0.94],
          c.leaf[2],
        )
      }
    } else {
      for (let i = 0; i < 8; i++) {
        const a = i * 2.39,
          f = i * 0.23 * s
        const dx = x + tilt + Math.cos(a) * f,
          dz = z + Math.sin(a) * f,
          h = y + (4.5 - i * 0.172 + rnd() * 0.5) * s
        side.between([x + tilt * 0.53, y + 1.6 * s, z], [dx, h, dz], 0.135 * s, c.bark, spire)
        for (let j = 0; j < 3; j++) {
          const w = (1.48 - j * 0.19) * s
          side.part(bud, [dx, h + j * 0.47 * s, dz], [w, 0.84 * s, w * 0.92], c.leaf[j])
        }
        if (i > 3)
          for (let j = 0; j < 5; j++)
            side.orb(
              [dx + rnd() * s, h - s * (0.45 + rnd() * 0.5), dz + 0.76 * s],
              0.115 * s,
              lake ? 0xffe4aa : 0xffba26,
            )
      }
    }
  }
  function lantern(x: number, y: number, z: number, h: number) {
    side.part(rod, [x, y + h * 0.5, z], [0.068, h, 0.068], c.bark)
    for (const u of [-1, 1]) side.part(rod, [x, y + h + u * 0.285, z], [0.27, 0.085, 0.27], gold)
    side.part(spire, [x, y + h + 0.45, z], [0.39, 0.31, 0.39], c.roof)
    shimmer.part(bud, [x, y + h, z], [0.24, 0.36, 0.24], 0xffed93)
    side.part(rod, [x, y + 0.08, z], [0.23, 0.2, 0.23], c.stone)
  }
  // A little roofed ferry moored beside each bridge.
  function ferry(x: number, z: number) {
    const hull = 0x823e46
    side.part(bud, [x, -0.49, z], [1.11, 0.59, 3.51], hull)
    side.part(bud, [x, -0.23, z], [1.13, 0.24, 3.36], gold)
    side.part(bud, [x, -0.12, z], [1.03, 0.26, 3.12], red)
    for (const s of [-1, 1]) {
      side.between([x, 0, z + 2.32 * s], [x, 0.46, z + 3.47 * s], 0.13, hull)
      shimmer.orb([x, 0.47, z + 3.47 * s], 0.18, 0xfff6af)
      for (const a of [-1, 1]) {
        side.part(rod, [x + s * 0.81, 0.85, z + a * 1.47], [0.076, 1.66, 0.076], hull)
        shimmer.part(bud, [x + s * 0.92, 1.48, z + a * 1.61], [0.18, 0.28, 0.18], 0xffeb7b)
      }
    }
    side.part(box, [x, 1.79, z], [2.38, 0.12, 3.95], gold)
    side.part(bud, [x, 1.8, z], [1.31, 0.78, 2.23], c.roof)
    side.part(rod, [x, 2.59, z], [0.26, 0.21, 0.26], gold)
  }
  function crystals(x: number, y: number, z: number) {
    for (let i = 0; i < 5; i++) {
      const h = 1.87 + Math.sin(i * 0.84) * 2.13
      const q = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), 0.5 - i * 0.25)
      side.part(
        stone,
        [x + i * 0.45 - 0.92, y + h * 0.25 - 0.39, z + Math.cos(i * 4)],
        [0.57, h, 0.53],
        i % 2 ? 0x7496fc : 0x69e6ff,
        q,
      )
      shimmer.orb([x + i * 0.45 - 0.92, y + h * 0.99, z + 0.57], 0.071, 0xbbf5ff)
    }
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 50; j++) {
      const z = 6 - j * 2.14,
        edge = mid(realm, z) + s * halfWidth(realm, z),
        x = edge + s * 0.35,
        y = base(x, z)
      side.part(
        stone,
        [x, y - 0.52, z],
        [1.22, 0.5 + rnd() * 0.49, 1.55],
        tint(c.stone, c.far, rnd() * 0.6),
      )
      if (j % 3 === 0) lantern(edge - s * 0.21, y, z, 1.5)
      if (j % 5 === 1 && (!lake || halfWidth(realm, z) > 8))
        tree(x + s * 0.7, y - 0.35, z, 0.99 + rnd() * 0.73)
      if (j % 10 === 5 && !lake && !snow) tower(edge + s * 3, y - 0.64, z, 1.25 + rnd())
      if (snow && j % 4 === 2) crystals(x + s * 1.25, y, z)
      if (!lake && j % 4 === 2) {
        side.part(stone, [x + s * 5, y - 1, z], [4.8, 2 + rnd() * 4.7, 4.67], c.stone)
        side.part(stone, [x + s * 5, y + 2, z], [4.86, 1.68, 4.78], snow ? c.grass : c.leaf[1])
      }
    }
    for (let i = 0; i < 33; i++) {
      const z = rnd() * 150 - 132,
        x = s * (26 + rnd() * 43),
        y = base(x, z)
      const h = 6 + rnd() * 19
      distant.part(stone, [x, y - 2, z], [10, h, 11], c.far)
      if (!snow && i % 3 === 0) tower(x, y + h * 0.76 - 3, z, 2, distant)
    }
  }
  // Layered snow lines share the ridge below them, keeping distinct peaks on the skyline.
  for (let i = 0; i < 49; i++) {
    const x = Math.sin((i * tau) / 49) * 79,
      z = Math.cos((i * tau) / 49) * 97 - 48
    const h = 11 + rnd() * 24 + (snow ? 9 : 0),
      w = 9 + rnd() * 14
    const col = tint(c.far, c.sky, 0.25 + rnd() * 0.5)
    distant.part(pine, [x, h * 0.5 - 4, z], [w, h, w], col)
    distant.part(
      pine,
      [x, h * 0.85 - 4, z],
      [w * 0.316, h * 0.304, w * 0.316],
      snow ? 0xe5f7ff : 0xffe6da,
    )
  }
  const top = base(0, -96)
  for (let i = -2; i <= 2; i++) {
    const x = i * 7.5,
      f = 1 - Math.abs(i) * 0.21
    if (snow) {
      const h = 19 * f
      distant.part(stone, [x, top - 2, -104], [7, h, 7], c.far)
      distant.part(pine, [x, top + h * 0.83, -104], [5, 7, 5], c.grass)
      if (i === 0) tower(x, top + h - 1, -104, 1.36, distant)
      continue
    }
    distant.part(box, [x, top + 3 * f - 1, -103], [8, 7 * f, 9], c.roof)
    tower(x, top + 6 * f - 1, -103, 3.6 * f, distant)
    if (i)
      for (let k = 0; k < 4; k++)
        distant.part(box, [x + 1.5 * k - 2.3, top + 2.4, -98.42], [0.76, 2, 0.18], gold)
  }
  // Festoons and marigolds hang well above the playable route.
  for (const z of snow ? [] : lake ? [-21, -46, -69, -95] : [-5, -28, -52, -77, -94]) {
    const height = lake ? 8.8 : z === -5 ? 6.8 : 8.1
    const h = base(0, z) + height,
      w = Math.max(6, halfWidth(realm, z) - 0.1)
    for (const s of [-1, 1]) lantern(s * w, base(s * w, z), z, height + 0.2)
    let prev: Point = [-w, h, z]
    for (let i = 1; i <= 34; i++) {
      const u = i / 34,
        x = w * (u * 2 - 1),
        y = h - Math.sin(u * Math.PI) * 1.66
      const end: Point = [x, y, z]
      side.between(prev, end, 0.023, c.bark)
      if (lake) {
        if (i % 3 === 0) {
          side.between(end, [x, y - 0.71, z], 0.021, gold)
          shimmer.part(bud, [x, y - 0.64, z], [0.265, 0.37, 0.265], i % 2 ? 0xff5f66 : 0xffe49a)
          side.part(rod, [x, y - 0.98, z], [0.17, 0.14, 0.17], gold)
        }
      } else
        side.triangle(
          prev,
          end,
          [x - w / 34, y - (i % 2 ? 0.48 : 0.69), z + 0.13],
          [red, gold, 0x22b8bf, 0xf77957, cream][i % 5],
        )
      if (i % 5 === 0) shimmer.orb([x, y - 0.14, z], 0.08, 0xffefd6)
      prev = end
    }
  }
  for (let i = 0; i < 5700; i++) {
    const z = 7 - rnd() * 105,
      x = mid(realm, z) + (rnd() * 2 - 1) * halfWidth(realm, z),
      y = base(x, z)
    const edge = Math.abs(x - pathX(realm, z))
    if (edge < 2.32) {
      if (i % 3 === 0)
        floor.part(
          stone,
          [x, y + 0.008, z],
          [0.04 + rnd() * 0.22, 0.015, 0.061 + rnd() * 0.06],
          tint(c.trail, cream, rnd()),
        )
      continue
    }
    if (lake && halfWidth(realm, z) < 8) continue
    const h = 0.085 + rnd() * 0.18
    const green = snow ? 0xd4f6ff : rnd() < 0.5 ? 0x82c543 : 0x38885c
    for (let k = 0; k < 3; k++) {
      const a = k - 1
      floor.triangle(
        [x - 0.068, y - 0.02, z],
        [x + 0.09, y - 0.02, z],
        [x + a * 0.16, y + h * (1.45 - Math.abs(a) * 0.44), z + 0.07],
        green,
      )
    }
    if (!snow && i % 6 === 0) {
      const petal = [0xff8743, 0xffe160, 0xfffbde, 0xff6393][(i % 5) % 4]
      for (let j = 0; j < 4; j++)
        floor.part(
          bud,
          [x + Math.sin(j * 1.57) * 0.065, y + h, z + Math.cos(j * 1.57) * 0.065],
          [0.063, 0.043, 0.072],
          petal,
        )
      floor.orb([x, y + h + 0.014, z], 0.049, gold)
    }
  }
  if (lake) {
    for (const [i, z] of [-2, -25.5, -49, -72.5, -96].entries()) {
      ferry(i % 2 ? 9.5 : -9.5, z)
      tower(i % 2 ? -14 : 14, -0.7, z + 3, 1.46)
      for (const s of [-1, 1]) {
        for (let k = -2; k <= 2; k++) {
          const endZ = z + k * 1.19
          const x = s * (halfWidth(realm, endZ) - 0.18)
          side.part(rod, [x, 0.36, endZ], [0.1, 0.85, 0.1], red)
          shimmer.orb([x, 0.84, endZ], 0.14, 0xffe6aa)
          if (k < 2)
            side.between(
              [x, 0.55, endZ],
              [s * (halfWidth(realm, endZ + 1.19) - 0.18), 0.55, endZ + 1.19],
              0.063,
              gold,
            )
        }
      }
    }
    for (let i = 0; i < 600; i++) {
      const z = rnd() * 124 - 105,
        x = (rnd() - 0.5) * 54
      if (Math.abs(x) < halfWidth(realm, z) + 0.6) continue
      shimmer.part(rod, [x, -0.495, z], [0.36, 0.037, 0.36], 0x31b995)
      if (i % 3 === 0)
        for (let j = 0; j < 6; j++) {
          const a = (j * tau) / 6
          shimmer.part(
            bud,
            [x + 0.11 * Math.cos(a), -0.31, z + 0.11 * Math.sin(a)],
            [0.09, 0.18, 0.09],
            j % 2 ? 0xff96bd : 0xffdee6,
          )
        }
    }
  }
  const water = new T.Mesh(new T.PlaneGeometry(125, 175), new T.MeshBasicMaterial({ color: c.water }))
  water.rotation.x = -Math.PI / 2
  water.position.set(0, lake ? -0.55 : -4, -43)
  const clouds = new Scenery()
  for (let i = 0; i < 55; i++) {
    const a = i * 2.4,
      x = Math.sin(a) * 85,
      z = Math.cos(a) * 85,
      y = 6 + rnd() * 23
    for (let j = 0; j < 6; j++)
      clouds.part(
        bud,
        [x + rnd() * 13, y + rnd() * 3 + (snow ? 19 : 0), z],
        [6 + rnd() * 4, 1.6 + rnd() * 2.2, 6],
        snow ? 0x464689 : j % 2 ? 0xfff4df : 0xffdfd8,
      )
  }
  const dome = sky(realm),
    cloud = clouds.mesh(new T.MeshBasicMaterial({ vertexColors: true, fog: false }))
  const foliage = side.mesh(groundMat)
  foliage.castShadow = true
  group.add(
    dome,
    cloud,
    water,
    floor.mesh(groundMat),
    foliage,
    distant.mesh(groundMat),
    shimmer.mesh(unlit),
  )
  // Drifting petals, fireflies and snow live in a single dynamic point buffer.
  const points = new Float32Array(320 * 3)
  const sizes = Array.from({ length: 320 }, () => [rnd() * 44 - 22, rnd() * 12, rnd() * 44 - 22])
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.BufferAttribute(points, 3))
  const motes = new T.Points(
    geo,
    new T.PointsMaterial({
      size: snow ? 0.08 : 0.055,
      color: snow ? 0xdeffff : 0xfff28f,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
  )
  motes.frustumCulled = false
  group.add(motes)
  const sun = new T.DirectionalLight(snow ? 0xc7ecff : 0xffefd2, snow ? 1.65 : 2.08)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.normalBias = 0.027
  sun.shadow.bias = -0.0006
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 0.5, far: 65 })
  sun.shadow.camera.updateProjectionMatrix()
  const back = new T.DirectionalLight(0xffda99, 1.35)
  back.position.set(4, 6, -7)
  group.add(
    sun,
    sun.target,
    back,
    new T.HemisphereLight(snow ? 0xd5e2ff : 0xfffaff, snow ? 0x9295d9 : 0xffdbea, 1.78),
  )
  function update(camera: T.Camera, t: number) {
    const pos = camera.position
    dome.position.copy(pos)
    cloud.position.set(pos.x + Math.sin(t * 0.066) * 3, pos.y, pos.z)
    const z = Math.round(pos.z - 10)
    sun.position.set(-12, base(0, z) + 25, z + 10)
    sun.target.position.set(0, base(0, z), z)
    sizes.forEach(([x, y, d], i) => {
      points[i * 3] = x + 1.48 * Math.sin(t * 0.52 + i)
      points[i * 3 + 1] = ((((y - t * (snow ? 1.2 : 0.41)) % 12) + 12) % 12) + base(x, d + z)
      points[i * 3 + 2] = d + z
    })
    geo.attributes.position.needsUpdate = true
  }
  return { group, update, sun, fog: new T.FogExp2(c.haze, 0.014) }
}
