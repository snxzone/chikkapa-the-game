import * as T from 'three'
import { Scenery } from '../island.ts'
import { bells, greatTrees, pathDistance, sea, solids, terrain } from './terrain.ts'
import { grain, type Sky } from './sky.ts'

type Point = [number, number, number]
const stick = new T.CylinderGeometry(0.52, 1, 1, 7)
const rock = new T.DodecahedronGeometry(1)
const pineShape = new T.ConeGeometry(1, 1, 9)
const tau = Math.PI * 2
const up = new T.Vector3(0, 1, 0)
const earth = 0x624032
// Each species uses a single draw per batch. Branches and leaf sprays are
// built once in local coordinates and tinted per instance.
export function grove(
  group: T.Group,
  sky: Sky,
  random: () => number,
  cast: (x: number, z: number, r: number, power: number) => void,
) {
  const matrix = new T.Matrix4(),
    q = new T.Quaternion()
  function species(pine: boolean) {
    const wood = new Scenery()
    const tint = new T.Color()
    const canopy = (cx: number, cy: number, cz: number, r: number) => {
      const p: Point = [cx, cy, cz]
      wood.part(rock, p, [r * 0.9, r * 0.64, r * 0.89], 0x9caa85)
      // Tiny fan-shaped clusters break up the contour of each crown.
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          d = Math.sqrt(i / 18) * r
        const x = cx + Math.sin(a) * d,
          z = cz + Math.cos(a) * d
        const y = cy + (0.95 - (0.94 * d) / r + random() * 0.35) * r
        const white = Math.min(1, 0.94 + (y - cy) * 0.2 - random() * 0.18)
        const color = tint.setRGB(white * 0.95, white, 0.55 * white).getHex()
        wood.part(
          rock,
          [x, y - 0.33 * r, z],
          [r * 0.51, r * 0.39, r * 0.53],
          color,
          q.setFromAxisAngle(up, a),
        )
        for (let k = 0; k < 6; k++) {
          const dx = x + (random() - 0.5) * r,
            dz = z + (random() - 0.5) * r
          const h = y + r * (random() * 0.44 - 0.35)
          const sx = r * 0.22 * Math.sin(k * 2),
            sz = r * 0.22 * Math.cos(k * 2)
          wood.triangle(
            [dx - sx, h, dz + sz],
            [dx + sz, h + 0.25 * r, dz + sx],
            [dx + sx, h, dz - sz],
            k % 3 ? color : 0xfff29c,
          )
        }
      }
    }
    wood.between([0, -1.35, 0], [0.16, 5.9, 0], 0.43, earth, stick)
    if (pine) {
      for (let i = 0; i < 5; i++) {
        const y = 3.1 + i * 1.09,
          r = 2.2 - i * 0.31
        wood.part(
          pineShape,
          [0, y, 0],
          [r, 3.2, r],
          i < 2 ? 0x949ea3 : 0xdfefde,
          q.setFromAxisAngle(up, i),
        )
        for (let j = 0; j < 11; j++) {
          const a = (j * tau) / 11 + i
          const v: Point = [Math.cos(a) * r * 0.64, y - 1.42 + 0.38 * random(), Math.sin(a) * r * 0.64]
          wood.part(pineShape, v, [0.37 * r, 1.75, 0.43 * r], j % 2 ? 0xaec1ab : 0xddedc3)
        }
      }
    } else {
      for (let i = 0; i < 5; i++) {
        const a = i * 2.38,
          x = 1.79 * Math.cos(a),
          z = 1.79 * Math.sin(a),
          y = 3.55 + i * 0.54
        wood.between([0.11, 1.65 + i * 0.48, 0], [x, y, z], 0.2, earth, stick)
        canopy(x, y, z, 1.38 + (i % 2) * 0.34)
      }
      canopy(0.1, 6.36, 0, 1.85)
    }
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
    m.customProgramCacheKey = () => 'orchard'
    m.onBeforeCompile = (sh) => {
      sh.uniforms.clock = sky.clock
      sh.vertexShader =
        'uniform float clock; varying vec3 here;\n' +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          `
       #include <begin_vertex>
       here=(instanceMatrix*vec4(position,1.)).xyz;
       transformed.x+=.013*max(0.,position.y-2.)*sin(clock*1.42+here.z*.39+here.x*.42);
     `,
        )
      sh.fragmentShader =
        'varying vec3 here;\n' +
        grain +
        sh.fragmentShader.replace(
          '#include <color_fragment>',
          `
       #include <color_fragment>
       float fleck=noise(here.xz*4.+here.y);
       diffuseColor.rgb*=.76+.46*fleck;
       diffuseColor.rgb+=vec3(.055,.036,.01)*smoothstep(.6,.69,fleck);
     `,
        )
    }
    return wood.mesh(m)
  }
  const pine = species(true),
    broad = species(false)
  // Near trees have layered leafy crowns. Cheaper silhouettes cover far ridges.
  const simple = new Scenery()
  simple.between([0, -1.4, 0], [0, 6, 0], 0.45, earth, stick)
  for (let i = 0; i < 7; i++) {
    const a = 2.4 * i
    simple.part(
      rock,
      [1.33 * Math.sin(a), 3.88 + i * 0.37, 1.28 * Math.cos(a)],
      [1.75, 1.53, 1.75],
      i < 3 ? 0x91ab86 : 0xe9faad,
    )
  }
  simple.part(rock, [0, 6.49, 0], [1.82, 1.44, 1.92], 0xddedae)
  const distant = simple.mesh(new T.MeshLambertMaterial({ vertexColors: true }))
  const stones = new Scenery()
  stones.part(rock, [0, 0, 0], [1, 1, 1], 0xc4bbc0)
  stones.part(rock, [0.05, 0.63, 0], [0.92, 0.54, 0.9], 0x9aa850)
  const outcrop = stones.mesh(new T.MeshLambertMaterial({ vertexColors: true }))
  type Grove = { x: number; y: number; z: number; s: number; color: number; rot: number }
  const crowns: Grove[] = [],
    firs: Grove[] = [],
    far: Grove[] = [],
    stone: Grove[] = []
  function plant(x: number, z: number, s: number, type: Grove[], color: number) {
    // Keep the sightline from the hill bell to the gada clear.
    const rot = random() * tau
    if (z < -96 && z > -119 && Math.abs(x + 73 - (z + 100) * 0.39) < 5) return
    cast(x, z, s * (type === stone ? 1.7 : 2.36), 0.65)
    if (type !== stone) cast(x + s * 2.6, z - s * 1.24, s * 3.86, 0.59)
    type.push({ x, y: terrain(x, z), z, s, rot, color })
  }
  for (let i = 0; i < 1910; i++) {
    const x = (random() - 0.5) * 392,
      z = (random() - 0.5) * 390 - 65,
      y = terrain(x, z)
    if (y < sea + 1.1 || (Math.abs(x) < 12 && z > -155 && z < 20) || pathDistance(x, z) < 4.6) continue
    if (
      Math.hypot(x, z) < 18 ||
      solids.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + 3.4) ||
      bells.some((s) => Math.hypot(x - s.x, z - s.z) < 6)
    )
      continue
    if (Math.hypot(x, z + 157) < 37 || Math.hypot(x - 75, z + 66) < 13) continue
    const high = y > 10 || z < -142 || Math.abs(x) > 106
    const blossom = Math.hypot(x - 61, z + 125) < 25
    const color = blossom
      ? [0xff9694, 0xffb4ce, 0xe96374]
      : high
        ? [0x357467, 0x24635d, 0x4b8c69]
        : [0x548c42, 0x719c37, 0x94ad39, 0x3a9357, 0xd4b037]
    const groupColor = color[Math.floor(random() * color.length)]
    if (random() < 0.24) {
      plant(x, z, 0.7 + random() * 2, stone, 0xf9f4ea)
    } else if (Math.abs(x) > 127 || Math.abs(z + 65) > 130)
      plant(x, z, 0.95 + random() * 1.29, far, groupColor)
    else if (high && !blossom) plant(x, z, 0.55 + random() * 1.32, firs, groupColor)
    else if (random() < 0.76 || blossom) plant(x, z, 0.56 + random() * 0.79, crowns, groupColor)
    else plant(x, z, 0.42 + random() * 0.72, far, groupColor)
  }
  for (const [x, z, s, c] of [
    [-12, -9, 1.57, 0xb4b92f],
    [14, -15, 1.58, 0x519541],
    [-17, -16, 1.12, 0x578536],
    [-10, 10, 1.18, 0x72a828],
    [10, 3, 1.4, 0xcf872d],
    [-26, -29, 1.3, 0xff8a4f],
  ])
    plant(x, z, s, crowns, c)
  for (const [i, [x, z]] of greatTrees.entries()) {
    plant(x, z, 2.75, crowns, i ? 0x6eab42 : 0xff879d)
  }
  for (let j = 0; j < 270; j++) {
    const x = random() * 244 - 122,
      z = -119 - random() * 93
    if (
      Math.abs(x) < 35 ||
      (Math.abs(x - 60) < 29 && z > -151) ||
      (Math.abs(x + 79) < 18 && z > -139) ||
      pathDistance(x, z) < 5
    )
      continue
    plant(x, z, 0.55 + random() * 0.88, firs, j % 2 ? 0x27645c : 0x51865a)
  }
  const frustum = new T.Frustum()
  const lens = new T.Matrix4()
  const bounds = new T.Sphere()
  function instances(base: T.Mesh, items: Grove[], mode: 'trees' | 'far' | 'stone') {
    const many = new T.InstancedMesh(base.geometry, base.material, items.length)
    const matrices = items.map(({ x, y, z, s, color, rot }) => {
      const scl =
        mode === 'stone' ? new T.Vector3(s * 1.16, s * (s > 5 ? 1.49 : 0.52), s) : new T.Vector3(s, s, s)
      matrix.compose(new T.Vector3(x, y, z), q.setFromAxisAngle(up, rot), scl)
      return { m: matrix.clone(), c: new T.Color(color) }
    })
    many.frustumCulled = false
    many.castShadow = mode !== 'far'
    many.receiveShadow = true
    group.add(many)
    return (pos: T.Vector3) => {
      let k = 0
      for (let i = 0; i < items.length; i++) {
        const tree = items[i]
        const d2 = (tree.x - pos.x) ** 2 + (tree.z - pos.z) ** 2
        if (mode === 'trees' && d2 > 178 ** 2) continue
        // Nearby objects can cast shadows into the frame from behind us.
        if (d2 > 55 ** 2) {
          bounds.center.set(tree.x, tree.y + 4 * tree.s, tree.z)
          bounds.radius = 7 * tree.s + 11
          if (!frustum.intersectsSphere(bounds)) continue
        }
        many.setMatrixAt(k, matrices[i].m)
        many.setColorAt(k++, matrices[i].c)
      }
      many.count = k
      many.instanceMatrix.needsUpdate = true
      if (many.instanceColor) many.instanceColor.needsUpdate = true
    }
  }
  const draws = [
    instances(pine, firs, 'trees'),
    instances(broad, crowns, 'trees'),
    instances(outcrop, stone, 'stone'),
    instances(distant, far, 'far'),
  ]
  const last = new T.Vector3(999, 999, 999),
    facing = new T.Quaternion()
  const previousProjection = new T.Matrix4()
  return (camera: T.Camera) => {
    if (
      last.distanceToSquared(camera.position) < 9 &&
      facing.angleTo(camera.quaternion) < 0.035 &&
      previousProjection.equals(camera.projectionMatrix)
    )
      return
    last.copy(camera.position)
    facing.copy(camera.quaternion)
    previousProjection.copy(camera.projectionMatrix)
    frustum.setFromProjectionMatrix(
      lens.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    draws.forEach((f) => f(camera.position))
  }
}
