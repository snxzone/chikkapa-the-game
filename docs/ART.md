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
