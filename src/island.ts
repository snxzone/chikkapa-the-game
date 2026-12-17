import * as THREE from 'three'

type Point = [number, number, number]
const tau = Math.PI * 2
const colors = [0xff5568, 0xffb42a, 0x1dd1bc, 0x7c70f2, 0xff7aba]
const cream = 0xfff4c8
const bark = 0xad6035
const pole = 0xd98741
const unitY = new THREE.Vector3(0, 1, 0)
const ball = new THREE.SphereGeometry(1, 12, 8)
const bud = new THREE.SphereGeometry(1, 6, 4)
const rod = new THREE.CylinderGeometry(1, 1, 1, 8)
const cone = new THREE.CylinderGeometry(0.17, 1, 1, 10)
const identity = new THREE.Quaternion()
const vector = (p: Point) => new THREE.Vector3(...p)
const onRim = (a: number, y = 0, r = 9.45): Point => [Math.sin(a) * r, y, -Math.cos(a) * r]

// Color the underside of each piece in the mesh itself. The fixed scenery
// shares a material, with separate batches for the ground and shadow casters.
export class Scenery {
  private positions: number[] = []
  private normals: number[] = []
  private colors: number[] = []
  private indices: number[] = []

  part(geom: THREE.BufferGeometry, p: Point, scale: Point, color: number, q = identity) {
    const offset = this.positions.length / 3
    const { position, normal } = geom.attributes
    const c = new THREE.Color(color)
    const size = vector(scale)
    const v = new THREE.Vector3()
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).multiply(size).applyQuaternion(q)
      this.positions.push(v.x + p[0], v.y + p[1], v.z + p[2])
      v.fromBufferAttribute(normal, i).divide(size).normalize().applyQuaternion(q)
      this.normals.push(v.x, v.y, v.z)
      const shade = 1 + Math.min(v.y, 0) * 0.32
      this.colors.push(c.r * shade, c.g * shade, c.b * shade)
    }
    const index = geom.getIndex()
    if (index) for (const i of index.array) this.indices.push(offset + i)
    else for (let i = 0; i < position.count; i++) this.indices.push(offset + i)
  }

  orb(p: Point, r: number, color: number) {
    this.part(r < 0.19 ? bud : ball, p, [r, r, r], color)
  }

  between(a: Point, b: Point, r: number, color: number, shape: THREE.BufferGeometry = rod) {
    const delta = vector(b).sub(vector(a))
    const mid = vector(a).lerp(vector(b), 0.5).toArray()
    const size: Point = [r, delta.length() / (shape === bud ? 2 : 1), r]
    this.part(
      shape,
      mid,
      size,
      color,
      new THREE.Quaternion().setFromUnitVectors(unitY, delta.normalize()),
    )
  }

  triangle(a: Point, b: Point, c: Point, color: number) {
    const offset = this.positions.length / 3
    const n = vector(b)
      .sub(vector(a))
      .cross(vector(c).sub(vector(a)))
      .normalize()
    const tint = new THREE.Color(color)
    for (const p of [a, b, c]) {
      this.positions.push(...p)
      this.normals.push(n.x, n.y, n.z)
      this.colors.push(tint.r, tint.g, tint.b)
    }
    this.indices.push(offset, offset + 1, offset + 2)
  }

  // Strips support both closed rings (terrain) and open ribbons (footpath).
  strip(rows: [Point, number][][], closed: boolean) {
    const count = rows[0].length
    const geom = new THREE.BufferGeometry()
    const offset = this.positions.length / 3
    const points: number[] = []
    const faces: number[] = []
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < count; i++) {
        const [p, color] = rows[j][i]
        points.push(...p)
        const tint = new THREE.Color(color)
        this.colors.push(tint.r, tint.g, tint.b)
        if (j === 0 || (!closed && i === count - 1)) continue
        const a = (j - 1) * count + i
        const b = (j - 1) * count + ((i + 1) % count)
        faces.push(a, b, a + count, b, b + count, a + count)
      }
    }
    geom.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    geom.setIndex(faces)
    geom.computeVertexNormals()
    this.positions.push(...points)
    this.normals.push(...geom.attributes.normal.array)
    for (const i of faces) this.indices.push(i + offset)
    geom.dispose()
  }

  mesh(material: THREE.Material) {
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3))
    geom.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3))
    geom.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3))
    geom.setIndex(this.indices)
    const mesh = new THREE.Mesh(geom, material)
    mesh.receiveShadow = true
    return mesh
  }
}

