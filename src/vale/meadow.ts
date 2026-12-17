import * as T from 'three'
import { grain, type Sky } from './sky.ts'
import { terrain, pathDistance, sea, smooth, solids } from './terrain.ts'

// Bake soft contact shadows into the terrain so the far buildings and
// trees stay grounded outside the moving, near-field shadow camera.
export function shadeField() {
  const data = new Float32Array(321 * 321).fill(1)
  function cast(x: number, z: number, r: number, power: number) {
    x += 160
    z += 225
    for (let k = Math.max(0, Math.floor(z - r)); k <= Math.min(320, z + r); k++) {
      for (let j = Math.max(0, Math.floor(x - r)); j <= Math.min(320, x + r); j++) {
        const f = Math.max(0, 1 - ((j - x) ** 2 + (k - z) ** 2) / (r * r))
        data[k * 321 + j] = Math.max(0.27, data[k * 321 + j] * (1 - f * f * power))
      }
    }
  }
  for (const s of solids) {
    cast(s.x, s.z, s.r * 2.33, 0.68)
    cast(s.x + s.r * 0.76, s.z - s.r * 0.52, s.r * 1.87, 0.44)
  }
  return { data, cast }
}

// The mesh and the GPU meadow use the same grid. Outer rows get coarser as
// they climb into the distant ranges, with no cracks between LODs.
const n = 320
export function meadow(sky: Sky, random: () => number, shade: Float32Array) {
  const side = n + 1
  const pixels = new Uint8Array(side * side * 4)
  const surface = new T.BufferGeometry()
  const rows = side + 32
  const vertices = new Float32Array(rows * rows * 3)
  const colors = new Float32Array(vertices.length)
  const faces = []
  const coord = (j: number) => j + Math.sign(j) * Math.max(0, Math.abs(j) - n / 2) * 5
  const tint = new T.Color(),
    extra = new T.Color()
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < rows; i++) {
      const x = coord(i - 176),
        z = coord(j - 176) - 65,
        k = j * rows + i
      const h = terrain(x, z)
      const edge = Math.max(Math.abs(x), Math.abs(z + 65))
      const dist = edge > 145 ? 10 : pathDistance(x, z)
      const lawn = smooth(1.47, 2.53, dist)
      const spots =
        0.49 +
        0.18 * Math.sin(x * 0.36 + z * 0.45) +
        0.24 * Math.sin(z * 0.13 - x * 0.19) +
        0.08 * Math.sin(x * 2.2 + z * 0.621)
      const meadow = smooth(sea + 0.1, sea + 1.48, h)
      tint.setHex(0x459143).lerp(extra.setHex(0xc2cd4a), spots)
      tint.lerp(extra.setHex(0xe4bf76), 1 - lawn)
      tint.lerp(extra.setHex(0xe9cc91), 1 - meadow)
      tint.lerp(extra.setHex(0x4c7969), smooth(116, 172, edge) * 0.75)
      tint.lerp(extra.setHex(0x62718a), smooth(19, 35, h))
      tint.lerp(extra.setHex(0xe8f4ff), smooth(38, 53, h + Math.sin(x * 0.22) * 2))
      const kShade = edge <= 160 ? shade[(j - 16) * side + i - 16] : 1
      tint.multiplyScalar((0.85 + random() * 0.14) * kShade)
      tint.toArray(colors, k * 3)
      vertices.set([x, h, z], k * 3)
      if (edge <= 160) {
        const pixel = ((j - 16) * side + i - 16) * 4
        const height = Math.round((h + 32) * 512)
        pixels[pixel] = height >> 8
        pixels[pixel + 1] = height & 255
        pixels[pixel + 2] = Math.round(lawn * meadow * 255)
        pixels[pixel + 3] = Math.round(spots * kShade * 255)
      }
      if (i && j) faces.push(k - rows - 1, k - 1, k - rows, k - 1, k, k - rows)
    }
  surface.setIndex(faces)
  surface.setAttribute('position', new T.BufferAttribute(vertices, 3))
  surface.setAttribute('color', new T.BufferAttribute(colors, 3))
  surface.computeVertexNormals()
  const mat = new T.MeshLambertMaterial({ vertexColors: true })
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader =
      'varying vec3 valley;\n' +
      sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvalley=position;')
    sh.fragmentShader =
      'varying vec3 valley;\n' +
      grain +
      sh.fragmentShader.replace(
        '#include <color_fragment>',
        `
     #include <color_fragment>
     vec2 st=valley.xz;
     float flecks=.34*noise(st*.62)+.29*noise(st*2.8)+.23*noise(st*9.)+.14*noise(st*24.);
     float d=distance(cameraPosition,valley);
     float sunPatch=smoothstep(.23,.8,noise(st*.037)+.12*noise(st*.135));
     diffuseColor.rgb*=.79+.23*sunPatch;
     diffuseColor.rgb*=1.+(flecks-.5)*mix(1.26,.44,smoothstep(8.,72.,d));
   `,
      )
  }
  const floor = new T.Mesh(surface, mat)
  floor.receiveShadow = true
  const grid = new T.DataTexture(pixels, side, side, T.RGBAFormat)
  grid.magFilter = grid.minFilter = T.LinearFilter
  grid.needsUpdate = true
  // A camera-centred lattice of seeded blade clusters. No buffer uploads while moving.
  function plants(flowers: boolean) {
    const geo = new T.InstancedBufferGeometry()
    const pos: number[] = [],
      col: number[] = [],
      idx: number[] = []
    const add = (x: number, y: number, z: number, k: number, top = 0) => {
      pos.push(x, y, z)
      col.push(k, top, 0)
    }
    if (flowers) {
      add(-0.018, 0, 0, 0.48)
      add(0.018, 0, 0, 0.52)
      add(0, 0.92, 0, 0.69)
      idx.push(0, 1, 2)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3
        const j = pos.length / 3
        add(0, 0.83, 0, 0.62, 1)
        for (const s of [-1, 1])
          add(0.24 * Math.cos(a + s * 0.52), 0.99, 0.24 * Math.sin(a + s * 0.52), 1, 1)
        add(0.31 * Math.cos(a), 1.12, 0.31 * Math.sin(a), 1, 1)
        idx.push(j, j + 1, j + 2, j + 1, j + 2, j + 3)
      }
      add(0, 1.23, 0, 1, 2)
      add(-0.1, 0.96, 0, 1, 2)
      add(0.1, 0.96, 0.04, 1, 2)
      idx.push(27, 28, 29)
    } else {
      for (let i = 0; i < 4; i++) {
        const a = i * 1.83,
          r = i * 0.136,
          j = pos.length / 3
        const x = Math.cos(a),
          z = Math.sin(a)
        add(x * r - z * 0.073, 0, z * r + x * 0.073, 0.33)
        add(x * r + z * 0.073, 0, z * r - x * 0.073, 0.43)
        add(x * (r + 0.24) - z * 0.057, 0.53, z * (r + 0.24) + x * 0.057, 0.85)
        add(x * (r + 0.24) + z * 0.057, 0.53, z * (r + 0.24) - x * 0.057, 0.86)
        add(x * (r + 0.48), 1 - i * 0.061, z * (r + 0.48), 1.23)
        idx.push(j, j + 1, j + 2, j + 2, j + 1, j + 3, j + 2, j + 3, j + 4)
      }
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    geo.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        pos.map((_, i) => (i % 3 === 1 ? 1 : 0)),
        3,
      ),
    )
    geo.setIndex(idx)
    const count = flowers ? 78 : 214
    const offsets = new Float32Array(count * count * 2)
    for (let i = 0; i < count * count; i++) {
      offsets[i * 2] = (i % count) - count / 2
      offsets[i * 2 + 1] = Math.floor(i / count) - count / 2
    }
    geo.setAttribute('seed', new T.InstancedBufferAttribute(offsets, 2))
    geo.instanceCount = count * count

    const m = new T.MeshLambertMaterial({ side: T.DoubleSide, vertexColors: true })
    m.customProgramCacheKey = () => (flowers ? 'vale-flowers' : 'vale-grass')
    m.onBeforeCompile = (sh) => {
      sh.uniforms.grid = { value: grid }
      sh.uniforms.clock = sky.clock
      sh.vertexShader =
        'uniform sampler2D grid; uniform float clock;attribute vec2 seed;\n' +
        grain +
        sh.vertexShader.replace(
          '#include <begin_vertex>',
          `
     float stepSize=${flowers ? '.81' : '.31'};
     vec2 id=floor(cameraPosition.xz/stepSize)+seed;
     float a=hash(id),b=hash(id+74.31);
     vec2 root=(id+vec2(a,b))*stepSize;
     vec4 data=texture2D(grid,(root+vec2(160.5,225.5))/321.);
     float ht=dot(data.rg,vec2(127.5,.498046875))-32.;
     float dist=distance(vec3(root.x,ht,root.y),cameraPosition);
     float fade=(1.-smoothstep(23.,32.,dist))*smoothstep(1.9,3.4,dist);
     float h=fade*smoothstep(.1,.82,data.b+a*.22)*(.21+.44*b)*(.7+.46*data.a);
     float gust=sin(root.y*.81+root.x*.56-clock*2.3)*.15;
     vec3 leaf=mix(vec3(.03,.238,.043),vec3(.54,.71,.06),data.a*.71+.29*a);
     ${
       flowers
         ? `
       h*=1.29*step(.33,hash(id+1.8)+.24*sin(root.x*.8));
       float cl=hash(floor(root*.213));
       vec3 petals=cl<.28?vec3(.99,.94,.76):cl<.56?vec3(1.,.25,.015):cl<.78?vec3(1.,.65,.027):vec3(.71,.34,.86);
       if(color.g>0.) leaf=color.g>1.?vec3(1.,.49,.025):petals;
     `
         : ''
     }
     vColor.rgb=leaf*color.r*(.88+hash(id*1.77)*.23);
     mat2 rotate=mat2(cos(a*6.28),sin(a*6.28),-sin(a*6.28),cos(a*6.28));
     vec2 at=root+h*(rotate*position.xz+vec2(.12+gust,.028)*position.y*position.y);
     vec3 transformed=vec3(at.x,ht-.053+position.y*h,at.y);
     `,
        )
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal*=faceDirection;',
      )
    }
    const mesh = new T.Mesh(geo, m)
    mesh.receiveShadow = true
    mesh.frustumCulled = false
    return mesh
  }
  return { floor, grass: plants(false), flowers: plants(true), grid }
}
