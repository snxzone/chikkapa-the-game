# The Sky Thread 0.2.0

**Local family playtest · 17 December 2026**

Build with Node 24 using `npm ci` and `npm run build`, then open `dist/index.html`. The version identifies a tested source revision and local artifact. The historical v0.1.0 release remains available separately. No Steam package or hosted server was published.

## Included

- A three-world solo RPG with two heroes, individual spells, Hanuman and Shiva blessings, three helpers, health and mana, four checkpoints per world, wind rings, bell phrases and three bosses.
- Nine optional feathers that grant lasting health, level progress from distinct world victories, three new hats and the original shared wardrobe. A world can be revisited without losing its reward.
- A follow camera with zoom, directional auto-travel, click targeting, keyboard movement and experimental standard gamepad bindings.
- The original Kite Carnival for solo and local rooms, including the three challenges and Sky bow. The adventure is independent of the room server.

## Verification

The final `npm run check` passed using Node 24 and clean headless Chrome profiles on macOS.

| Check | Result |
| --- | --- |
| Avatar, simulation and save tests | 25 passed, including guidance, keyboard completion, damage, dodging, recovery and progression |
| Client and Worker TypeScript | Passed |
| Room integration | 4 passed, including four seats, host transfer and message validation |
| Offline build | 906,264 bytes as one HTML file and 328,551 bytes gzipped, including notices |
| Adventure browser run | All three endings, both children, helper selection, both blessings, checkpoint reload, earned wardrobe, visible warning and damage |
| Carnival browser run | All three challenges solo and in two local browser contexts, plus wardrobe persistence and reward |
| Layout | Desktop at 1280 × 720 and selected views at 390 × 844 |
| Input | Pointer and keyboard, plus synthetic standard gamepad menu navigation, casting and pause |
| Frame samples | 60 fps average for the title, adventure and Star scramble over 64 animation intervals per sample |

The frame samples describe short local runs. First contentful paint ranged from 224 to 1,304 ms across the measured loads in the final run. This can include the loading message. The measurements do not establish time to first interaction, sustained performance on other machines or online latency.

## Remaining validation

The worlds are short, directed routes. Family playtesting, a physical controller, physical mobile devices, desktop packaging, Windows and Steam Deck testing, private cross-household play and Steam submission remain future work. See [the design plan](DESIGN.md) and [asset record](ART.md). No telemetry was added.

SHA-256 of the local offline HTML

```
5407de2db9bca4163eec28a39b69a3b7686e9cc38ad01682a9ec17f7a36cf29a
```

---

# Kite Carnival v0.1.0

**Local family playtest · 15 December 2026**

Download **Chikkapa-Kite-Carnival.html** from the release assets and open it in Chrome. Choose Wardrobe to personalize both heroes. Play the adventure to unlock the Sky bow.

## Included

- Two animated heroes based on the supplied designs, separate saved outfits and an Original button.
- One free story map with Star scramble, Flower song and Sky parade.
- Three reusable family helpers, one flight power and a slow-time power.
- Original synthesized music, effects, mute, fullscreen, pointer and keyboard controls.
- Offline solo play in one HTML file. The source includes a two-to-four-player room server for local testing. Hosting for players in different homes is deferred.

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
