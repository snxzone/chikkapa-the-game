import * as T from 'three'
import horizon from './himalaya.webp'

// A fixed, distant panorama. The hills and buildings in front of it are world geometry.
export function atmosphere() {
  const texture = new T.TextureLoader().load(horizon)
  texture.colorSpace = T.SRGBColorSpace
  texture.wrapS = T.MirroredRepeatWrapping
  const clock = { value: 0 },
    evening = { value: 0 }
  const dome = new T.Mesh(
    new T.SphereGeometry(490, 48, 24),
    new T.ShaderMaterial({
      uniforms: { sky: { value: texture }, evening },
      depthWrite: false,
      side: T.BackSide,
      vertexShader: `varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 ray;
   uniform sampler2D sky;
   uniform float evening;
   void main(){
     vec3 d=normalize(ray);
     vec2 p=vec2(atan(d.x,-d.z)*.63661977+.14,asin(d.y)*1.44-.103);
     vec3 col=texture2D(sky,p).rgb;
     col=mix(col,vec3(.044,.235,.69),smoothstep(.91,1.21,p.y));
     float s=distance(d,normalize(vec3(-.57,.265,-1.)));
     vec3 dusk=vec3(.04,.025,.2)+vec3(.74,.185,.124)*exp(-abs(d.y-.045)*4.);
     dusk+=vec3(.94,.57,.24)*pow(col.r,1.35)*exp(-abs(d.y-.095)*1.79);
     dusk+=vec3(.9,.275,.03)*exp(-4.*s);
     vec2 q=floor(p*155.);
     if(fract(sin(dot(q,vec2(245.07,41.232)))*857.187)>.984)
       dusk+=smoothstep(.33,.83,p.y)*(1.-smoothstep(.015,.18,length(fract(p*155.)-.5)));
     col=mix(col,dusk,evening);
     col+=vec3(1.,.79,.43)*(.26*exp(-4.5*s)+1.43*exp(-25.*s)+1.-smoothstep(.039,.041,s));
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`,
    }),
  )
  dome.renderOrder = -10
  const sun = new T.DirectionalLight(0xffedd4, 2.35)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  sun.shadow.normalBias = 0.026
  sun.shadow.bias = -0.00032
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 170 })
  sun.shadow.camera.updateProjectionMatrix()
  const fill = new T.HemisphereLight(0xfffaff, 0xa595bd, 1.63)
  const rim = new T.DirectionalLight(0xffde9a, 1.18)
  rim.position.set(-5, 5, -8)
  const fog = new T.FogExp2(0xc0e3f5, 0.00445)
  const colors = [0xffedd4, 0xff924d, 0xfffaff, 0xabafff, 0xc0e3f5, 0xf7af9c].map((c) => new T.Color(c))
  function light(camera: T.Camera, t: number, dusk: number) {
    evening.value = dusk
    clock.value = t
    dome.position.copy(camera.position)
    const p = camera.position
    const x = Math.round(p.x),
      z = Math.round(p.z),
      y = Math.round(p.y)
    sun.position.set(x - 54, y + 69 - dusk * 28, z + 26 - dusk * 53)
    sun.target.position.set(x, y, z)
    sun.color.copy(colors[0]).lerp(colors[1], dusk)
    sun.intensity = 2.35 - dusk * 0.57
    fill.intensity = 1.63 - dusk * 0.39
    fill.color.copy(colors[2]).lerp(colors[3], dusk)
    rim.intensity = 1.18 - dusk * 0.24
    fog.color.copy(colors[4]).lerp(colors[5], dusk)
  }
  return { dome, sun, fill, rim, fog, light, clock, evening, texture }
}
export type Sky = ReturnType<typeof atmosphere>
export const grain = `
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
  mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
}
`
