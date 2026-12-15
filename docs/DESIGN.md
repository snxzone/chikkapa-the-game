# Chikkapa · Game design

**Private family playtest · v0.1.0 · 15 December 2026**

## The promise

A child can spend five minutes choosing an outfit, rescue a flying friend with a cousin, and come home wearing a piece of the story. A six-year-old who can point and click can finish the same adventure as an adult who wants a perfect score.

Chikkapa is a small, talkative kite that brings news between islands. Its tail carries three bows. A gust snatches them before the annual carnival, and Chikkapa needs help getting home. The child becomes the main character. The family can visit briefly through magic. The flying kite, the child's outfit and the same familiar helpers should follow them between future maps.

## The first five minutes

| Beat | What the child sees and does | Why it matters |
| --- | --- | --- |
| Arrival | Tara and Veer wave beside Chikkapa. Two big choices, Play and Wardrobe. | The character is an invitation to play. |
| Dress up | Try a frog hood, braids, a kurta and rocket shoes. Spin the model. Change a single choice or roll the dice. Save. | Creative play has no time limit or cost. |
| A gust | Chikkapa asks for help. Three empty bow symbols show the length of the journey. Pick the face of a helper. | The child knows the goal before the first move. |
| Sunshine | Collect eight stars in a mango grove. Two float above red rings. Click to leap or jump manually. | Move, jump and find a route. The first bow returns. |
| Melody | Repeat a song on four numbered flower pads. The phrases grow from two beats to four. | Match symbols, listen and remember. The second bow returns. |
| Breeze | Fly through seven golden hoops above the floating islands. The hoops keep coming after a miss. | Use a new power and practise precision. The last bow returns. |
| Homecoming | The kite is whole, the hero dances, and the Sky bow appears in Hats. Cousins see their totals. | Everybody gets the same keepsake. Replay to improve, dress up or help someone else. |

The target is a 2–5 minute first journey plus as much wardrobe time as the child wants. A practiced player can finish faster. The opening and closing beats use illustrated 3D poses and short text. The first playtest needs an adult for reading. Music, progress symbols, numbers and visible targets carry the instructions during play.

## The two heroes

Tara and Veer are provisional fictional names for the two children on the supplied turnaround sheets. Each is an animated 3D model built in code. They have no game-stat differences. Choosing a character picks a separate saved wardrobe. The original outfits are always available through **Original**.

| Hero | Starting silhouette | Details to preserve |
| --- | --- | --- |
| Tara | Centre part, two high ponytails, pink collared polo, pleated grey skirt | Hair ties, sleeve stripes, bracelet, grey socks and white strapped trainers |
| Veer | Swept short hair, blue sports vest and charcoal shorts | White side stripe, double-striped socks, blue trainers and white laces |

The supplied illustrations set the silhouettes and clothing palette. The game simplifies materials, hair, anatomy and expressions to fit the offline file. Optional props on the model sheets are not part of the starting outfits. The wardrobe has six skin choices, nine hair choices, eight starting hats, eight outfits, six glove settings and eight shoe options. The ninth hat is the earned bow. These are combinable settings. A hat may cover some hair. Each child retains their face and proportions across wardrobe changes. The helpers have a rounder collectible-toy silhouette. The collision rules stay the same.

## The first map

The arena is a flat, circular floating island with a winding path, pinwheels, flowers, bunting and trees. The opening camera is close and face-on. The play camera looks down at the whole arena with no panning or right-stick camera control. Flight switches to a side view. The path is a visual landmark and the broad centre is safe to cross. Scenery beyond the playable rim has no collision. There are no falls, damage, lives, mandatory countdowns or game-over screens.

### Star scramble

The eight stars form a loose loop with two possible directions. Each has a ground marker. Walking within 1.06 m picks up an ordinary star. High stars require a foot height above 0.48 m, or Papa's magnet. Clicking a floating star supplies both the destination and an automatic jump within 1.9 m. Keyboard players use Space. If a player stops directly underneath, another click still works. A chime, confetti, a disappearing star and a counter confirm contact. Each player has their own stars.

### Flower song

A pink, turquoise, orange and purple flower each have a unique number and pitch. The sequence is 1–3, then 4–2–1, then 3–2–4–1. Listen replays the current phrase with lit pads. A wrong step gives one gentle cue per visit, keeps every earlier success, and leaves the next note highlighted. When targeting a specific flower, walking past another cannot trigger it. A 1.22 m arrival radius makes near misses count. Players can walk, click or press the corresponding number key.

### Sky parade

A gift of flight inspired by Hanuman lifts the child into a side-scrolling course. The hero flies at a fixed horizontal position. A golden hoop's centre must pass within 1.23 m vertically. A crossing within 0.42 m earns the full precision score. Further crossings still count. Altitudes repeat, so no miss makes the goal unreachable. A trail shows changes in altitude. A child can steer with a pointer, finger or the up and down keys.

## Family and powers

Pick one helper again before every chapter. Press F or the purple button to summon. The helper appears beside the hero for seven seconds, then rests for five. Reuse is unlimited. Helpers have no cost, random draw, rarity or ranking.