function platform(batch: Scenery, scale: number, steps: number) {
  const rings: [number, number, number][] = [
    [0, 0, 0xb3df62],
    [4.8, 0, 0xa4d958],
    [8.5, 0, 0x91cf4f],
    [9.6, 0, 0xbce95a],
    [9.91, -0.09, 0x9dd940],
    [10, -0.34, 0x65bc43],
    [9.93, -0.6, 0x42934a],
    [9.74, -0.68, 0x35854a],
    [9.7, -0.69, 0xf7bb72],
    [9.57, -1.17, 0xf1ae61],
    [9.46, -1.21, 0xd88549],
    [9, -2.55, 0xbd7049],
    [8.5, -2.74, 0x975049],
    [8.48, -2.76, 0xd78150],
    [7.2, -3.85, 0xad5f49],
    [4, -4.85, 0x874748],
    [0, -5.25, 0x713749],
  ]
  batch.strip(
    rings.map(([r, y, tint]) =>
      Array.from({ length: steps }, (_, i) => {
        const a = (i * tau) / steps
        const wave = y < -0.5 ? Math.sin(a * 9) * 0.06 + Math.sin(a * 5) * 0.08 : 0
        return [onRim(a, scale * (y + wave), r * scale), tint]
      }),
    ),
    true,
  )
}

function path(batch: Scenery, random: () => number) {
  const spine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-4.2, 0, -9.8),
    new THREE.Vector3(-2.9, 0, -6),
    new THREE.Vector3(0.2, 0, -2.4),
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-1.65, 0, 3.5),
    new THREE.Vector3(0.24, 0, 7.6),
    new THREE.Vector3(1.25, 0, 10.4),
  ])
  const bands = [0x93c542, 0xd7b462, 0xf6cb7c, 0xffdf99, 0xf6cb7c, 0xd7b462, 0x93c542]
  const width = [1.06, 1, 0.97, 0, -0.97, -1, -1.06]
  batch.strip(
    Array.from({ length: 96 }, (_, i) => {
      const t = i / 95
      const center = spine.getPoint(t)
      const normal = spine.getTangent(t).cross(unitY).negate()
      const radius = 1.37 + 0.23 * Math.sin(t * 16) + 0.15 * Math.sin(t * 8 - 1)
      if (i % 2 === 0) {
        const p = center.clone().addScaledVector(normal, (random() - 0.5) * radius * 2.15)
        if (p.length() < 9.45) {
          const r = 0.035 + 0.11 * random()
          batch.part(bud, [p.x, 0.007, p.z], [r, 0.006, r * 0.7], i % 6 ? 0xe9b962 : 0xffebac)
        }
      }
      return width.map((w, k) => {
        const p = center
          .clone()
          .addScaledVector(normal, radius * w)
          .clampLength(0, 9.62)
        return [[p.x, 0.004, p.z], bands[k]]
      })
    }),
    false,
  )
  return spine.getPoints(48)
}

function mangoTree(batch: Scenery, [x, y, z]: Point, h: number, palette: number[]) {
  const local = (dx: number, dy: number, dz: number): Point => [x + dx * h, y + dy * h, z + dz * h]
  batch.between(local(0, -0.04, 0), local(-0.04, 0.72, 0), h * 0.09, bark, cone)
  batch.between(local(-0.02, 0.28, 0), local(0.19, 0.55, 0), h * 0.045, bark, cone)
  batch.between(local(-0.02, 0.34, 0), local(-0.21, 0.52, 0), h * 0.032, bark, cone)
  batch.orb(local(-0.19, 0.59, -0.02), 0.23 * h, palette[0])
  batch.orb(local(0.18, 0.6, -0.01), 0.225 * h, palette[0])
  batch.orb(local(-0.04, 0.77, 0.03), 0.27 * h, palette[1])
  batch.orb(local(0.03, 0.59, 0.13), 0.19 * h, palette[1])
  for (const [dx, dy, dz] of [
    [-0.2, 0.52, 0.2],
    [0.27, 0.52, 0.18],
    [0.09, 0.6, 0.31],
    [-0.13, 0.79, 0.28],
  ]) {
    batch.part(bud, local(dx, dy, dz), [h * 0.042, h * 0.057, h * 0.043], 0xffab29)
    batch.between(
      local(dx, dy + 0.05, dz),
      local(dx - 0.067, dy + 0.07, dz + 0.03),
      h * 0.02,
      0x268d54,
      bud,
    )
  }
}

