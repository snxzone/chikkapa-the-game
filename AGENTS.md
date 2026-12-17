# Working on Chikkapa

## Scope and privacy

- The owner wants a recoverable GitHub backup of completed work. Work in this checkout and preserve unrelated edits. The intended remote is **snxzone/chikkapa-the-game**, a personal **public** GitHub repository. Never move it into a work organization or change visibility.
- The current playtest is local. The owner deferred hosted multiplayer. Do not deploy a Worker, open a tunnel, send invitations, publish a site or enable payments without a later request. A GitHub release is how this project distributes tested builds.
- Keep original reference sheets, photos, secrets and personal details out of Git, public assets, fixtures and the bundle. Do not commit Downloads paths or use real children’s names in presets. Current character models are 3D interpretations of supplied art. The helpers are fictional.
- Solo should make no network requests. Multiplayer uses the origin's room socket only. Preserve anonymous seats, code-only joining, fixed message types, bounded payloads and no chat or tracking.

## Develop and verify

1. Check `git status --short --branch` and inspect the relevant sources and [game design](docs/DESIGN.md).
2. Use Node 24, npm and the committed lockfile. Install with `npm ci`. Use `npm run dev` for solo rendering. For rooms use `npm run build` followed by `npm run dev:rooms`. Both servers bind to loopback.
3. Format touched TS, JS and CSS with the local Prettier. Keep the simulation free of DOM or renderer dependencies. Keep the 1/60 s step, the input responsiveness and the ability to finish with Nani. A younger player must be able to recover from mistakes.
4. Run `npm run check` after gameplay changes. Review the actual browser screenshots in test-results, especially both children, hero selection, different hats and hair, the 390×844 layout, the three worlds, warnings, bells, blessings, bosses and endings, all three Carnival challenges and the rewards. A test uses clean local Chrome or Playwright Chromium. Document any unverified platforms. The standard gamepad check is simulated.
5. Keep the offline artifact self-contained, with licenses. Current hard limits are 1,600,000 bytes uncompressed and 800,000 bytes gzipped. The larger 0.3 budget includes the WebP panorama. Record actual size and a moving frame sample in docs/RELEASE.md. Investigate regressions before changing budgets. Avoid runtime downloads or dependencies that require a hosted model.
6. Update README.md, docs/DESIGN.md, docs/RELEASE.md and these instructions as appropriate.

## Add a character or wardrobe piece

- Append entries in src/avatar/wardrobe.ts. Never reorder saved options. The client stores two looks by stable preset order in chikkapa.v1. The wire format accepts integer indices 0–31 per slot. If changing either format, migrate saves and update the client, Worker and tests together.
- A hero has a name, a stable numeric hero index and six slot indices in `heroes`. The first two are Tara and Tej. Adventure, Carnival and Wardrobe read this list. The title stages the selected hero and the next one. For a third hero add a power in src/journey/realms.ts and its rules, icon, sound and HUD. Check layout, thumbnails, independent saving, reset and room rendering.
- Model new clothes in src/avatar/body.ts, hair and hats in src/avatar/head.ts, and articulation in src/avatar.ts. Keep the root at ground level facing +Z. The `tall` predicate selects the reference proportions. Check both body types, all poses, projection crops and the mesh budget in tests/avatar.test.ts. Reuse geometry within the rig and dispose old avatars.
- For a new helper, update helperLooks, the helper table and Round in src/carnival.ts, family and Quest in src/journey, and saved helper validation. Include a cue, a readable hint and a fallback for players who need assistance.

## Expand maps

### Marigold Vale

- Keep free exploration and the story on one terrain. Use src/vale/terrain.ts for paths, bells, solids, limits and river height. Keep the deck and the walking surface aligned. Each bell includes a preferred landing yaw and pitch in radians. Check the sightline after moving trees or buildings.
- Preserve the order of bells and hat 12. The optional `book.marigold.bells` bit mask shares the existing browser save. Keep story checkpoints and room packets independent of it. Recheck the tune, reward, UI counts, map pins and all origin-to-destination tests if adding a bell.
- Use `VALE_ONLY=1 npm run test:browser` after building for the focused run. Inspect the seven arrival images, mobile map, sunset, title, wardrobe and story opening. Keep shader failures visible to tests. Confirm file size, loading, resolution and moving frame times on the tested machine.

### The Sky Thread

- Start with docs/STORY.md and append a unique world in src/journey/realms.ts. Use a stable ID, seed, age, terrain, boss pattern, unused wardrobe hat index, story text, optional treasures and a path ending in a heart. The order sets encounter difficulty. Choose an icon for the atlas. The three initial landscapes can be reused. New terrain styles need a palette, a shared ground and edge function, scenery and a camera check.
- The path runs toward negative Z. Stay inside the generated deck and allow space for bells, a wind pad four metres south of a ring, and one to three enemies. Place at most 30 feathers per world. Saves use a bit per treasure, an index for the next stop and a completion flag by world ID. Append new entries or migrate previous saves. Never reuse a hat index or change an existing ID.
- Keep quest.ts independent of WebGL, DOM and wall time. Stage owns disposable scene assets and borrows the current hero from World. Keep movement, projected targets, warnings and the renderer on the same terrain function. Adventure is solo. Keep network state in Carnival.
- Test pointer, keyboard, guidance and both heroes. Include completion with free attacks, recovery from a mistake and reload from a checkpoint. Use `JOURNEY_ONLY=1 npm run test:browser` after building for a focused pass. The game uses static portraits described in docs/ART.md. Keep artwork and related disclosures current.

### Kite Carnival

- For retuning, edit the data in src/maps/kite.ts. Keep all targets within 8.45 m and test that a direct click and keyboard control both work. Keep the note list playable without consecutive repeats, including across phrase boundaries.
- Carnival has one active map with three mechanics in a fixed order. To add another party route, make a second map module and register a stable ID. Move active-map selection into a session, pass that selection through the simulation, world and UI, and have the room host choose before starting. Keep map ID and chapter count identical on all connected clients.
- For a new mechanic, add its fixed-step state and completion test first. Then add renderer props, input, cues and HUD. Update the room phase bounds and the test suite if the chapter count or movement bounds change. Keep new paid-map proposals separate from the free playtest.

## Backup, release and recovery

- Preserve the owner's repository-local GitHub no-reply identity. Verify both author and committer emails with `git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT` before committing. After cloning on a different machine, configure the owner's GitHub no-reply address locally before making any commits.
- Before pushing, verify `git remote -v`, `gh api user --jq .login` and `gh repo view snxzone/chikkapa-the-game --json nameWithOwner,visibility`. Inspect the working diff, explicitly stage intended files, run `git diff --cached --check`, commit and push the working branch. Compare `git rev-parse HEAD` with `git ls-remote origin refs/heads/main` for main, or the matching remote branch. Never force push or include local test data.
- For a requested release, build and test that exact revision. Use a new annotated version tag, push the tag and attach dist/index.html under the download name Chikkapa-The-Sky-Thread.html to the release. Verify the asset size and SHA-256, remote revision, visibility and clean tree. Avoid replacing historical release files.
- Recovery on a new computer uses `gh repo clone snxzone/chikkapa-the-game`, `npm ci`, then `npm run check`. A release asset can be played without restoring the toolchain. Browser saves, local source references and uncommitted edits are not synced by Git.