| Helper | Intervention | When to suggest it |
| --- | --- | --- |
| Papa | Expands star, flower and hoop reach to 2.75 m, 2.25 m and 2.4 m. | A player is nearly reaching targets. |
| Mama | Shiva-inspired stillness reduces scoring time and hoop travel to 48% of the normal rate. Controls keep responding at full speed. | A player wants more time to steer. |
| Nani | Guides the child toward remaining stars, the next note or the incoming hoop when the child releases the controls. | A player is frustrated or wants to watch a demonstration. |

The powers borrow flight and stillness as ideas. There are no deity avatars, collectible deities or religious items for purchase. Check the wording with the family before expanding this theme. Papa, Mama and Nani are stylized fictional presets. For future personalization, agree on each person's preferred name, consent and visual traits first. A description is enough to start. Keep photo references outside the project and separate private likenesses from any distribution intended for the public.

## Movement and game feel

- Simulation runs in 1/60 s steps. A 100 ms ceiling bounds recovery after a long stall. Visual animation follows the render clock. A hidden solo tab pauses play.
- One world unit is one game metre. Positive Y is up. Movement in X and Z is normalized to 6.35 m/s. Each step closes 32% of the gap to target velocity. Destination steering eases out over the last 0.625 m. Keyboard input takes control immediately.
- The centre of the player stays within an 8.45 m radius on a 10 m island. At the rim the simulation removes outward velocity while keeping tangential velocity, allowing the child to slide along the edge.
- A grounded jump begins at 8.4 m/s with gravity of 22 m/s². The ideal arc is about 1.6 m high and lasts about 0.76 s. Discrete integration lands a little earlier. A 160 ms buffer accepts a slightly early second jump. There is no mid-air jump stacking.
- Flight steers using a damped spring. Acceleration equals 75 times height error minus 15 times vertical velocity. Vertical speed is limited to 7 m/s and altitude stays within ±3.2 m. The first hoop is 10 m away and subsequent hoops are 8.5 m apart at 3.6 m/s, about 2.36 s between decisions.
- Bright colors, silhouettes and numbers give redundant cues. Reduced motion limits decorative motion and confetti. Fullscreen and mute are optional. Controller input, spoken narration and screen-reader navigation of the 3D arena are future work.

## Playing together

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
| Is the first click obvious? | A star disappears in the first 15 seconds of the course. | Animate a short path toward the nearest one. |
| Can they recover from a miss? | They try again or call a helper within 20 seconds. | Show the helper portrait on the call button and demonstrate it. |
| Does the story land? | They know which bow is missing and try on the reward. | Add locally recorded narration with permission. |
| Is the race kind? | The first finisher cheers on the last. Both ask for another turn. | Add an optional team goal and remove ranking for that mode. |

## Expansion plan

Keep the original island permanently free. First validate the wardrobe and the full adventure with the family. The next engineering milestone is a private cross-household test, only after the owner authorizes a hosting plan. Add room recovery, latency measurements on two real networks, a parent-controlled way to invite others and a cap on public abuse before wider distribution.

| Map concept | Story and signature play | New implementation work |
| --- | --- | --- |
| Monsoon Garden | Return a cloud to a thirsty garden. Bounce on giant leaves, route water through turning tiles, glide to the rainbow. | Platform contacts, simple tile connections, a raincoat and a new map selector. |
| Moonlit Mela | Relight the lantern parade. Match shadows, balance a tray, carry light over bridges together. | Low-light readability, shared objects, a two-player cooperative goal and solo assist. |
| Grandmother’s Courtyard | Restore a festival rangoli. Find petals, mirror a pattern, dance to a drum sequence. | Symmetry puzzle, rhythmic input tolerance, family-specific decoration presets. |

A possible later experiment is **₹99 per optional map**, purchased by an adult for the household. Test letting the host invite cousins into a paid map for that session without asking each family to buy it. Validate repeat interest and support costs first. An actual store would require separate work on guardian consent, privacy review, pricing, refunds, purchase restoration and verified entitlements. There is no billing, advertising, telemetry, public hosting or account code in v0.1.0.

## Engineering references

The [Afterlight development account](https://developers.openai.com/blog/building-afterlight-with-astra) informed the split between static scenery and live effects, visual checks in Playwright and local sound synthesis. The island uses batched geometry, baked vertex tint and dynamic shadows. It has no path tracer or external texture downloads.

[Galiano’s tool list](https://x.com/Gal1an0/status/2132191656073974269) was read via a [public mirror](https://api.fxtwitter.com/Gal1an0/status/2132191656073974269). For this small arena, direct Three.js and a fixed-step controller keep dependencies small. If later maps need authored meshes, pilot Blender and glTF Transform offline. Consider Rapier for stacked or jointed rigid bodies and a BVH for complex mesh hits only after profiling. The post's revenue and frame-rate statements are not forecasts.

The room design uses [Cloudflare's WebSocket hibernation pattern](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) for ephemeral seats. Developer testing uses [local Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/workers/).
