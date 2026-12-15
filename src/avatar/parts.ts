import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Euler,
  Float32BufferAttribute,
  Matrix3,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three'

export type Point = [number, number, number]
type Rotation = number | Point
type Tint = string | ((position: Vector3) => string)
export const tau = Math.PI * 2
export const sides = [-1, 1] as const
// The same few unit spheres are reused for every doll and every thumbnail.
// They remain CPU-side and never own WebGL resources.
const spheres = new Map<number, SphereGeometry>()

// Assemble shapes in the same local coordinate system, then draw an entire
// articulated part in one indexed mesh. Only the finished meshes reach the GPU.
export class Part {
  private positions: number[] = []
  private colors: number[] = []
  private normals: number[] = []
  private faces: number[] = []

  private add(g: BufferGeometry, tint: Tint, transform?: Matrix4) {
    const p = g.getAttribute('position')
    const n = g.getAttribute('normal')
    const offset = this.positions.length / 3
    const v = new Vector3()
    const normal = new Vector3()
    const normalMatrix = transform && new Matrix3().getNormalMatrix(transform)
    const color = new Color()
    if (typeof tint === 'string') color.set(tint)
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      normal.fromBufferAttribute(n, i)
      if (transform && normalMatrix) {
        v.applyMatrix4(transform)
        normal.applyNormalMatrix(normalMatrix)
      }
      this.positions.push(v.x, v.y, v.z)
      if (typeof tint === 'function') color.set(tint(v))
      // Painted soft occlusion on undersides complements the scene light.
      const shade = 1 + Math.min(normal.y, 0) * 0.13
      this.colors.push(color.r * shade, color.g * shade, color.b * shade)
      this.normals.push(normal.x, normal.y, normal.z)
    }
    const idx = g.index
    for (let i = 0; i < (idx?.count ?? p.count); i++) {
      this.faces.push(offset + (idx ? idx.getX(i) : i))
    }
  }

  ellipsoid(center: Point, radii: Point, tint: Tint, rotation: Rotation = 0, detail = 12) {
    const angles: Point = typeof rotation === 'number' ? [0, 0, rotation] : rotation
    const matrix = new Matrix4().compose(
      new Vector3(...center),
      new Quaternion().setFromEuler(new Euler(...angles)),
      new Vector3(...radii),
    )
    let shape = spheres.get(detail)
    if (!shape) {
      shape = new SphereGeometry(1, detail, Math.max(6, Math.ceil(detail * 0.68)))
      spheres.set(detail, shape)
    }
    this.add(shape, tint, matrix)
  }

  bead(x: number, y: number, z: number, radius: number, color: string) {
    this.ellipsoid([x, y, z], [radius, radius, radius], color)
  }

  cord(points: Point[], radius: number, tint: Tint, closed = false) {
    const curve = new CatmullRomCurve3(
      points.map((p) => new Vector3(...p)),
      closed,
    )
    this.add(new TubeGeometry(curve, points.length * 3, radius, 7, closed), tint)
    if (!closed && typeof tint === 'string') {
      this.bead(...points[0]!, radius, tint)
      this.bead(...points[points.length - 1]!, radius, tint)
    }
  }

  // Closed rings from the centre of a patch toward its edge, or from the
  // bottom of a garment to the top. Position and colour share the same seam.
  rings(
    rows: number,
    columns: number,
    sample: (row: number, angle: number, col: number) => Point,
    tint: Tint,
    closed = true,
  ) {
    const pos = []
    const idx = []
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < columns; col++) {
        pos.push(...sample(row, (col / columns) * tau, col))
        if (row === 0 || (!closed && col === columns - 1)) continue
        const i = row * columns + col
        const j = row * columns + ((col + 1) % columns)
        idx.push(i - columns, i, j, i - columns, j, j - columns)
      }
    }
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    this.add(geo, tint)
  }

  // Rows are [height, half width, half depth].
  lathe(profile: Point[], tint: Tint, x = 0, z = 0) {
    this.rings(
      profile.length,
      24,
      (r, a) => {
        const [y, w, d] = profile[r]!
        return [x + Math.cos(a) * w, y, z + Math.sin(a) * d]
      },
      tint,
    )
  }

  star(x: number, y: number, z: number, radius: number, color: string, tilt = 0) {
    this.rings(
      4,
      10,
      (r, a, col) => {
        const d = radius * (col % 2 ? 0.57 : 1) * [0, 0.84, 1, 0.98][r]!
        return [
          x - Math.sin(a + tilt) * d,
          y + Math.cos(a + tilt) * d,
          z + [0.32, 0.22, 0.13, -0.18][r]! * radius,
        ]
      },
      color,
    )
  }

  flower(x: number, y: number, z: number, radius: number, color: string) {
    for (let i = 0; i < 5; i++) {
      const a = (i * tau) / 5
      this.ellipsoid(
        [x - Math.sin(a) * radius * 0.53, y + Math.cos(a) * radius * 0.53, z],
        [radius * 0.36, radius * 0.51, radius * 0.27],
        color,
        a,
        9,
      )
    }
    this.bead(x, y, z + radius * 0.24, radius * 0.35, '#ffb817')
  }

  mesh(material: MeshStandardMaterial, pivot: Point = [0, 0, 0]) {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('normal', new Float32BufferAttribute(this.normals, 3))
    geo.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    geo.setIndex(this.faces)
    geo.translate(-pivot[0], -pivot[1], -pivot[2])
    const mesh = new Mesh(geo, material)
    mesh.position.set(...pivot)
    mesh.castShadow = true
    return mesh
  }
}
