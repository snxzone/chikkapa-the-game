// Distances in metres, time in seconds. The same course runs locally for every rider.
export const STEP = 1 / 60
export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi))
export const helpers = {
  papa: { name: 'Papa', power: 'Magnet', tip: 'Reach stars, flowers and hoops from farther away.' },
  mama: { name: 'Mama', power: 'Slow time', tip: 'Shiva’s stillness slows the clock and the flying hoops.' },
  nani: { name: 'Nani', power: 'Guide', tip: 'Let go of the controls. Nani guides you to the next goal.' },
}
export type Helper = keyof typeof helpers
export const stars = [
  [-2, 2, 0], [-6, 0, 0], [-4, -4, 1], [1, -6, 0],
  [5, -3, 0], [6, 1, 1], [3, 5, 0], [-3, 5, 0],
]
export const flowers = [[-5, -3], [4.5, -3.5], [-4, 3.8], [5, 3.5]]
export const petals = ['#fc4983', '#00bfb2', '#ff9a16', '#965aff']
export const phrases = [[0, 2], [3, 1, 0], [2, 1, 3, 0]]
export const song = phrases.flat()
const heights = [0, 2, -1.6, 0.4, -2.4, 1.65, -0.4]
export const chapter = [
  {title:'Star scramble', prize:'Sunshine', goal:stars.length, par:14,
    speech:'Whoosh! The wind took my three bows. Can you catch the stars to stitch my first one?',
    task:'Collect the stars', controls:'Click a star to run and leap. Or use arrows and Space to jump.'},
  {title:'Flower song', prize:'Melody', goal:song.length, par:19,
    speech:'My second bow is hiding in a song. The flowers remember how it goes!',
    task:'Play the flower song', controls:'Click the flowers in the order shown, or press 1 to 4.'},
  {title:'Sky parade', prize:'Breeze', goal:7, par:24,
    speech:'My last bow blew above the clouds! Take Hanuman’s gift of flight and bring it home.',
    task:'Fly through the hoops', controls:'Point up or down to steer, or use the arrow keys. More hoops keep coming!'},
]
export type Cue = 'jump' | 'star' | 'oops' | 'summon' | 'ring' | number
export type Move = {x:number;y:number;z:number;yaw:number;n:number}

