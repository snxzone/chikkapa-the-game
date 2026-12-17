# Chikkapa · The Sky Thread

Step out onto the hill above Marigold Vale. Follow a path down to the village, fly through a rainbow or listen for a bell under the banyan. Play as Tara or Tej. Both children have their own outfits, powers and a little kite called Chikkapa.

![Tara looking across Marigold Vale toward the Sun Palace](docs/vale.jpg)

**0.3.0 is a local playtest.** The free exploration mode and story are single-player. The story follows a thread Nani tied to your cradle through three Indian fantasy worlds, from age six to ten. The original **Kite Carnival** is also available from the title screen, with solo play and local rooms for two to four players. The [older v0.1.0 download](https://github.com/snxzone/chikkapa-the-game/releases/tag/v0.1.0) contains the original carnival only.

## Play on a laptop

Use Node 24 and npm in this checkout. Build once, then open **dist/index.html** directly in a WebGL 2 desktop browser. Chrome on macOS is the tested browser. The game, art, fonts, sound and licenses travel together in that file.

```sh
npm ci
npm run build
```

For a local server, run `npm run preview` after building and open [Chikkapa on this computer](http://127.0.0.1:4187/). Use the same address on later visits to keep the browser save.

### Explore the vale

Choose **Explore the vale** for a peaceful trip with no fights, timer or falling damage. Try **M → Rainbow Falls**. Steer partway through the flight to take over, or let the wings carry you all the way. Landing beside a bell plays music and records your visit. The seventh bell unlocks a **Peacock crown** in **Wardrobe → Hats**.

| To | Use |
| --- | --- |
| Run, look and jump | WASD or arrows, right-drag and Space. Click the ground to run there. On a touch screen, tap to move or drag to look. |
| Fly, gain height and land | G, then Space for a wing beat. G lands. The wings clear hills automatically. |
| Fly to a landmark | M opens the map. Choose a bell or use the gold compass to go to the suggested place. The pink star marks you. |
| Change the view | Scroll to zoom, C to face the palace from the starting hill, T for sunset, H to hide or show controls. |
| Call for help | F calls family. Nani can fly you to the next bell. R calls your selected blessing. |
| Take a break | Escape pauses or closes a panel. Choose Home to change clothes or start a story. |

On a standard controller, use the sticks to move and turn, X to fly, A to jump or flap, Y for the map and RB for the compass. D-pad cycles through map pins. A selects one.

[Read Nani’s opening together](docs/STORY.md#a-walk-in-marigold-vale) or simply pick a path.

![The valley at sunset with the map, compass and flight controls](docs/sunset.jpg)

### Story adventure

![The title screen with both playable heroes](docs/title.png)

1. Open **Wardrobe**. Each hero keeps a separate look. Pick skin, hair, hats, clothes, gloves and shoes. Drag to turn, use **Original** for the reference outfit, then **Save**. The × discards edits.
2. Pick **Story adventure → Marigold Vale → Tara → Begin story** (or **My adventure** to continue). Choose **Hanuman** and **Nani**, then **Let’s go!** All three worlds are open. You can return to any of them.
3. **Tap a shadow once** to run up and keep casting. Step out of red circles or jump just before a hit. After the shadows clear, click the gold arrow at the top to follow the thread to the next goal. Press **F** for Nani if you get stuck.
4. Light the diyas, ride the wind pads and play the glowing bells in order. A wrong note keeps your progress. After the final shadow, reach for the heart. Choose **Try it on** to wear your prize.
5. Find the peacock feathers off the path. Each adds three permanent health points. Each different world you finish adds one level. If your red bar empties, Nani catches you and you continue from the last stop.

![Tara using Hanuman’s Wind flight in Marigold Vale](docs/flight.jpg)

### Adventure controls

| Action | Mouse or keyboard | Standard controller, experimental |
| --- | --- | --- |
| Run | Click the ground, WASD or arrows | Left stick |
| Look around | Right-drag, wheel to zoom, C to reset | Right stick, press to reset |
| Approach the goal | Click the gold arrow | RB |
| Spark | Tap a shadow or hold J. Hits refill mana. | Hold X |
| Jump | Space | A |
| Hero spell | E spends one blue segment. Tara heals, Tej stuns. | Y |
| Blessing | R spends all three segments. Hanuman grants flight and protection. Shiva restores health and stops the shadows. | B |
| Call family | F. Nani guides, Papa shields, Mama restores health and mana. | LB |
| Play bells | Tap the glowing number, press 1–3 or step up to the matching bell | Walk to the bell or use RB |
| Pause | Escape | Menu |

The round action icons also work by click or tap. With a standard gamepad use the D-pad to cycle menus, A to choose and B to go back. The controller bindings were exercised using simulated input. Keep a keyboard and mouse handy for the Carnival.

### Kite Carnival

Choose **Kite Carnival → a hero → Just me**. Collect stars, repeat a flower song and steer through hoops. Click to move, use 1–4 for flowers, or point up and down in flight. Press **F** for a helper. Papa increases reach, Mama slows time and Nani guides you when you release the controls. Finish to unlock the Sky bow.

For a local multiplayer test run `npm run dev:rooms` after building. Open [the room server](http://127.0.0.1:8787) in two windows on the same machine. Choose **Kite Carnival → a hero → With cousins**. Create a room in one window and enter its code in the other. The host starts the race. Each player picks a helper and presses **Ready** before each chapter. The race continues if one player opens their menu. Hosting for different homes remains deferred.

### Saves

Outfits, hero, sound, Carnival score, adventure world, blessing, helper, completed stops, discovery bells and feather finds are saved in this browser under `chikkapa.v1`. The two heroes share adventure progress. Completing a world unlocks its hat and resets that route for a replay. The bell collection is separate from story checkpoints. Both modes share health bonuses from feathers. Exploration always starts on the hill. Earlier wardrobes stay usable. An unfinished fight restarts at the most recent checkpoint. Clearing browser data, moving the offline file or switching browser profiles or origins can start a fresh save. GitHub backs up the project source. Your browser saves stay on the computer.

## Develop and verify

For rapid solo editing use `npm run dev` at [the local preview](http://127.0.0.1:5187). The room server uses the last build. Stop either foreground process with Ctrl+C. Both bind to loopback.

| Command | Coverage |
| --- | --- |
| `npm test` | Hero geometry, poses, movement, damage, saves, spells, puzzles, guided and keyboard-only completion, Carnival scoring |
| `npm run build` | Client and Worker types, offline bundling, third-party notices, raw and gzip limits |
| `npm run test:rooms` | Local WebSockets, four seats, host transfer and input validation |
| `VALE_ONLY=1 npm run test:browser` | All seven flights, sunset, touch camera, narrow map, crown, reloading and a 240-frame performance sample |
| `JOURNEY_ONLY=1 npm run test:browser` | Play all three worlds from the built file, including reloads, rewards and virtual gamepad input |
| `npm run test:browser` | Adventure, solo Carnival, two separate room players and 390 × 844 layout checks |
| `npm run check` | Unit tests, build, rooms and browser playthroughs in sequence |
| `node tests/laptop.mjs` | Optional 900-frame sample against the running preview on port 4187, with a 1512 × 982 viewport at device scale 2 |

Run the build before individual room or browser tests. Tests use fresh profiles and save screenshots in ignored `test-results`. Install Playwright Chromium with `npx playwright install chromium` if local Chrome is unavailable.

## Make a new story

- Start with [the chapter template](docs/STORY.md). Copy the prompts, write a few lines together and decide what the child does to help.
- [Game design](docs/DESIGN.md) explains movement, pacing, combat, family assists, room boundaries and the Steam playtest plan.
- [World catalog](src/journey/realms.ts) defines stories, rewards, terrain and encounters. [Quest](src/journey/quest.ts) runs the fixed-step rules. [Stage](src/journey/stage.ts) draws the current scene.
- [Marigold Vale](src/vale/world.ts) connects the sky, meadow, grove, landmarks, water and wildlife. [Terrain](src/vale/terrain.ts) holds the shared paths, heights, collision volumes and discovery sites.
- [Wardrobe](src/avatar/wardrobe.ts) defines the two presets, three helpers and six slots. [Carnival](src/carnival.ts) and its [map](src/maps/kite.ts) run the party mode.
- [Contributor instructions](AGENTS.md) cover extending, testing, backing up and recovering this repository. See [playtest notes](docs/RELEASE.md) and the [art record](docs/ART.md).

## Privacy and distribution

The repository is public at [snxzone/chikkapa-the-game](https://github.com/snxzone/chikkapa-the-game). The source contains stylised 3D adaptations of two supplied designs and pre-generated artwork for the sky and the two blessings. Original character sheets, personal photos and private references stay outside the project. Helpers are fictional. The offline game works without accounts, chat, payments, external downloads or tracking. Local room play uses the origin’s room socket.

Three.js is distributed under its MIT license. Fredoka and Nunito use the SIL Open Font License. Their notices are embedded in the HTML. No public license is granted for the game itself.
