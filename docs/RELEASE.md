# Kite Carnival v0.1.0

**Private family playtest · 15 December 2026**

Download **Chikkapa-Kite-Carnival.html** from the release assets and open it in Chrome. Choose Wardrobe to personalize Tara and Veer. Play the adventure to unlock the Sky bow.

## Included

- Two animated heroes based on the supplied designs, separate saved outfits and an Original button.
- One free story map with Star scramble, Flower song and Sky parade.
- Three reusable family helpers, one flight power and a slow-time power.
- Original synthesized music, effects, mute, fullscreen, pointer and keyboard controls.
- Offline solo play in one HTML file. The private source includes a two-to-four-player room server for local testing. Hosting for players in different homes is deferred.

## Verification

| Check | Result |
| --- | --- |
| Client and Worker TypeScript | Passed |
| Avatar and simulation tests | 17 passed |
| Local WebSocket integration | 4 passed, including four seats and host transfer |
| Build | 711,097 bytes as HTML and 213,328 bytes gzipped, including licenses |
| Performance sample | 60 fps on both the title and Star scramble, sampled over 64 animation intervals each in headless local Chrome at 1280 × 720 |

The frame measurements describe this Mac during short samples. They do not establish a minimum frame rate, full network load time or end-to-end input latency on other systems.

The browser suite uses the downloadable file for solo play and separate browser contexts against a temporary local room server for the multiplayer adventure. It checks the two hero selections, changing every wardrobe category, restoring the original, retaining a save after reload, summoning, playing all three activities and unlocking the reward. It also renders a 390 × 844 viewport. Physical phones, controllers, another home's connection, hosted infrastructure and play with children have not been tested.

## Limitations

The character sheets were adapted to low-complexity 3D models. The game does not include the source images, optional props, a facial-expression editor or family likenesses. Some hairstyles are hidden by hoods. An adult may need to read the opening instructions. The game uses a single three-chapter map with fixed courses.

Outfits and best score live in the browser. Rooms are temporary and scores trust each family member's browser. An interrupted connection cannot resume mid-race. There are no purchases or public services.

## File integrity

SHA-256 for the offline HTML file

```
746dd40cb3fd7e50a24fedf06cffd7aeea5d1111500ebc183ff7892bf44113a4
```
