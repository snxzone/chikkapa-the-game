# Chikkapa · The Sky Thread

A small family action RPG for the browser. A kite tugs at the thread Nani tied to your cradle. Follow it through three Indian fantasy worlds as Tara or Tej, from age six to ten. Find the creature behind each shadow and bring a piece of the story back to the wardrobe.

![The live title screen with Tara, Tej and Chikkapa](docs/title.png)

**0.2.0 is a local playtest.** The new adventure is single-player. The original **Kite Carnival** is also available from the title screen, with solo play and local rooms for two to four players. The [older v0.1.0 download](https://github.com/snxzone/chikkapa-the-game/releases/tag/v0.1.0) contains the original carnival only.

## Play on a laptop

Use Node 24 and npm in this checkout. Build once, then open **dist/index.html** directly in a WebGL 2 desktop browser. Chrome on macOS is the tested browser. The game, art, fonts, sound and licenses travel together in that file.

```sh
npm ci
npm run build
```

1. Open **Wardrobe**. Each hero keeps a separate look. Pick skin, hair, hats, clothes, gloves and shoes. Drag to turn, use **Original** for the reference outfit, then **Save**. The × discards edits.
2. Pick **Start adventure → Marigold Vale → Tara → Begin story**. Choose **Hanuman** and **Nani**, then **Let’s go!** All three worlds are open. You can return to any of them.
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

Outfits, hero, sound, Carnival score, adventure world, blessing, helper, completed stops and feather finds are saved in this browser under `chikkapa.v1`. The two heroes share adventure progress. Completing a world unlocks its hat and resets that route for a replay. Earlier wardrobes stay usable. An unfinished fight restarts at the most recent checkpoint. Clearing browser data, moving the offline file or switching browser profiles or origins can start a fresh save. GitHub backs up the project source. Your browser saves stay on the computer.

## Develop and verify

For rapid solo editing use `npm run dev` at [the local preview](http://127.0.0.1:5187). The room server uses the last build. Stop either foreground process with Ctrl+C. Both bind to loopback.

| Command | Coverage |
| --- | --- |
| `npm test` | Hero geometry, poses, movement, damage, saves, spells, puzzles, guided and keyboard-only completion, Carnival scoring |
| `npm run build` | Client and Worker types, offline bundling, third-party notices, raw and gzip limits |
| `npm run test:rooms` | Local WebSockets, four seats, host transfer and input validation |
| `JOURNEY_ONLY=1 npm run test:browser` | Play all three worlds from the built file, including reloads, rewards and virtual gamepad input |
| `npm run test:browser` | Adventure, solo Carnival, two separate room players and 390 × 844 layout checks |
| `npm run check` | All suites and the build in sequence |

Run the build before individual room or browser tests. Tests use fresh profiles and save screenshots in ignored `test-results`. Install Playwright Chromium with `npx playwright install chromium` if local Chrome is unavailable.

## Make a new story

- Start with [the chapter template](docs/STORY.md). Copy the prompts, write a few lines together and decide what the child does to help.
- [Game design](docs/DESIGN.md) explains movement, pacing, combat, family assists, room boundaries and the Steam playtest plan.
- [World catalog](src/journey/realms.ts) defines stories, rewards, terrain and encounters. [Quest](src/journey/quest.ts) runs the fixed-step rules. [Stage](src/journey/stage.ts) draws the current scene.
- [Wardrobe](src/avatar/wardrobe.ts) defines the two presets, three helpers and six slots. [Carnival](src/carnival.ts) and its [map](src/maps/kite.ts) run the party mode.
- [Contributor instructions](AGENTS.md) cover extending, testing, backing up and recovering this repository. See [playtest notes](docs/RELEASE.md) and the [art record](docs/ART.md).

## Privacy and distribution

The repository is public at [snxzone/chikkapa-the-game](https://github.com/snxzone/chikkapa-the-game). The source contains stylised 3D adaptations of two supplied designs and a pre-generated illustration of the two blessings. Original character sheets, personal photos and private references stay outside the project. Helpers are fictional. The offline game works without accounts, chat, payments, external downloads or tracking. Local room play uses the origin’s room socket.

Three.js is distributed under its MIT license. Fredoka and Nunito use the SIL Open Font License. Their notices are embedded in the HTML. No public license is granted for the game itself.
