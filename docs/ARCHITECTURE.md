# Runtime architecture

## Ownership

One Game in src/main.ts coordinates the UI and forwards actions. Engine owns a single WebGL2 renderer, perspective camera, resize observer via window events and animation frame. Input owns pointer capture, keyboard, touch IDs, cursor lock and the last safe pose. Game modes are a discriminated string union in player.ts. New Game and Continue replace plain data and reuse the same scene. Abort signals release listeners when the page leaves. A lost graphics context leads to a reload prompt. Save transactions run independently of the GPU.

The loop uses 1/60-second simulation steps, a bounded accumulator and a maximum 125 ms update after a stall. A hidden tab stops stepping. Movement works in play and a five-metre photo radius. Seats allow looking around. Menus stop world time. Fishing and brewing advance their own phases while focused. Sleep advances to 06:30 in one operation. Quiet moments simulate a clone and discard the preview on exit. Volume and motion preferences stay in effect.

## World and rendering

World coordinates use metres with +Y up and +Z toward the lake. A shared height function, player radius, box obstacles and an explicit shoreline replace a general rigid body engine. Layout masks keep the cabin and paths clear. Static shapes use shared buffers grouped by material. Terrain shares vertex data across 36 tiles. Vegetation occupies 24 m cells with distance hysteresis and instanced density tiers. Deterministic streams for the forest, audio and fishing are independent.

Materials use generated colour and bump patterns. The sky interpolates lighting keys and weather profiles. The renderer applies ACES tone mapping. A procedural environment is prefiltered on capable desktop devices. The lake uses a clipped, reduced resolution camera pass with water hidden. Reflections fall back to a sky approximation. Directional shadows are refreshed periodically. The photo tool draws a fresh frame to a separate encoder canvas. The overlay and controls stay out of captures.

## Fish and music

The fishing state chooses one species and length at cast time. The scene reuses the same model for the approach, lift, catch and release. A straight model measures one metre from mouth to tail. Its uniform scale is the recorded centimetres divided by 100. Camera distance varies with length, aspect ratio and field of view. Two relative morph targets apply a travelling wave to the body and fins with a fixed mouth. The schools share geometry and materials but animate independently. Water clears nearby when viewed from above. The release removes the item once and keeps the best journal length even if the animation is interrupted.

The first user gesture unlocks Web Audio. CabinMusic schedules notes on the audio clock and releases each oscillator on completion. The music switch and level persist in local preferences independently of master mute. Ambient-only mode suppresses music without changing the switch.

## Gameplay and persistence

src/game has no DOM or renderer objects. A typed Save holds stable IDs, item quantities, weather seed and schedule, six plots, decoration anchors, journal, single-use rewards, cat waypoint and house state. Activities use checked inventory deltas. Cancelled casts and brews do not spend resources. A catch is credited once before a potential release. The record length survives release. Daily supply collection checks the last game day. There is no offline clock.

Schema 4 groups fish by species, original length, estimate status, optional name and feeding progress in fishBag. A schema 3 fish starts without a name or meal. The sum for each species must match its inventory quantity. A tank entry represents one specimen outside the bag. The six-slot capacity and item availability are checked before every transfer. Moving or feeding a fish never changes journal records. In schema 2 and earlier, quantities and species records are all that remain. Migration assigns each old stack an estimate at the typical species length capped by any recorded best. The estimate flag survives both directions of transfer.

One meal adds up to 60 minutes to an individual feeding target. The world clock, including sleep and time spent watching the aquarium, advances digestion only for fish in the tank. The bag preserves remaining minutes. Repeated feeding never extends an active meal. The model scales continuously by the current length in centimetres divided by 100, without rebuilding the mesh. The UI rounds down to tenths. Confirming a release removes the selected tank entry once and plays the existing pier animation at the current length. The tank has a fixed collider. Food, bubbles and the approach to the surface are transient animations. The camera change leaves the player pose alone. The sound engine schedules brief filtered noise and pitched tones on the Effects bus for successful transfers and other actions.

The validator checks file size, object shape, IDs, finite values and bounds. Version 1 migration supplies missing fields and maps planter to pot. Unknown or invalid input is rejected. Unsafe player coordinates return to the porch. A microtask coalesces changes from one action before the next input event. A periodic save also records movement. The inventory validator requires the starter keys and accepts earned item IDs from the catalog. The world store in IndexedDB keeps main, backup and revision keys. A serialized transaction checks the revision before replacing a save to detect a second writer. Photo blobs and thumbnails use the album store. Settings have a separate validated version in localStorage. Export includes progress only.

## Build and diagnostics

Vite resolves static paths relative to the build by default. The Pages job uses its own project base. Playwright exercises the production preview and a dev-only fixture for initial player poses. Dev URL parameters include `pose=x,z,yaw,pitch`, `cam=x,y,z,targetX,targetY,targetZ` and `sky=rain`. The benchmark sends the scenario event with hour, sky, camera profile and preset. Keep these adapters behind import.meta.env.DEV. Production has no debug panel or test route.



## Decision record

- **Collision** uses a shared terrain function, a radius around the player, step-height checks and rectangular building proxies. Slopes, the shore and porch steps are deterministic in tests. Add collision data in layout or the owning scene builder when adding furniture along a path.
- **Water** uses a secondary clipped view so nearby trees and the jetty reflect at the correct perspective. Quality settings control target size and refresh cadence. Low uses a sky approximation to keep the scene playable on software WebGL.
- **Delivery** uses Vite relative paths at root and a base supplied by configure-pages for a project site. The repository can move without baking a username into runtime code. No third-party download or asset decoder is needed at play time.
- **Storage** keeps a revision in the same transaction as the save and backup. It prevents two tabs silently replacing one another's progress. A conflicting session can be exported before reload. A save never includes runtime graphics objects, audio buffers or photo blobs.
