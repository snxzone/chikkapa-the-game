# Chikkapa · Kite Carnival

A free, private 3D adventure for a child and their family. Choose Tara or Veer, make an outfit and help Chikkapa the kite find three missing bows. Finish the adventure to earn a wearable Sky bow.

![Tara, Veer and Chikkapa in the playable title scene](docs/title.png)

## Play on a laptop

**Solo** · Download [the offline game](https://github.com/snxzone/chikkapa-the-game/releases/download/v0.1.0/Chikkapa-Kite-Carnival.html) from the private release. Open the saved HTML in a desktop browser with WebGL 2. Chrome is the tested browser. You can also open `dist/index.html` after building. There is no game installer or account.

**Local cousins’ room** · After the setup below, open [the room server](http://127.0.0.1:8787) in two separate windows on this Mac. In each one pick Play, choose a hero, then select With cousins. Create a room in the first window and enter its code in the second. Start in the host window. Everyone chooses a helper and presses Ready before each chapter. Local play supports two to four connections. The server listens only on this machine. Playing from different homes is deferred.

### How to play

1. Select **Wardrobe**. Pick either child, change skin, hair, hats, clothes, gloves and shoes, then drag the model to turn it. **Original** restores that child's reference outfit. **Save** keeps both looks and selects the child you were editing. The × button discards the current edits.
2. Select **Play**, a character, then **Just me**. Choose a family helper and press **Let’s go!**
3. Click stars to run and jump. Click the numbered flowers in the displayed order. Point up or down to fly through rings. Misses are safe. The course keeps offering more rings.
4. Press **F** or click the purple button to call your helper. Papa increases reach, Mama slows time, and Nani guides you when you let go. For a first playthrough, try Nani.
5. Collect all three bows. Go home and open Hats to put on the Sky bow.

| Control | Action |
| --- | --- |
| Mouse or touch | Target a star or flower, steer in the sky, dress and rotate the player |
| Arrows or WASD | Run, or steer vertically in flight |
| Space | Jump on the island |
| 1–4 | Select a flower |
| F | Summon your chosen helper |
| Escape | Close a dialog or open the race menu. Solo pauses. Multiplayer continues. |

The game stores both outfits, the last hero, mute and best score in this browser. The Sky bow is unlocked by a completed adventure. Switching browser profiles, moving the offline file or clearing site data may start a fresh save. These saves are independent of the GitHub code backup.

## Start from source

Use Node 24 and npm. From this directory run the following commands.

```sh
npm ci
npm run build
npm run dev:rooms
```

The local room server serves the **last build** at http://127.0.0.1:8787. Rebuild after editing. For rapid solo development use `npm run dev` at http://127.0.0.1:5187. Stop either foreground process with Ctrl+C. Neither command publishes the game.

### Verify a change

| Command | Coverage |
| --- | --- |
| `npm test` | Avatar geometry, outfits, poses, movement, jump, scoring, input and powers |
| `npm run build` | Client and Worker TypeScript, offline bundling, third-party notices, size limits |
| `npm run test:rooms` | Real local WebSockets, four seats, round logic, departure and input validation |
| `npm run test:browser` | Offline and two independent browser sessions from title through the finale. Writes screenshots to ignored test-results |
| `npm run check` | All of the above in order |

Run the build before individual room or browser tests. The browser test uses installed Chrome on macOS. If Chrome is unavailable, install the Playwright browser once with `npx playwright install chromium`. Fresh browser profiles keep your own saves untouched.

## How the pieces fit

- [Game design, roadmap and technology decisions](docs/DESIGN.md) covers the family playtest, movement, scoring and future ₹99 map idea.
- [Contributor instructions](AGENTS.md) covers safe editing, adding characters, maps, release checks and recovery.
- [Map data](src/maps/kite.ts) holds star positions, notes, hoop heights, instructions and scoring allowances.
- [Avatar catalog](src/avatar/wardrobe.ts) holds the two playable presets, three helper presets and the wardrobe. The rig, faces and clothes are generated with Three.js.
- [Simulation](src/carnival.ts) resolves input and contact at 60 fixed steps per second. [World](src/world.ts) handles cameras and rendering. [Sound](src/audio.ts) synthesizes an original tune and effects.
- [Game flow](src/main.ts) connects [screens](src/screen.ts) and the [room client](src/party.ts). A [local Worker](worker/index.ts) coordinates temporary invite rooms.
- [Release notes and test scope](docs/RELEASE.md) records what was exercised on this version.

## Privacy and distribution

The source and releases live in the private repository [snxzone/chikkapa-the-game](https://github.com/snxzone/chikkapa-the-game). This version uses original code-built adaptations of two supplied character sheets. No original sheets, personal photos, school identifiers, accounts, chat, payments or game analytics are bundled. Only the local room mode opens a game socket. The offline file works by itself. Treat copies of that file as private family material.

Three.js is distributed under its MIT license. Fredoka and Nunito use the SIL Open Font License. The build embeds the upstream notices in the HTML file. These notices cover the libraries and fonts. No public license is granted for the family game.
