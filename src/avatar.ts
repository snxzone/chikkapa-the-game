import { Group, Matrix4, Mesh, MeshStandardMaterial } from 'three'
import { makeArm, makeBody, makeLeg } from './avatar/body.ts'
import { makeEye, makeHead } from './avatar/head.ts'
import { sides } from './avatar/parts.ts'
import { tall, type Look } from './avatar/wardrobe.ts'

export { defaultLook, helperLooks, wardrobe, type Item, type Look } from './avatar/wardrobe.ts'

export type Pose = 'idle' | 'run' | 'jump' | 'wave' | 'win' | 'fly' | 'cast'

/** The root belongs to the caller. Local Y=0 is the floor, +Z is forward. */
export function createAvatar(look: Look) {
  const root = new Group()
  const torso = new Group()
  const child = tall(look)
  const legHeight = child ? 1.84 : 1
  const bodyHeight = child ? 1.18 : 1
  const bodyWidth = child ? 0.74 : 1
  const hip = legHeight * 0.491
  const matte = new MeshStandardMaterial({ vertexColors: true, roughness: 0.68 })
  const gloss = new MeshStandardMaterial({ vertexColors: true, roughness: 0.36 })
  const head = makeHead(look).mesh(matte, [0, 1.113, 0])
  if (child) {
    head.position.y = head.position.y * bodyHeight - (look.outfit === 7 ? 0.034 : 0)
    head.scale.set(0.665, 0.705, 0.664)
  }
  const eyes = sides.map((side) => {
    const eye = makeEye(look, side).mesh(gloss)
    const openFace = look.hair >= 7 && ![0, 3, 4].includes(look.hat)
    eye.position.set(
      side * 0.217,
      (child ? 1.557 : 1.556) - 1.113,
      child ? (openFace ? 0.615 : 0.627) : 0.642,
    )
    eye.rotation.y = side * (openFace ? 0.313 : 0.207)
    if (child) {
      eye.scale.set(0.96, 1, 0.51)
      if (openFace) eye.rotation.x = -0.07
    }
    head.add(eye)
    return eye
  })
  const arms = sides.map((side) => {
    const arm = makeArm(look, side).mesh(matte)
    arm.position.set(side * 0.311 * bodyWidth, 0.894 * bodyHeight, 0)
    arm.scale.set(bodyWidth, bodyHeight, bodyWidth)
    return arm
  })
  const legs = sides.map((side) => {
    const leg = makeLeg(look, side).mesh(matte)
    leg.position.set(side * (child ? 0.119 : 0.17), hip, 0)
    // Widen the stance toward the shoes without pulling the shorts out
    // from under the shirt at the hip or tilting the soles off the ground.
    if (child) leg.geometry.applyMatrix4(new Matrix4().makeShear(0, 0, -side * 0.074, 0, 0, 0))
    leg.scale.set(bodyWidth, legHeight, bodyWidth)
    return leg
  })
  const body = makeBody(look).mesh(matte)
  body.scale.set(bodyWidth, bodyHeight, bodyWidth)
  torso.add(head, body, ...arms)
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
    const blink = Math.abs(((seconds + 0.85) % 3.87) - 2.6)
    for (const eye of eyes) eye.scale.y = (child ? 1.1 : 1) * Math.max(0.055, Math.min(1, blink / 0.084))
    torso.position.y = hip - 0.491 * bodyHeight + hop + (run ? 0.053 * swing ** 2 : sway * 0.012)
    torso.rotation.x = run ? 0.108 : pose === 'fly' ? 0.16 : 0
    torso.rotation.y = pose === 'cast' ? -0.42 : run ? swing * 0.117 : 0.04 * sway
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
      const rest = air ? 1.525 + 0.09 * sway : (child ? 0.355 : 0.417) + sway * 0.052
      const lift = rest + ((child ? 2.325 : 2.17) + 0.245 * Math.sin(9.2 * seconds) - rest) * raised
      arm.rotation.set(
        pose === 'cast' ? (s === 1 ? -1.74 : -0.77) : run ? s * swing * 0.924 : -0.137 + 0.563 * raised,
        0,
        s * lift,
      )
      const skirt = look.outfit === 6
      leg.rotation.x = run ? -s * swing * (skirt ? 0.47 : 0.767) : air ? s * (skirt ? 0.396 : 0.525) : 0
      leg.rotation.y = s * 0.123
      // Roll over the broad heel or toe as the foot lands. These offsets
      // mirror the two lowest sole rings in makeLeg.
      const c = Math.cos(leg.rotation.x),
        z = Math.sin(leg.rotation.x)
      const heel = hip * c + bodyWidth * (0.057 * z + 0.183 * Math.abs(z))
      const toe = (hip - 0.016) * c + bodyWidth * (0.057 * z + 0.217 * Math.abs(z))
      leg.position.y = hop + Math.max(heel, toe, hip + (run ? Math.max(0, -s * swing) * 0.066 : 0))
    }
  }

  function dispose() {
    root.removeFromParent()
    root.traverse((child) => {
      if (child instanceof Mesh) child.geometry.dispose()
    })
    matte.dispose()
    gloss.dispose()
  }

  animate(0, 'idle')
  previousTime = -Infinity
  return { root, animate, dispose }
}