export class Round {
  index: number
  helper: Helper
  x=0; y=0; z=0; yaw=0; vx=0; vy=0; vz=0
  n=0; time=0; clock=0; active=0; cooldown=0; misses=0
  taken = stars.map(()=>false)
  destination: number[] | null = null
  selected=-1
  jumpBuffer=0
  flightTarget=0
  distance=0
  passed=0
  error=0
  signal: (cue:Cue)=>void
  constructor(index:number, helper:Helper, signal:(cue:Cue)=>void = ()=>{}) {
    this.index=index
    this.helper=helper
    this.signal=signal
    if(index === 2) this.x=-4
  }
  get description(){ return chapter[this.index] }
  get finished(){ return this.n >= this.description.goal }
  get score(){ return Math.max(100, Math.round(200 - Math.max(0,this.clock-this.description.par)*3 - this.misses*5)) }
  get magnet(){return this.active>0 && this.helper==='papa'}
  get guide(){return this.active>0 && this.helper==='nani'}
  get phrase(){return this.n<2 ? 0 : this.n<5 ? 1 : 2}
  get phraseStart(){return [0,2,5][this.phrase]}
  hoop(i:number){
    return {x:this.x+10+8.5*i-this.distance, y:heights[i%heights.length]}
  }
  summon(){
    if(this.cooldown>0 || this.finished) return
    this.active=7
    this.cooldown=12
    if(this.helper==='nani') this.destination=null
    this.signal('summon')
  }
  jump(){
    if(this.index !== 2) this.jumpBuffer=0.16
  }
  aim(x:number,z:number, selected=-1){
    this.destination=[x,z]
    this.selected=selected
  }
  flower(i:number){if(flowers[i]) this.aim(flowers[i][0],flowers[i][1],i)}
  snapshot():Move {const {x,y,z,yaw,n}=this; return {x,y,z,yaw,n}}
  step(dx=0,dz=0){
    if(this.finished) return
    this.active=Math.max(0,this.active-STEP)
    this.cooldown=Math.max(0,this.cooldown-STEP)
    this.error=Math.max(0,this.error-STEP)
    const dt=this.active && this.helper==='mama' ? STEP*0.48 : STEP
    this.time+=STEP
    this.clock+=dt
    if(this.index===2){
      this.fly(dz,dt)
      return
    }
    if(dx || dz){
      this.destination=null
      this.selected=-1
    } else if(this.guide && !this.destination) {
      if(this.index===0){
        const nearest=stars.map(([x,z],i)=>this.taken[i]?Infinity:Math.hypot(x-this.x,z-this.z))
        const i=nearest.indexOf(Math.min(...nearest))
        this.aim(stars[i][0],stars[i][1],i)
      } else this.flower(song[this.n])
    }
    if(this.destination){
      dx=(this.destination[0]-this.x)*1.6
      dz=(this.destination[1]-this.z)*1.6
      if(Math.hypot(dx,dz)<0.22 && !(this.index===0 && stars[this.selected]?.[2] && !this.taken[this.selected])) this.destination=null
    }
    const speed=6.35/Math.max(1,Math.hypot(dx,dz))
    this.vx+=(dx*speed-this.vx)*0.32
    this.vz+=(dz*speed-this.vz)*0.32
    this.x+=this.vx*STEP
    this.z+=this.vz*STEP
    if(Math.hypot(this.vx,this.vz)>0.2) this.yaw=Math.atan2(this.vx,this.vz)
    const r=Math.hypot(this.x,this.z)
    if(r>8.45){
      const ux=this.x/r,uz=this.z/r
      this.x=8.45*ux; this.z=8.45*uz
      const outward=Math.max(0,this.vx*ux+this.vz*uz)
      this.vx-=outward*ux;this.vz-=outward*uz
    }
    if(this.jumpBuffer>0 && this.y===0){
      this.vy=8.4; this.jumpBuffer=0; this.signal('jump')
    }
    this.jumpBuffer-=STEP
    this.vy-=22*STEP
    this.y=Math.max(0,this.y+this.vy*STEP)
    if(!this.y) this.vy=0
    if(this.index===0) {
      stars.forEach(([x,z,high],i)=>{
        if(this.taken[i]) return
        const d=Math.hypot(x-this.x,z-this.z)
        if(high && d<1.9 && this.destination && Math.hypot(this.destination[0]-x,this.destination[1]-z)<1.2 && this.y===0) this.jump()
        if(d<(this.magnet?2.75:1.06) && (!high || this.y>0.48 || this.magnet)){
          this.taken[i]=true; this.n++; this.signal('star')
          if(i===this.selected) this.destination=null
        }
      })
    } else {
      const i=flowers.findIndex(([x,z],i)=> (this.selected===-1 || this.selected===i) &&
        Math.hypot(x-this.x,z-this.z)<(this.magnet?2.25:1.22))
      if(i<0) this.lastFlower=-1
      else if(i!==this.lastFlower){
        this.lastFlower=i
        if(i===song[this.n]){
          this.n++
          this.signal(i)
        } else {
          this.error=0.65; this.misses++; this.signal('oops')
        }
        if(this.selected===i) {this.destination=null;this.selected=-1}
      }
    }
  }
  private lastFlower=-1
  private fly(axis:number, dt:number){
    this.distance+=dt*3.6
    const next=this.hoop(this.passed)
    if(axis) this.flightTarget=clamp(this.flightTarget-axis*STEP*5.8,-3.1,3.1)
    else if(this.guide) this.flightTarget=next.y
    this.vy+=((this.flightTarget-this.y)*75 - 15*this.vy)*STEP
    this.vy=clamp(this.vy,-7,7)
    this.y=clamp(this.y+this.vy*STEP,-3.2,3.2)
    if(next.x<=this.x){
      this.passed++
      if(Math.abs(next.y-this.y)<(this.magnet?2.4:1.23)){
        this.n++; this.signal('ring')
      } else {
        this.error=0.72;this.misses++;this.signal('oops')
      }
    }
  }
}
