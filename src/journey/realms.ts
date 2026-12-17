import { surface } from '../vale/terrain.ts'
// The path goes north (-Z). All coordinates are in game metres.
export type Place = { x: number; z: number }
export type Ritual = 'lamp' | 'wind' | 'song' | 'heart'
export type Stop = Place & {
  ritual: Ritual
  wisps: number
  line: string
  notes?: number[]
}
export type Realm = {
  id: string
  title: string
  age: number
  landscape: 'grove' | 'lake' | 'summit'
  opening: string
  ending: string
  shadow: string
  attack: 'pounce' | 'tide' | 'eclipse'
  hat: number
  path: Stop[]
  treasures: Place[]
  bend: number
  seed: number
}
export const realms: Realm[] = [
  {
    id: 'marigold',
    title: 'Marigold Vale',
    age: 6,
    landscape: 'grove',
    opening:
      'When you were born, I tied a golden thread to your cradle. This morning it tugged back. Look! A little kite is caught in the mango tree.',
    ending:
      '“Chikkapa!” You remember the name you gave the kite. He tugs at your sleeve. “Did you hear that? Someone up in the clouds is crying.”',
    shadow: 'The Dust Cub',
    attack: 'pounce',
    hat: 9,
    seed: 17,
    bend: 2.6,
    path: [
      { x: 1, z: -12, ritual: 'lamp', wisps: 1, line: 'A spark! That’s how we find our way home.' },
      { x: -11, z: -41, ritual: 'lamp', wisps: 2, line: 'Lights along the path. Just like Diwali!' },
      { x: 8, z: -98, ritual: 'wind', wisps: 2, line: 'You flew! The cub has my string. Can we help?' },
      { x: 0, z: -138, ritual: 'heart', wisps: 1, line: 'A kitten was hiding under all that dust!' },
    ],
    treasures: [
      { x: -6, z: -7 },
      { x: 19, z: -30 },
      { x: -21, z: -96 },
    ],
  },
  {
    id: 'lotus',
    title: 'Lotus Crossing',
    age: 8,
    landscape: 'lake',
    opening:
      'Two monsoons later, Chikkapa comes back dripping wet. A cloud has swallowed the ferry bell. How will the boat find our village?',
    ending:
      'The ferry carries the little cloud home. A silver hair shines on Nani’s head. “Will you keep growing too?” you ask. She squeezes your hand.',
    shadow: 'The Rain Keeper',
    attack: 'tide',
    hat: 10,
    seed: 71,
    bend: -3.5,
    path: [
      { x: -2, z: -15, ritual: 'wind', wisps: 1, line: 'The ferry is just beyond the lilies.' },
      {
        x: 4,
        z: -37,
        ritual: 'song',
        wisps: 2,
        notes: [1, 3, 2],
        line: 'I can hear the bell under the waves!',
      },
      { x: -4, z: -60, ritual: 'wind', wisps: 3, line: 'That cloud is shaking. Is it scared?' },
      { x: 0, z: -85, ritual: 'heart', wisps: 2, line: 'The little cloud lets go of the bell.' },
    ],
    treasures: [
      { x: 6, z: -13 },
      { x: -6, z: -38 },
      { x: 6, z: -58 },
    ],
  },
  {
    id: 'moon',
    title: 'Moonpeak',
    age: 10,
    landscape: 'summit',
    opening:
      'Today your kite string is too short to measure how tall you are. A shadow is pulling at the other end. It sounds just like you, long ago.',
    ending:
      '“If I grow up, will Nani still fly kites with me?” asks the little shadow. You give it the spool. Down below, Nani has already climbed onto the roof.',
    shadow: 'The Long Night',
    attack: 'eclipse',
    hat: 11,
    seed: 253,
    bend: 3.2,
    path: [
      {
        x: 3,
        z: -14,
        ritual: 'song',
        wisps: 2,
        notes: [2, 1, 3],
        line: 'That’s the tune Nani sang to your cradle.',
      },
      { x: -3, z: -36, ritual: 'wind', wisps: 3, line: 'The thread is caught on a silver bell!' },
      {
        x: 4,
        z: -60,
        ritual: 'song',
        wisps: 2,
        notes: [3, 1, 2, 3],
        line: 'Look. The shadow has your eyes.',
      },
      { x: 0, z: -85, ritual: 'heart', wisps: 3, line: 'It was never a monster. It was you.' },
    ],
    treasures: [
      { x: -6, z: -11 },
      { x: 7, z: -37 },
      { x: -7, z: -61 },
    ],
  },
]
export const blessings = [
  { name: 'Hanuman', power: 'Wind flight', gift: 'Fly, shield up and scatter sparks.' },
  { name: 'Shiva', power: 'Moonlight', gift: 'Stop the shadows and restore health.' },
]
export const powers = [
  { name: 'Lotus bloom', gift: 'A healing wave of petals' },
  { name: 'Thunderclap', gift: 'A lightning strike that stuns' },
]
export const family = {
  nani: { name: 'Nani', gift: 'Guide me and cast for me' },
  papa: { name: 'Papa', gift: 'Wrap me in a shield' },
  mama: { name: 'Mama', gift: 'Refill my health and mana' },
}
export const pathX = (realm: Realm, z: number) => realm.bend * Math.sin(-z * 0.105)
// Smooth, shallow inclines shared by the walking surface, props, camera and footsteps.
export function ground(realm: Realm, x: number, z: number) {
  if (realm.id === 'marigold') return surface(x, z)
  const h = realm.landscape
  return h === 'lake'
    ? 0
    : (h === 'summit' ? -z * 0.088 : -z * 0.018) + Math.sin(z * 0.196) * 0.47 + Math.sin(x * 0.33) * 0.18
}
export function halfWidth(realm: Realm, z: number) {
  if (realm.id === 'marigold') return 124
  if (realm.landscape === 'lake')
    return 11.8 - 8.25 * Math.pow(Math.abs(Math.cos(((z + 2) * Math.PI) / 23.5)), 8)
  if (realm.landscape === 'summit') return 11.7 - 3.1 * Math.cos(z * 0.27)
  return 13.1 + 1.3 * Math.sin(z * 0.31)
}
export const mid = (realm: Realm, z: number) =>
  realm.id === 'marigold' || realm.landscape === 'lake' ? 0 : pathX(realm, z) * 0.5