function flower(batch: Scenery, x: number, z: number, r: number, color: number) {
  const h = r * 1.75
  batch.between([x, 0, z], [x, h, z], r * 0.1, 0x458c40)
  batch.between([x, 0, z], [x + r, h * 0.6, z - r * 0.25], r * 0.31, 0x6bb439, bud)
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    const t = Math.cos(a) * r * 0.56
    batch.orb([x + Math.sin(a) * r * 0.56, h + t * 0.69, z - t * 0.72], r * 0.4, color)
  }
  batch.orb([x, h + r * 0.17, z + r * 0.17], r * 0.43, 0xffb314)
}

function bunting(batch: Scenery, a: number, b: number, count: number) {
  const start = vector(onRim(a, 2.62))
  const finish = vector(onRim(b, 2.62))
  const point = (t: number, drop = 0): Point => {
    const p = start.clone().lerp(finish, t)
    return [p.x, p.y - 0.4 * Math.sin(Math.PI * t) - drop, p.z + drop * 0.23]
  }
  for (let i = 0; i < count; i++) {
    const mid = (i + 0.5) / count
    batch.between(point(i / count), point((i + 1) / count), 0.023, 0xad6035)
    const left = point((i + 0.105) / count)
    const right = point((i + 0.895) / count)
    batch.triangle(left, point(mid, 0.61), right, colors[(i + 1) % colors.length])
    batch.orb(point(i / count, 0.04), 0.079, cream)
  }
}

function pinwheel(material: THREE.Material) {
  const fan = new Scenery()
  const at = (a: number, r: number, z: number): Point => [Math.cos(a) * r, Math.sin(a) * r, z]
  for (let i = 0; i < 5; i++) {
    const a = (i * tau) / 5
    const outer = at(a + 0.67, 0.76, 0.03)
    const joint = at(a + 0.83, 0.34, 0.09)
    fan.triangle([0, 0, 0], at(a, 0.55, -0.08), outer, colors[i])
    fan.triangle([0, 0, 0], outer, joint, colors[(i + 1) % 5])
  }
  fan.orb([0, 0, 0.05], 0.13, 0xffdc49)
  return fan.mesh(material)
}

// Bake small patches of shade only once, even when GPU shadows are disabled.
function contactShadows(spots: Point[]) {
  const vertices: number[] = []
  const tints: number[] = []
  const indices: number[] = []
  for (const [x, z, radius] of spots) {
    const start = vertices.length / 3
    vertices.push(x, 0.012, z)
    tints.push(0.07, 0.2, 0.01, 0.48)
    for (let i = 0; i < 12; i++) {
      const p = new THREE.Vector2(
        x + Math.sin((i * tau) / 12) * radius,
        z + Math.cos((i * tau) / 12) * radius,
      )
      p.clampLength(0, 9.59)
      vertices.push(p.x, 0.012, p.y)
      tints.push(0.07, 0.2, 0.01, 0)
      indices.push(start, start + i + 1, start + ((i + 1) % 12) + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(tints, 4))
  geometry.setIndex(indices)
  return new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    }),
  )
}

