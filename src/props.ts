import * as T from 'three'
import { petals } from './carnival.ts'

const sphere = new T.SphereGeometry(1,20,14)
const mats = new Map<string, T.MeshLambertMaterial>()
const full = Math.PI*2
function paint(hex: string){
  if(!mats.has(hex)) mats.set(hex,new T.MeshLambertMaterial({color:hex,side:T.DoubleSide}))
  return mats.get(hex)!
}
function oval(parent:T.Object3D,color:string,x:number,y:number,z:number,rx:number,ry=rx,rz=rx){
  const orb=new T.Mesh(sphere,paint(color))
  orb.position.set(x,y,z)
  orb.scale.set(rx,ry,rz)
  parent.add(orb)
  return orb
}
function thread(parent:T.Object3D,points:number[][],radius:number,hex:string){
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  const line=new T.Mesh(new T.TubeGeometry(curve,32,radius,6),paint(hex))
  parent.add(line)
}
function face(parent:T.Object3D,y:number,z:number){
  for(const side of [-1,1]){
    oval(parent,'#402443',side*.16,y,z,.044,.072,.03)
    oval(parent,'#ffffff',side*.16+.009,y+.032,z+.025,.016)
    oval(parent,'#ff7367',side*.235,y-.072,z-.005,.06,.032,.014)
  }
  thread(parent,[[-.07,y-.07,z],[0,y-.113,z],[.07,y-.07,z]],.015,'#402443')
}

export function makeKite(){
  const root=new T.Group()
  const s=[[0,.6,0],[-.57,.07,0],[0,-.69,0],[.57,.07,0]]
  ;['#ff4164','#ffa51c','#23d6c7','#ffdc2a'].forEach((c,i)=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute([...s[i],...s[(i+1)%4],0,.06,.105],3))
    geo.computeVertexNormals()
    root.add(new T.Mesh(geo,paint(c)))
  })
  for (let i=0;i<4;i++) thread(root,[s[i],s[(i+1)%4]],.019,'#fff6c8')
  face(root,0,.114)
  thread(root,[[0,-.65,0],[.055,-.95,0],[.42,-1.31,0],[.42,-1.78,0]],.014,'#fff4c7')
  for (const [i,[x,y]] of [[.025,-.85],[.255,-1.14],[.47,-1.55]].entries()){
    for(const side of [-1,1]) oval(root,['#ff3f5b','#ffce15','#1acec9'][i],x+side*.081,y,0,.097,.058,.051).rotation.z=side*.38
    oval(root,'#ff7856',x,y,.02,.052)
  }
  return root
}

export function makeStar(raised:boolean) {
  const group=new T.Group()
  const shape=new T.Shape()
  for(let i=0;i<10;i++){
    const a=i*full/10, r=i%2?.31:.54
    const x=Math.sin(a)*r, y=Math.cos(a)*r
    if(!i) shape.moveTo(x,y)
    else shape.lineTo(x,y)
  }
  shape.closePath()
  const star=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.17,bevelSize:.083,bevelThickness:.07,bevelSegments:3}),[paint('#ffdf25'),paint('#ff9908')])
  group.add(star)
  face(group,.03,.255)
  const base=new T.Mesh(new T.TorusGeometry(.59,.065,8,36),paint(raised?'#ff5b57':'#fffde3'))
  base.rotation.x=Math.PI/2
  base.position.y=.06
  if(raised) for(let i=1;i<4;i++) oval(base,'#fffde3',0,0,-i*.37,.086)
  return {group,base}
}

export function flowerPad(i:number) {
  const pad=new T.Group()
  const color=petals[i]
  for(let p=0;p<8;p++){
    const a=p*full/8
    oval(pad,color,1.03*Math.cos(a),.19,1.03*Math.sin(a),.59,.21,.59)
  }
  oval(pad,'#fff4c9',0,.27,0,1.01,.28,1.01)
  return pad
}

export function hoop(){
  const root=new T.Group()
  const ring=new T.Mesh(new T.TorusGeometry(1.44,.156,12,48),paint('#ffae13'))
  const inside=new T.Mesh(new T.TorusGeometry(1.32,.057,8,48),paint('#fffdd7'))
  root.add(ring,inside)
  for(let i=0;i<8;i++){
    const a=i*full/8
    oval(root,i%2?'#ffe53a':'#fff6bf',Math.cos(a)*1.45,Math.sin(a)*1.45,0,.195)
  }
  root.rotation.y=1.03
  return root
}

export function shadow(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=64
  const ctx=canvas.getContext('2d')!
  const fade=ctx.createRadialGradient(32,32,0,32,32,32)
  fade.addColorStop(0,'rgba(69,30,39,.46)')
  fade.addColorStop(.62,'rgba(78,43,25,.23)')
  fade.addColorStop(1,'rgba(95,52,38,0)')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,64,64)
  const mesh=new T.Mesh(new T.PlaneGeometry(1.97,1.25),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}))
  mesh.rotation.x=-Math.PI/2
  return mesh
}

// The clouds are batched. They scroll behind the player on the flight course.
export function skyProps(){
  const clouds=new T.InstancedMesh(sphere,new T.MeshLambertMaterial({color:'#f3fbff',emissive:'#4979a1'}),80)
  const temp=new T.Object3D()
  let count=0
  const positions=[[-15,4,-19,2.4],[-6,6.6,-17,1.4],[2.9,5.3,-20,1.75],[12.8,2.3,-21,1.72],[-3,1.54,-20,1.61],[-1,3,-24,1],[10,6,-25,1.4],[-12,8,-25,1]]
  for(const [x,y,z,r] of positions){
    for(const [u,v,s] of [[-1.08,.02,.66],[0,.42,1],[.95,.06,.77],[1.62,-.18,.41],[-.24,-.24,1.15]]){
      temp.position.set(x+u*r,y+v*r,z)
      temp.scale.set(s*r,s*r*(v<0?.38:.83),s*r)
      temp.updateMatrix()
      clouds.setMatrixAt(count++,temp.matrix)
    }
  }
  clouds.count=count
  const balloons=new T.Group()
  for(const [x,y,z,r,tint] of [[-11.9,5.5,-12,.56,'#ff4161'],[5.8,5.5,-15,.58,'#9965f7']] as const){
    const group=new T.Group()
    for(let i=0;i<10;i++){
      const a=i*full/10
      oval(group,i%2?tint:'#ffe47d',.5*Math.cos(a),0,.5*Math.sin(a),.46,1.09,.46)
    }
    oval(group,'#ad552d',0,-1.54,0,.29,.25,.29)
    for(const side of [-1,1]) thread(group,[[side*.35,-.85,0],[side*.18,-1.53,0]],.025,'#955134')
    group.scale.setScalar(r)
    group.position.set(x,y,z)
    balloons.add(group)
  }
  return {clouds,balloons}
}
