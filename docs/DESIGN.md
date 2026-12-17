# Chikkapa · Game design

**The Sky Thread · 0.3.0 · local family playtest · 17 December 2026**

## The promise

A child can spend five minutes dressing up, ask for help from someone familiar, and come home wearing a piece of their own story. Choose **Explore the vale** to wander, **Story adventure** to help the creatures or **Kite Carnival** for short games with family. All use the same children, outfits and flying kite. Adults can read the short story beats aloud. During play a glowing trail, a directional arrow and visible targets show the next step.

## Seven bells of Marigold Vale

The 0.3 playtest concentrates on one continuous outdoor world. From the opening hill, the palace, bridge, lake and villages give a child something to point to before learning the controls. The [Wishcraft clip](https://x.com/threejs/status/2133443112668410036) inspired the low camera, layered landscape and emphasis on travelling to a visible landmark. Marigold Vale has original scenery, landmarks, heroes and music.

In the [read-aloud story](STORY.md), Nani left part of her song in the valley. Each bell remembers a note. The child can explore in any order. The early bells sound a short phrase and the last plays the whole tune. A crown with five peacock feathers stays in the wardrobe. There is no score, timer, combat or penalty for landing in water.

| Place | What to look for |
| --- | --- |
| Mango Bazaar | Hanging pennants, striped shop awnings and baskets of fruit |
| Saffron Mill | A pair of moving sails above the meadow |
| Rainbow Falls | A rainbow in front of a waterfall and lotus pool |
| Star Orchard | Pink blossom and lanterns below the branches |
| Sun Palace | A line of lamps leading up to the domed gate |
| Hanuman Hill | A great golden gada framed by a sun wheel |
| Banyan Shrine | A thread of light under the old tree |

**A first trip.** Ask where the child wants to go. The compass initially points to the palace. Choosing a map pin starts a guided flight that turns towards the landmark on approach. Steering hands control back immediately. Press G to land. A bell sounds within 2.62 m horizontally and below 1.8 m of altitude, with free flight off. The map shows a tick, and the compass suggests another bell. Visiting an old site is allowed. The seventh note unlocks the crown on either hero.

**World rules.** The playable area measures 248 × 250 m. The map draws its contours, shoreline, houses and roads from the terrain module. Its tree symbols are decorative. The simulation and renderer share ground height and the curved bridge profile. The shallows slow walking to 4.6 m/s. Building footprints and the largest trunks keep the child outside. Smaller plants, ornamental walls and rails are passable. Buildings are exterior landmarks. The far peaks beyond the hills form the sky.

**Flight.** G toggles free flight at 15 m/s. A selected trip reaches 21 m/s, brakes and lands automatically. Wings follow the surface with a nominal 12 m clearance, anticipate tall structures and allow a temporary lift with Space. This separate travel ability costs no mana. The story uses the shorter Hanuman blessing and wind pads for its challenges. Nani can bring a child who wandered far off course back to their current story checkpoint.

**Rendering.** A WebP panorama, daylight and sunset lighting, distance fog, batched architecture and moving wings, sails and foliage share one scene. A sampled height texture anchors an instanced field of grass and flowers near the camera. Soft shadows baked into ground colours keep far objects connected to the landscape. The shadow camera follows the player. Trees outside the view and shadow range are culled in batches. The lake samples sky colours and terrain depth for ripples and shore foam. No world streaming or remote texture requests are needed.

## The Sky Thread

Nani tied a golden thread to the child's cradle. When the thread tugs back, a little kite leads the child to three frightened creatures. The last one asks a question about growing up. The [story notebook](STORY.md) holds the arc and a template for the next chapter.

| World | Age | Route | Last shadow | Keepsake |
| --- | --- | --- | --- | --- |
| Marigold Vale | 6 | Light two diyas on a flower path. Learn to use the wind pad. | The Dust Cub makes an expanding pounce at your old position. | Sun plume |
| Lotus Crossing | 8 | Take a wind ring, ring the ferry bells, then take a second leap. | The Rain Keeper sends a wave from its own position. | Lotus crest |
| Moonpeak | 10 | Find the cradle song, glide uphill and play the longer phrase. | The Long Night surrounds a calm centre with a damaging ring. | Moon wings |

Each chapter is a compact route with four stops, optional side trips and a final encounter. All are open from the start so siblings can choose a favourite. The journey suggests the next unfinished world. The child grows slightly with story age. Playtime is intentionally short, with room to explore, dress up and try a different power. Exploration in Marigold Vale is available independently from the title. The other two worlds retain their compact routes.

### The first minute

1. Let the child pick their look, a world, a blessing and one helper. Offer Nani if they want a demonstration.
2. The first scene waits for input. Tap a shadow to run into range and keep firing. A new destination or steering takes control immediately. A free Spark always works in range, even with empty mana.
3. Read the red area. Move outside, jump near the end of the warning or use protection. A circle that reaches its edge can hurt the child once. Friendly hits create a burst of light and a chime.
4. After the last shadow, follow the gold lights to the ritual. Touch a diya or heart, ride a blue wind pad through its ring, or play the numbered bells. Help is available from the directional button for every step. Bells keep each successful note.
5. Listen for the chime. Each stop fully restores health and mana and saves the next stop. A completed journey unlocks its hat for either hero. **Try it on** opens a draft. Save keeps the change. Cancel leaves the previous outfit intact.

### Powers and forgiveness

| Input | Cost | Effect |
| --- | --- | --- |
| Spark · J | Free | Home in within 12 m every 0.43 seconds. Each hit deals 8 plus level and restores 6 mana. Clearing a shadow restores 5 health and 9 mana. |
| Tara · E | 30 mana | Lotus bloom restores 24 health and deals 17 to shadows within 11 m. |
| Tej · E | 30 mana | Thunderclap deals 26 within 11 m and stuns the encounter for 1.65 seconds. |
| Hanuman · R | 90 mana | Wind flight lifts the hero, shields them and casts automatically every 0.23 seconds within range. |
| Shiva · R | 90 mana | Moonlight restores health, shields the hero and holds shadows and attack timers still. |
| Family · F | Free | Nani walks, casts and solves when the child lets go. Papa shields. Mama restores both bars. Lasts up to nine seconds, with another call available after thirteen. |

Both blessings deal 36 within 16 m and last six seconds. The normal hero skill has a 2.4 second cooldown. The three blue segments hold 30 mana each and recharge at 4.5 per second. Health starts at 100. Completing a distinct world adds one level and ten health on the next outing. Each of the nine unique peacock feathers adds three permanent health and refills both bars. Defeating the same creature repeatedly cannot increase level. No random draws, consumable purchases or paid power.

Ordinary shadows deal 12 damage. Bosses deal 22. A hit starts 1.25 seconds of protection. Attacks have a 1.25 second warning and land only below 0.65 m. A child at zero health returns after 1.6 seconds with full bars and six seconds of protection. The checkpoint, puzzle progress, collected feathers and any damage dealt to the shadows survive this rescue. Leaving a chapter saves completed stops and feathers. On a later visit the current encounter starts fresh.

### Movement and rendering

- The simulation uses a 1/60 s fixed step. The client caps a long frame at 100 ms. A hidden solo tab pauses. Movement is camera-relative with normalized diagonal speed, a 6.8 m/s run, a 10 m/s flight and 31% velocity correction each tick. On the two compact routes the player stays 0.45 m inside the route edge. Marigold Vale uses its own wider bounds and collision checks.
- A regular jump starts at 8.5 m/s against 22 m/s² gravity with a 160 ms input buffer. Wind pads launch at 10.3 m/s and steer to the ring. Flight converges toward a 2.15 m hover. Terrain sampling, feet, props and warning rings share the same height function. The route boundary keeps children on the islands. Ornamental scenery is decorative.
- The camera eases higher during a fight. Right-drag or a right stick turns it, the wheel adjusts distance, and C or the right stick button restores it. Selecting the gold arrow returns to a forward view. Spark targets an explicitly selected shadow or the nearest one.
- Each world uses seeded batches, vertex tint, a sky shader, distance fog, one shadow map and a single buffer of drifting particles. World switches release the previous landscape. The game reuses the renderer and the selected hero. Cooldowns and the damage simulation are independent of display resolution.
- The game uses one WebP sky panorama and one AVIF illustration for the two blessing portraits. Wings, attacks and casting effects are 3D. A rangoli is drawn once on a local canvas for the spell circle. See the [art record](ART.md).

## The two heroes

Tara and Tej are fictional names for the two children on the supplied turnaround sheets. Each is an animated 3D model built in code. They share base movement and health. Each has a distinct spell in The Sky Thread. Choosing a character picks a separate saved wardrobe. The original outfits are always available through **Original**.

| Hero | Starting silhouette | Details to preserve |
| --- | --- | --- |
| Tara | Centre part, two high ponytails, pink collared polo, pleated grey skirt | Hair ties, sleeve stripes, bracelet, grey socks and white strapped trainers |
| Tej | Swept short hair, blue sports vest and charcoal shorts | White side stripe, double-striped socks, blue trainers and white laces |

The supplied illustrations set the silhouettes and clothing palette. The game simplifies materials, hair, anatomy and expressions to fit the offline file. Optional props on the model sheets are not part of the starting outfits. The wardrobe has six skin choices, nine hair choices, eight starting hats, eight outfits, six glove settings and eight shoe options. Four more hats come from completing the Carnival and the three adventure worlds. These are combinable settings. A hat may cover some hair. Each child retains their face and proportions across wardrobe changes. The helpers have a rounder collectible-toy silhouette. The collision rules stay the same.

## Kite Carnival

A gust snatches the three bows on Chikkapa’s tail before the annual carnival. A child can recover them in a short solo story or compete with local room players. Three challenges restore one bow each. The final chapter awards a wearable Sky bow.

The arena is a flat, circular floating island with a winding path, pinwheels, flowers, bunting and trees. The opening camera is close and face-on. The play camera looks down at the whole arena with no panning or right-stick camera control. Flight switches to a side view. The path is a visual landmark and the broad centre is safe to cross. Scenery beyond the playable rim has no collision. There are no falls, damage, lives, mandatory countdowns or game-over screens.

### Star scramble

The eight stars form a loose loop with two possible directions. Each has a ground marker. Walking within 1.06 m picks up an ordinary star. High stars require a foot height above 0.48 m, or Papa's magnet. Clicking a floating star supplies both the destination and an automatic jump within 1.9 m. Keyboard players use Space. If a player stops directly underneath, another click still works. A chime, confetti, a disappearing star and a counter confirm contact. Each player has their own stars.

### Flower song

A pink, turquoise, orange and purple flower each have a unique number and pitch. The sequence is 1–3, then 4–2–1, then 3–2–4–1. Listen replays the current phrase with lit pads. A wrong step gives one gentle cue per visit, keeps every earlier success, and leaves the next note highlighted. When targeting a specific flower, walking past another cannot trigger it. A 1.22 m arrival radius makes near misses count. Players can walk, click or press the corresponding number key.

### Sky parade

A gift of flight inspired by Hanuman lifts the child into a side-scrolling course. The hero flies at a fixed horizontal position. A golden hoop's centre must pass within 1.23 m vertically. A crossing within 0.42 m earns the full precision score. Further crossings still count. Altitudes repeat, so no miss makes the goal unreachable. A trail shows changes in altitude. A child can steer with a pointer, finger or the up and down keys.

### Carnival helpers

Pick one helper again before every chapter. Press F or the purple button to summon. The helper appears beside the hero for seven seconds, then rests for five. Reuse is unlimited. Helpers have no cost, random draw, rarity or ranking.

| Helper | Intervention | When to suggest it |
| --- | --- | --- |
| Papa | Expands star, flower and hoop reach to 2.75 m, 2.25 m and 2.4 m. | A player is nearly reaching targets. |
| Mama | Shiva-inspired stillness reduces scoring time and hoop travel to 48% of the normal rate. Controls keep responding at full speed. | A player wants more time to steer. |
| Nani | Guides the child toward remaining stars, the next note or the incoming hoop when the child releases the controls. | A player is frustrated or wants to watch a demonstration. |

Flight and stillness are the two motifs shared with the adventure. Papa, Mama and Nani are stylized fictional presets. For future personalization, agree on each person's preferred name, consent and visual traits first. A description is enough to start. Keep photo references outside the project and separate private likenesses from any distribution intended for the public.

### Carnival movement

- Simulation runs in 1/60 s steps. A 100 ms ceiling bounds recovery after a long stall. Visual animation follows the render clock. A hidden solo tab pauses play.
- One world unit is one game metre. Positive Y is up. Movement in X and Z is normalized to 6.35 m/s. Each step closes 32% of the gap to target velocity. Destination steering eases out over the last 0.625 m. Keyboard input takes control immediately.
- The centre of the player stays within an 8.45 m radius on a 10 m island. At the rim the simulation removes outward velocity while keeping tangential velocity, allowing the child to slide along the edge.
- A grounded jump begins at 8.4 m/s with gravity of 22 m/s². The ideal arc is about 1.6 m high and lasts about 0.76 s. Discrete integration lands a little earlier. A 160 ms buffer accepts a slightly early second jump. There is no mid-air jump stacking.
- Flight steers using a damped spring. Acceleration equals 75 times height error minus 15 times vertical velocity. Vertical speed is limited to 7 m/s and altitude stays within ±3.2 m. The first hoop is 10 m away and subsequent hoops are 8.5 m apart at 3.6 m/s, about 2.36 s between decisions.
- Bright colors, silhouettes and numbers give redundant cues. Reduced motion limits decorative motion and confetti. Fullscreen and mute are optional. Controller input for the Carnival, spoken narration and screen-reader navigation of the 3D arena are future work.

### Playing Carnival together

The intended long-term experience is two to four cousins racing from different homes. In this release the server runs only on the developer's machine. Family members see each other as smaller translucent avatars, with a live progress board. Input is simulated immediately. Each player owns their own collectibles and collision checks. Nobody blocks anyone else or takes the last star.

1. Pick an outfit before entering. Create a room or use a random ten-character invite. No searchable room list or open matchmaking.
2. The host starts once two players have joined. Each child reads the story and picks a helper. The chapter begins when everyone presses Ready.
3. Each player completes the course. The first finisher waits for the rest. The last finisher gets the same story and reward. The host advances the group. A departed host transfers control to the next player.
4. A round starts with 200 possible points. Deduct three per scoring second beyond the chapter allowance (7, 13 and 24 seconds), five per mistake, and two per off-centre hoop. Round to the nearest whole point with a floor of 100. Total scores range from 300 to 600. Highest total wins, including shared wins.
5. The final button returns the group to the room for another run. Leaving drops the seat. Joining in progress and reconnecting to an old seat are unsupported. Race menu does not pause other players.

The relay validates message shapes, routes movement at up to 10 Hz and coordinates readiness, scores and results. Scores are client-reported. This is appropriate for trusted family testing. Do not attach financial rewards, rankings with strangers or purchase decisions to these scores. A disconnected child needs a new race. An inactive connection expires after ten minutes, with an absolute 90-minute limit.

## What to observe at the first playtest

Have an adult read the opening once, then give the child the mouse. Watch the play session together. Keep observations anonymous and avoid recording.

| Question | Good sign | Change if it fails |
| --- | --- | --- |
| Can they dress themselves? | They change two items, spin and save without prompting. | Make the tabs or preview larger. |
| Is the first click obvious? | The child casts a spark or reaches the first Carnival star within 15 seconds. | Animate a short path toward the nearest one. |
| Can they recover from a miss? | They try again or call a helper within 20 seconds. | Show the helper portrait on the call button and demonstrate it. |
| Does the story land? | They can describe the creature they helped or the bow they found, then try on the reward. | Add locally recorded narration with permission. |
| Is the race kind? | The first finisher cheers on the last. Both ask for another turn. | Add an optional team goal and remove ranking for that mode. |

## Expansion plan

Keep the original island permanently free. First validate the wardrobe and the full adventure with the family. The next engineering milestone is a private cross-household test, only after the owner authorizes a hosting plan. Add room recovery, latency measurements on two real networks, a parent-controlled way to invite others and a cap on public abuse before wider distribution.

| Map concept | Story and signature play | New implementation work |
| --- | --- | --- |
| Monsoon Garden | Return a cloud to a thirsty garden. Bounce on giant leaves, route water through turning tiles, glide to the rainbow. | Platform contacts, simple tile connections, a raincoat and a map card. |
| Moonlit Mela | Relight the lantern parade. Match shadows, balance a tray, carry light over bridges together. | Low-light readability, shared objects, a two-player cooperative goal and solo assist. |
| Grandmother’s Courtyard | Restore a festival rangoli. Find petals, mirror a pattern, dance to a drum sequence. | Symmetry puzzle, rhythmic input tolerance, family-specific decoration presets. |

A possible later experiment is **₹99 per optional map**, purchased by an adult for the household. Test letting the host invite cousins into a paid map for that session without asking each family to buy it. Validate repeat interest and support costs first. An actual store would require separate work on guardian consent, privacy review, pricing, refunds, purchase restoration and verified entitlements. There is no billing, advertising, telemetry, public hosting or account code in this playtest.

## Path to an indie Steam playtest

1. Watch children play without prompting. Check whether they can read the red warning, call Nani, understand mana and equip the reward. Keep the controls and story grounded in those observations. Try short narrated introductions and clearer visual cues for children who are learning to read.
2. Prototype a Windows desktop package that starts offline. Put the save in a stable per-user location, test upgrades and recovery, and measure cold starts, memory, low-end integrated graphics and sustained frame times during repeated world changes.
3. Verify physical controllers and keyboard-only navigation in every menu, the wardrobe and both game modes. Exercise reconnect, glyphs, focus, pause, remapping, audio settings, accessibility and text scaling. The current virtual pad test covers part of the adventure.
4. Confirm rights for derived designs, generated content, music and fonts. Document the [pre-generated content](ART.md) in the [Steamworks Content Survey](https://partner.steamgames.com/doc/gettingstarted/contentsurvey). Keep deity art and storytelling open to family and cultural review.
5. Prepare real gameplay screenshots, a trailer and supported platform details. Compare every claim against the packaged build using the [Steamworks review process](https://partner.steamgames.com/doc/store/review_process). A store submission, remote multiplayer and paid content each need a separate decision.

## Engineering references

The [Afterlight development account](https://developers.openai.com/blog/building-afterlight-with-astra) informed the split between static scenery and live effects, visual checks in Playwright and local sound synthesis. The island uses batched geometry, baked vertex tint and dynamic shadows. It has no path tracer or external texture downloads.

[Galiano’s tool list](https://x.com/Gal1an0/status/2132191656073974269) was read via a [public mirror](https://api.fxtwitter.com/Gal1an0/status/2132191656073974269). For these compact worlds, direct Three.js and a fixed-step controller keep dependencies small. If later maps need authored meshes, benchmark Blender exports with [glTF Transform](https://github.com/donmccurdy/glTF-Transform) and [meshoptimizer](https://github.com/zeux/meshoptimizer) offline. The current world meshes are generated in code, so no mesh decoder is bundled. Consider Rapier for stacked or jointed rigid bodies and a BVH for complex mesh hits only after profiling. The post's revenue and frame-rate statements are not forecasts.

The room design uses [Cloudflare's WebSocket hibernation pattern](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) for ephemeral seats. Developer testing uses [local Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/workers/).
