import { heroes } from '../src/avatar/wardrobe.ts'
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { Box3, Group, Mesh } from 'three'
import { createAvatar, defaultLook, helperLooks, wardrobe, type Look, type Pose } from '../src/avatar.ts'

const slots = Object.keys(wardrobe) as (keyof Look)[]
const poses: Pose[] = ['idle', 'run', 'jump', 'wave', 'win', 'fly', 'cast']

test('every wardrobe choice changes the generated doll and every preset uses valid slots', () => {
  for (const slot of slots) {
    const appearances = new Set<string>()
    for (const [i, item] of wardrobe[slot].entries()) {
      assert.ok(item.name.trim())
      assert.match(item.color, /^#[0-9a-f]{6}$/i)
      const avatar = createAvatar({ ...defaultLook, [slot]: i })
      // Compare each option to its siblings without fixing a particular art style.
      const signature = createHash('sha256')
      avatar.root.traverse((part) => {
        if (!(part instanceof Mesh)) return
        signature.update(part.geometry.getAttribute('position').array)
        signature.update(part.geometry.getAttribute('color').array)
      })
      const hash = signature.digest('hex')
      assert.ok(!appearances.has(hash), slot + ' duplicate appearance for ' + item.name)
      appearances.add(hash)
      avatar.dispose()
    }
    for (const look of [defaultLook, ...heroes.map((h) => h.look), ...Object.values(helperLooks)]) {
      assert.ok(wardrobe[slot][look[slot]], 'Invalid preset ' + slot)
    }
  }
})

test('all hat and hair pairings produce finite indexed meshes in every pose', () => {
  const bounds = new Box3()
  for (const hat of wardrobe.hat.keys()) {
    for (const hair of wardrobe.hair.keys()) {
      const avatar = createAvatar({ ...defaultLook, hat, hair })
      let meshes = 0
      avatar.root.traverse((part) => {
        if (!(part instanceof Mesh)) return
        meshes++
        const geometry = part.geometry
        const count = geometry.getAttribute('position').count
        for (const key of ['position', 'color', 'normal']) {
          const attribute = geometry.getAttribute(key)
          assert.equal(attribute.count, count)
          assert.ok(attribute.array.every(Number.isFinite))
        }
        assert.ok(geometry.index && geometry.index.count > 0)
        assert.equal(geometry.index.count % 3, 0)
        assert.ok(geometry.index.array.every((index: number) => index < count))
      })
      assert.ok(meshes > 0 && meshes <= 8, 'Keep each avatar within eight draw calls')
      for (const pose of poses) {
        avatar.animate(0.13, pose)
        bounds.setFromObject(avatar.root, true)
        assert.ok([...bounds.min, ...bounds.max].every(Number.isFinite))
        assert.ok(bounds.min.y >= -0.001)
        if (pose === 'idle') assert.ok(Math.abs(bounds.min.y) < 0.001)
      }
      avatar.dispose()
    }
  }
})

test('feet stay above the floor while running, and replacing a doll releases its resources', () => {
  const scene = new Group()
  const avatar = createAvatar(defaultLook)
  scene.add(avatar.root)
  const bounds = new Box3()
  for (let frame = 0; frame < 120; frame++) {
    avatar.animate(frame / 120, 'run')
    assert.ok(bounds.setFromObject(avatar.root, true).min.y >= -0.001)
  }
  const resources = new Set()
  avatar.root.traverse((part) => {
    if (!(part instanceof Mesh)) return
    for (const resource of [part.geometry, part.material]) {
      resources.add(resource)
      resource.addEventListener('dispose', () => resources.delete(resource))
    }
  })
  avatar.dispose()
  assert.equal(resources.size, 0)
  assert.equal(scene.children.length, 0)
})

test('both starting characters stand on the ground, run, and wear every item', () => {
  const bounds = new Box3()
  for (const { name, look } of heroes) {
    for (const key of slots)
      for (const value of wardrobe[key].keys()) {
        const doll = createAvatar({ ...look, [key]: value })
        for (const pose of poses) {
          doll.animate(0.1, pose)
          bounds.setFromObject(doll.root, true)
          assert(
            bounds.min.y >= -0.002,
            name + ' ' + key + ' ' + value + ' ' + pose + ' below floor ' + bounds.min.y,
          )
          assert(bounds.max.y < 3.45)
        }
        doll.dispose()
      }
  }
})
