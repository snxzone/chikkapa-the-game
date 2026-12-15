import { Group, Mesh, MeshStandardMaterial } from 'three'
import { makeArm, makeBody, makeLeg } from './avatar/body.ts'
import { makeEye, makeHead } from './avatar/head.ts'
import { sides } from './avatar/parts.ts'
import { type Look } from './avatar/wardrobe.ts'

export { defaultLook, helperLooks, wardrobe, type Item, type Look } from './avatar/wardrobe.ts'

export type Pose = 'idle' | 'run' | 'jump' | 'wave' | 'win' | 'fly'

/** The root belongs to the caller. Local Y=0 is the floor, +Z is forward. */
export function createAvatar(look: Look) {
  const root = new Group()
  const torso = new Group()
  const matte = new MeshStandardMaterial({ vertexColors: true, roughness: 0.68 })
  const gloss = new MeshStandardMaterial({ vertexColors: true, roughness: 0.36 })
  const head = makeHead(look).mesh(matte, [0, 1.113, 0])
  const eyes = sides.map(side => {
    const eye = makeEye().mesh(gloss)
    eye.position.set(side * 0.217, 1.556 - 1.113, 0.642)
    eye.rotation.y = side * 0.207
    head.add(eye)
    return eye
  })
  const armPart = makeArm(look)
  const arms = sides.map(side => {
    const arm = armPart.mesh(matte)
    arm.position.set(side * 0.311, 0.894, 0)
    return arm
  })
  const legs = sides.map(side => {
    const leg = makeLeg(look, side).mesh(matte)
    leg.position.set(side * 0.17, 0.491, 0)
    return leg
  })
  torso.add(head, makeBody(look).mesh(matte), ...arms)
  root.add(torso, ...legs)

  let previousTime = -Infinity
  const lifted = [0, 0]
  function animate(seconds: number, pose: Pose) {
    const run = pose === 'run'
    const air = pose === 'jump' || pose === 'fly'
    const win = pose === 'win'
    const wave = pose === 'wave'
    const sway = Math.sin(2.6 * seconds)
    const swing = Math.sin(12.8 * seconds)
    // Ease hands up and down across pose changes, independent of frame rate.
    const dt = seconds - previousTime
    const blend = dt > 0 && dt < 0.25 ? 1 - Math.exp(-dt * 17) : 1
    previousTime = seconds
    const hop = win ? 0.22 * Math.abs(Math.sin(5.4 * seconds)) : 0
    const blink = Math.abs((seconds + 0.85) % 3.87 - 2.6)
    for (const eye of eyes) eye.scale.y = Math.max(0.055, Math.min(1, blink / 0.084))
    torso.position.y = hop + (run ? 0.053 * swing ** 2 : sway * 0.012)
    torso.rotation.x = run ? 0.108 : pose === 'fly' ? 0.16 : 0
    torso.rotation.y = run ? swing * 0.117 : 0.04 * sway
    head.rotation.x = run ? -0.088 : -0.024 + 0.016 * Math.cos(3.3 * seconds)
    head.rotation.z = (wave ? 0.104 : 0) + (run ? 0.024 * swing : 0.045 * sway)
    head.rotation.y = 0.058 * Math.sin(1.72 * seconds)
    for (let i = 0; i < sides.length; i++) {
      const s = sides[i]!
      const arm = arms[i]!
      const leg = legs[i]!
      const target = win || (wave && s === 1) ? 1 : 0
      lifted[i] += (target - lifted[i]!) * blend
      const raised = lifted[i]!
      const rest = air ? 1.525 + 0.09 * sway : 0.417 + sway * 0.052
      const lift = rest + (2.17 + 0.245 * Math.sin(9.2 * seconds) - rest) * raised
      arm.rotation.set(run ? s * swing * 0.924 : -0.137 + 0.563 * raised, 0, s * lift)
      leg.rotation.x = run ? -s * swing * 0.767 : air ? s * 0.525 : 0
      leg.rotation.y = s * 0.123
      // Roll over the broad heel or toe as the foot lands. These offsets
      // mirror the two lowest sole rings in makeLeg.
      const c = Math.cos(leg.rotation.x), z = Math.sin(leg.rotation.x)
      const heel = 0.491 * c + 0.057 * z + 0.183 * Math.abs(z)
      const toe = 0.475 * c + 0.057 * z + 0.217 * Math.abs(z)
      leg.position.y = hop + Math.max(heel, toe, 0.491 + (run ? Math.max(0, -s * swing) * 0.066 : 0))
    }
  }

  function dispose() {
    root.removeFromParent()
    root.traverse(child => {
      if (child instanceof Mesh) child.geometry.dispose()
    })
    matte.dispose()
    gloss.dispose()
  }

  animate(0, 'idle')
  previousTime = -Infinity
  return { root, animate, dispose }
}
