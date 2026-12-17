import * as T from 'three'
import { Scenery } from '../island.ts'
import { sea, river, terrain } from './terrain.ts'
import { grain, type Sky } from './sky.ts'

export function water(group: T.Group, sky: Sky, grid: T.Texture, random: () => number) {
  const uniforms = {
    clock: sky.clock,
    evening: sky.evening,
    heights: { value: grid },
    sky: { value: sky.texture },
  }
  const vertexShader = `
 varying vec3 here;
 void main(){
   here=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(here,1.);
 }`
  const lake = new T.Mesh(
    new T.PlaneGeometry(310, 150).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader:
        grain +
        `
 varying vec3 here;
 uniform float clock,evening;
 uniform sampler2D heights,sky;
 void main(){
   vec2 st=here.xz;
   vec3 view=normalize(cameraPosition-here);
   float depth=18.-dot(texture2D(heights,(st+vec2(160.5,225.5))/321.).rg,vec2(127.5,.498046875));
   float w=noise(st*vec2(.82,2.92)+vec2(clock*.53,clock*.41));
   float ripple=noise(st*vec2(.62,1.9)-vec2(clock*.32,clock*.43));
   vec3 reflectDir=reflect(-view,normalize(vec3((w-.5)*.19,1.,(ripple-.5)*.18)));
   vec3 mirror=texture2D(sky,vec2(atan(reflectDir.x,-reflectDir.z)*.63662+.46,asin(reflectDir.y)*1.62+.094)).rgb;
   vec3 col=mix(vec3(.23,.87,.72),vec3(.009,.36,.53),smoothstep(0.,2.8,depth+.42*w));
   col=mix(col,mirror,.07+.54*pow(1.-max(view.y,0.),3.));
   col=mix(col,col*vec3(.64,.28,.46)+vec3(.13,.026,.087),evening);
   float foam=1.-smoothstep(.05,.14,abs(depth-.14*w-.073*sin(clock*2.+ripple*4.)));
   float sun=pow(max(0.,dot(reflectDir,normalize(vec3(-.57,.265,-1.)))),28.);
   col+=vec3(1.,.96,.75)*(.49*foam+(sun*1.4+.4)*smoothstep(.73,.88,w*.57+ripple*.43));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`,
    }),
  )
  const x = 78,
    z = river(x),
    top = sea + 17
  lake.position.set(0, sea, -65)
  const fall = new T.Mesh(
    new T.PlaneGeometry(9, 17).rotateY(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      side: T.DoubleSide,
      fragmentShader:
        grain +
        `
 varying vec3 here;
 uniform float clock,evening;
 void main(){
   vec2 uv=here.zy;
   float streak=noise(uv*vec2(5.,.17)+vec2(0.,clock*1.87));
   float spray=noise(uv*vec2(2.,.41)+vec2(0.,clock*3.23));
   vec3 col=mix(vec3(.025,.49,.74),vec3(1.),.04+.72*streak+.32*spray);
   gl_FragColor=vec4(col*(1.-evening*.42),1.);
   #include <colorspace_fragment>
 }`,
    }),
  )
  fall.position.set(x, sea + 8.5, z)
  group.add(lake, fall)
  // A translucent rainbow rises from the spray. Its plane faces the lookout.
  const bow = new T.Mesh(
    new T.PlaneGeometry(24, 12),
    new T.ShaderMaterial({
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader,
      fragmentShader: `
     varying vec3 here;
     uniform float evening;
     void main(){
       float d=(distance(here,vec3(70.,-14.,-72.))-7.)*.51;
       vec3 spectrum=.57+.43*cos(6.28318*(vec3(.39,.69,.99)-d*.81));
       float alpha=smoothstep(0.,.27,d)*(1.-smoothstep(.74,1.,d));
       gl_FragColor=vec4(spectrum,.55*alpha*(1.-.7*evening));
       #include <colorspace_fragment>
     }`,
    }),
  )
  bow.position.set(70, sea + 6, -72)
  bow.rotation.y = -0.74
  group.add(bow)
  const drops = new T.BufferGeometry()
  const sprayPos = new T.BufferAttribute(new Float32Array(128 * 3), 3)
  drops.setAttribute('position', sprayPos)
  const mist = new T.Points(
    drops,
    new T.PointsMaterial({
      size: 0.11,
      color: 0xf4fcff,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    }),
  )
  mist.frustumCulled = false
  group.add(mist)
  const b = new Scenery(),
    foam = new Scenery(),
    stone = new T.DodecahedronGeometry(1),
    pad = new T.CylinderGeometry(1, 1, 1, 10)
  for (let i = 0; i < 47; i++) {
    const side = i % 2 ? 1 : -1,
      d = 4.84 + random() * 6.6
    b.part(
      stone,
      [x + random() * 8 - 2, sea + random() * 9, z + d * side],
      [2.8, 6 + random() * 6, 2.45],
      i % 2 ? 0x686785 : 0x747083,
    )
  }
  for (let i = 0; i < 28; i++) {
    const off = i % 2 ? 1 : -1,
      y = sea + random() * 15,
      v = z + (6.64 + random() * 3.75) * off
    b.part(stone, [x - 2, y, v], [3.3, 2.2, 2.85], 0x6d677b)
    b.part(stone, [x - 2, y + 1.43, v], [3.1, 1.1, 2.86], i % 3 ? 0x85a440 : 0x509446)
  }
  b.part(new T.BoxGeometry(), [x + 4, sea + 5, z], [7.94, 24, 15], 0x64647b)
  b.part(stone, [x + 5, top, z], [8, 2, 11], 0x719843)
  for (let i = 0; i < 92; i++) {
    const a = random() * 9 - 4.5
    foam.part(stone, [x - random() * 2, sea, z + a], [0.61 + random(), random() * 0.85, 0.82], 0xedffff)
    foam.part(stone, [x + 0.24, top - 0.19, z + a], [0.41, random() * 0.61, 0.51], 0xb7f5ff)
  }
  for (let i = 0; i < 270; i++) {
    const a = (random() - 0.5) * 134,
      h = river(a) + (random() - 0.5) * 37
    if (Math.abs(a) < 5 || terrain(a, h) > sea - 0.09) continue
    const r = random() * 0.37 + 0.16
    b.part(pad, [a, sea + 0.03, h], [r, 0.046, r], 0x54a444)
    if (i % 3) continue
    for (let j = 0; j < 7; j++) {
      const ang = (j * 6.28) / 7
      b.part(
        stone,
        [a + 0.14 * Math.sin(ang), sea + 0.17, h + 0.14 * Math.cos(ang)],
        [0.11, 0.19, 0.11],
        0xff89bd,
      )
    }
    b.orb([a, sea + 0.25, h], 0.1, 0xffbb39)
  }
  const spray = foam.mesh(new T.MeshBasicMaterial({ vertexColors: true }))
  group.add(b.mesh(new T.MeshLambertMaterial({ vertexColors: true })), spray)
  return (t: number) => {
    spray.position.y = 0.13 * Math.sin(t * 4)
    for (let i = 0; i < sprayPos.count; i++) {
      const f = (i * 0.731 + t * (1.25 + 0.4 * Math.sin(i))) % 1
      sprayPos.setXYZ(
        i,
        x - 1.1 - f * (3.2 + Math.sin(i * 2.1)),
        sea + 0.2 + f * (1 - f) * (6 + 4 * Math.sin(i)),
        z + ((i * 3.3) % 9) - 4.5,
      )
    }
    sprayPos.needsUpdate = true
  }
}