export function createIsland() {
  let seed = 4242
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const root = new THREE.Group()
  const material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })
  const ground = new Scenery()
  const props = new Scenery()
  platform(ground, 1, 96)
  const route = path(ground, random)
  const greens = [0x37a765, 0x68c844]
  const limes = [0x7ebd35, 0xb3dc38]
  const fans: THREE.Mesh[] = []
  const shade: Point[] = []
  for (const side of [-1, 1]) {
    mangoTree(props, onRim(side * 0.68, 0, 9.72), side > 0 ? 3.65 : 3.3, greens)
    mangoTree(props, onRim(side * 1.6), 3.8, limes)
    mangoTree(props, onRim(side * 1.87), 2.7, greens)
    for (const a of [0.68, 1.6, 1.87]) {
      const [x, , z] = onRim(side * a, 0, 9.34)
      shade.push([x, z, 1.55])
    }
    for (const a of [side * 0.27, side * 1.08]) {
      const [x, , z] = onRim(a)
      shade.push([x, z, 0.45])
      props.between(onRim(a), onRim(a, 2.76), 0.081, pole)
      props.between(onRim(a, 0.03), onRim(a, 0.28), 0.14, bark)
      props.between(onRim(a, 2.47), onRim(a, 2.69), 0.094, colors[0])
      props.orb(onRim(a, 2.8), 0.137, 0xffce44)
    }
    // The mango tree supports the middle of both garlands so the cloth
    // stays clear of the play field even at the bottom of its arc.
    bunting(props, side * 0.27, side * 0.68, 5)
    bunting(props, side * 0.68, side * 1.08, 5)
    for (let i = 0; i <= 4; i++) {
      const a = side * (1.94 + 0.154 * i)
      props.between(onRim(a), onRim(a, 0.68), 0.11, bark)
      props.orb(onRim(a, 0.7), 0.13, pole)
      if (i)
        for (const y of [0.23, 0.5]) {
          props.between(onRim(a, y), onRim(a - side * 0.154, y), 0.066, pole)
        }
    }
    const pos = onRim(side * 1.23, 2.1, 9.06)
    props.between([pos[0], 0, pos[2]], pos, 0.059, pole)
    const fan = pinwheel(material)
    fan.position.set(...pos)
    fan.rotation.order = 'YXZ'
    fan.rotation.y = -side * 0.55
    fan.rotation.x = -0.49
    fans.push(fan)
    root.add(fan)
  }

  for (let i = 0; i < 160; i++) {
    const a = random() * tau
    const [x, , z] = onRim(a, 0, 8.95 + random() * 0.65)
    if (Math.abs(Math.cos(a)) > 0.95 || (Math.sin(a) < 0 && Math.cos(a) > 0.82)) continue
    shade.push([x, z, 0.5])
    if (i % 3 === 0) {
      props.part(ball, [x, 0.05, z], [0.35, 0.17 + random() * 0.27, 0.35], i % 2 ? 0x67bb41 : 0x34ac67)
    } else if (i % 2 === 0) {
      flower(props, x, z, 0.15 + 0.12 * random(), i % 4 ? 0xffffff : 0xff7186)
    }
  }

  for (let i = 0; i < 230; i++) {
    const r = Math.sqrt(random()) * 9
    const [x, , z] = onRim(random() * tau, 0, r)
    if (route.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < 3.5)) continue
    const tint = i % 2 ? 0xbce65f : 0x8ac949
    ground.part(bud, [x, 0.001, z], [random() * 0.14 + 0.06, 0.004, 0.077], tint)
    if (i % 6 === 0) {
      flower(props, x, z, 0.08 + 0.05 * random(), i % 4 ? 0xffffff : 0xffb32d)
      shade.push([x, z, 0.22])
    } else if (i % 3 === 0) {
      for (let blade = -1; blade <= 1; blade++) {
        const y = blade === 0 ? 0.15 : 0.1
        props.between([x, -0.04, z], [x + 0.11 * blade, y, z - 0.03], 0.043, 0x7db83e, bud)
      }
    }
  }

  const trees = props.mesh(material)
  trees.castShadow = true
  root.add(ground.mesh(material), trees, contactShadows(shade))

  const distant = [-1, 1].map((side) => {
    const scene = new Scenery()
    platform(scene, 0.29, 40)
    mangoTree(scene, [-0.63, 0, 0.15], 2.8, greens)
    mangoTree(scene, [1, 0, -0.6], 1.78, limes)
    scene.orb([1.6, 0.04, 0.32], 0.44, greens[1])
    scene.orb([-2.09, 0.11, 0.33], 0.48, greens[1])
    const island = scene.mesh(material)
    island.position.set(side < 0 ? -16.4 : 10, 1.6, side < 0 ? -17 : -23)
    root.add(island)
    return island
  })

  return {
    root,
    distant,
    animate(seconds: number) {
      fans[0].rotation.z = seconds * 1.3
      fans[1].rotation.z = -seconds * 1.6
      distant[0].position.y = 5 + 0.25 * Math.sin(seconds * 0.56)
      distant[1].position.y = 4.6 + 0.31 * Math.sin(seconds * 0.47 + 1)
    },
  }
}
