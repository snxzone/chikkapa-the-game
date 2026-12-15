// A map pack contains the route, melody, flight course and story for one adventure.
export const stars = [
  [-2, 2, 0],
  [-6, 0, 0],
  [-4, -4, 1],
  [1, -6, 0],
  [5, -3, 0],
  [6, 1, 1],
  [3, 5, 0],
  [-3, 5, 0],
]
export const flowers = [
  [-5, -3],
  [4.5, -3.5],
  [-4, 3.8],
  [5, 3.5],
]
export const petals = ['#fc4983', '#00bfb2', '#ff9a16', '#965aff']
export const phrases = [
  [0, 2],
  [3, 1, 0],
  [2, 1, 3, 0],
]
export const song = phrases.flat()
export const heights = [0, 2, -1.6, 0.4, -2.4, 1.65, -0.4]
export const chapter = [
  {
    title: 'Star scramble',
    prize: 'Sunshine',
    goal: stars.length,
    par: 7,
    speech:
      'I’m Chikkapa! The wind blew away my three bows. Can you catch the stars to stitch my first one?',
    task: 'Collect the stars',
    controls: 'Click a star to run and leap. Or use arrows and Space to jump.',
  },
  {
    title: 'Flower song',
    prize: 'Melody',
    goal: song.length,
    par: 13,
    speech: 'My second bow is hiding in a song. The flowers remember how it goes!',
    task: 'Play the flower song',
    controls: 'Click the flowers in the order shown, or press 1 to 4.',
  },
  {
    title: 'Sky parade',
    prize: 'Breeze',
    goal: 7,
    par: 24,
    speech: 'My last bow blew above the clouds! Take Hanuman’s gift of flight and bring it home.',
    task: 'Fly through the hoops',
    controls: 'Point or use ↑ ↓ to steer. Aim for the middle of each hoop for extra points!',
  },
]

export const kiteCarnival = {
  id: 'kite-carnival',
  title: 'Kite Carnival',
  chapter,
  stars,
  flowers,
  petals,
  phrases,
  song,
  heights,
  rewardHat: 8,
}
