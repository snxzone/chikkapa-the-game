// Slot indices are persisted. Add new items at the end of each list.
export type Look = Record<'skin' | 'hair' | 'hat' | 'outfit' | 'gloves' | 'shoes', number>
export type Item = { name: string; color: string }

const item = (name: string, color: string): Item => ({ name, color })
export const wardrobe: Record<keyof Look, Item[]> = {
  skin: [
    item('Honey', '#db8a58'),
    item('Peach', '#efaa7b'),
    item('Maple', '#b0633a'),
    item('Amber', '#ea9e69'),
    item('Cocoa', '#874327'),
    item('Almond', '#f9b079'),
  ],
  hair: [
    item('Pigtails', '#40202a'),
    item('Curls', '#27192a'),
    item('Pixie', '#833f2b'),
    item('Braids', '#522c1b'),
    item('Moustache', '#281c22'),
    item('Bun', '#251320'),
    item('Silver bun', '#b9acbc'),
    item('Ponytails', '#392421'),
    item('Swept', '#231d26'),
  ],
  hat: [
    item('Tiger', '#ff9218'),
    item('No hat', '#ece7fa'),
    item('Crown', '#ffbe12'),
    item('Frog', '#82d933'),
    item('Bunny', '#fe96bd'),
    item('Skater', '#d63257'),
    item('Wizard', '#7643d6'),
    item('Flowers', '#fc624e'),
    item('Sky bow', '#ed2884'),
    item('Sun plume', '#f66d1f'),
    item('Lotus crest', '#f161af'),
    item('Moon wings', '#49c9f6'),
    item('Peacock crown', '#11bfba'),
  ],
  outfit: [
    item('Sky scout', '#02babd'),
    item('Rose dress', '#fb4279'),
    item('Moon suit', '#7251db'),
    item('Kurta', '#ff9722'),
    item('Overalls', '#2180df'),
    item('Superhero', '#e33447'),
    item('Pink polo', '#f32985'),
    item('Team blue', '#2885ff'),
  ],
  gloves: [
    item('Sunshine', '#ffbd16'),
    item('No gloves', '#f4dece'),
    item('Berry', '#fa3973'),
    item('Mint', '#00cda8'),
    item('Cloud', '#fff7ec'),
    item('Grape', '#7647c9'),
  ],
  shoes: [
    item('Tangerine', '#ff6e15'),
    item('Daisy', '#ea2f70'),
    item('Plum', '#7236b6'),
    item('Aqua', '#00bcb9'),
    item('Rainbow', '#fff5e4'),
    item('Rocket', '#e72d3b'),
    item('Snow', '#f3effa'),
    item('Sprint', '#205ddd'),
  ],
}

export const defaultLook: Look = { skin: 0, hair: 0, hat: 0, outfit: 0, gloves: 0, shoes: 0 }
export const helperLooks: Record<'papa' | 'mama' | 'nani', Look> = {
  papa: { skin: 2, hair: 4, hat: 1, outfit: 3, gloves: 1, shoes: 3 },
  mama: { skin: 0, hair: 5, hat: 7, outfit: 1, gloves: 1, shoes: 1 },
  nani: { skin: 3, hair: 6, hat: 1, outfit: 2, gloves: 1, shoes: 2 },
}

export function swatch(look: Look, key: keyof Look) {
  return (wardrobe[key][look[key]] ?? wardrobe[key][0]!).color
}

export function tall(look: Look) {
  return 'hero' in look || look.hair >= 7 || look.outfit >= 6
}

// Saved separately so siblings can alternate without losing an outfit.
export const heroes = [
  { name: 'Tara', look: { hero: 0, skin: 1, hair: 7, hat: 1, outfit: 6, gloves: 1, shoes: 6 } },
  { name: 'Tej', look: { hero: 1, skin: 1, hair: 8, hat: 1, outfit: 7, gloves: 1, shoes: 7 } },
] satisfies { name: string; look: Look & { hero: number } }[]
