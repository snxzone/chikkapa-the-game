# Chikkapa art record

The children, family helpers, creatures, props and worlds are procedural Three.js models. The two children were developed from character sheets supplied by the owner. Keep the sheets and any family photos outside Git. The characters are stylised and can wear any earned item. The visuals in the README are captures from the offline game.

## Blessing portraits

The built-in OpenAI image generation tool produced the original two-panel illustration below during development. The game uses this single fixed image for the blessing choice, ability icons and a short introduction when a blessing starts. The wings, shield, ring, petals, lightning and enemy response are real-time geometry and effects. There is no runtime image service.

[Production asset](../src/journey/blessings.avif) · 1032 × 688 · AVIF · 85,963 bytes. Converted offline with Sharp at quality 48. This encoder is only needed to produce new artwork.

```text
SHA-256 c6f594685801f15ce4291c0b64071375496c9eb85160c3cea635f36d85cef448
```

Before a storefront release, confirm the rights and intended use of every source and derived asset. Inventory the pre-generated artwork and any AI-assisted story, copy or other player-facing content for the [Steamworks Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey). Recheck the final build against the survey before submitting.

## Final image prompt

```text
Create a single landscape 3:2 game art asset, an edge-to-edge diptych of two adjacent equally wide vertical portraits, filling the entire canvas. It will be used for divine blessings in a premium Indian family-friendly anime fantasy role-playing game. Split cleanly at the exact vertical center (50 percent), without a dividing line. The two panels are independent poster illustrations. NO text, signature, border, typography, or interface. Majestic portrait compositions from a slightly low angle, waist up, complete heads visible with space above, faces centered horizontally in each respective half, faces in upper third. Both immense, powerful, calm, beautiful and protective. Attractive polished 2D anime key art, expressive defined silhouettes, exquisite fine ink contours, cel-shaded planes, painterly gouache skies with luminous atmospheric perspective and dramatic sun rim, readable even at small scale. Strong classic Indian iconography treated with reverence. Both are ADULT deities in traditional draped garments.

Left 50% is Hanuman, unmistakable noble vanara monkey face with warm tan and ivory fur, red tilak, brilliant ornate tall golden crown, gold earrings, strong muscular arms, brilliant saffron and vermilion flying shawl, wearing gold armor jewelry, enormous traditional golden round gada resting over shoulder, dignified and kind eyes looking down toward us. A circular golden sun halo with radiating beams, swirling golden wind, streaks of glowing marigold petals, pale clouds over mountains. Palette sun gold, deep vermilion, apricot and warm ivory.

Right 50% is Shiva, powerful youthful adult with serene blue skin, chiseled Indian facial features, resolute compassionate expression, long midnight hair swept into high matted topknot with luminous white crescent, white horizontal tripundra on brow and vertical third eye, rudraksha bead garlands, elegant coiled cobra at neck, draped tiger-patterned cloth, tall prominent three-prong golden trishul beside shoulder. Circular full moon halo with a concentric radiant motif, snow and wind swirling in the air, dark indigo and turquoise firmament and high snowy Himalayan ridges. Dynamic and luminous. Keep both highly recognizable and iconic with clear atmospheric negative space behind them.
```

## Himalayan sky for Marigold Vale

The built-in OpenAI image generation tool made an original wide panorama from the prompt below. Sharp encoded the [production WebP](../src/vale/himalaya.webp) at quality 94. The image measures 2172 × 724 and occupies 258,920 bytes. It supplies distant snow peaks, sky and clouds on the sky dome and colour for the river reflections. All nearby landmarks, terrain, creatures and vegetation are real-time Three.js geometry. The map is generated locally from terrain data.

```text
SHA-256 a4d31ceb0e7ee4d5b678a6cd9a8caa217141040989b1b5ee9b7ab25bb80bccda
```

### Final sky prompt

A production background panorama asset for a gorgeous hand painted anime adventure game. An extremely wide 3:1 horizontal landscape, filling the frame edge to edge, of a brilliant Indian Himalayan sky in the late sunny morning and ONLY very distant blue mountains below it. It is a backdrop painted on a long rectangular canvas for a 3D fantasy RPG. A breathtaking sense of height, scale and light, exquisite painterly gouache brushwork with crisp sunlit shapes and a tranquil dreamy quality. Rich clear cerulean blue overhead graduating to luminous pale turquoise and warm ivory at the horizon. Immense sculpted banks of sunlit fluffy white cumulus with warm creamy rims and periwinkle cool shadows, some fine sweeping streaks of cirrus high in the blue. Clouds are majestic and irregular in scale. Light comes from the upper left outside the picture. Put two especially beautiful banks of cumulus in left and right thirds with blue gaps in the center. Sky occupies the top 75 percent of the composition. DISTANT snow capped jagged Himalayan peaks emerge from pale blue atmospheric mist only in the bottom quarter, highest on either side of the frame, dipping very low right in the center to leave space for the 3D world. Distant peaks have warm light on their left faces and soft cornflower blue shadows. The bottom edge dissolves into luminous hazy pale robin egg blue mist. All mountains are very distant. No near objects, no land beneath the mountains, no trees, no grass, no sun disk, no valley floor, no buildings, no structures, no birds, no characters or aircraft. No interface, no frame, no text, no logos. Wide 3:1 panorama.
