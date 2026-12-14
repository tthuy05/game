# Little Cabin 1.3.0 verification

14 December 2026 · 314a320 · Windows · Node 24.20.0

- `npm ci` completed with zero reported vulnerabilities. `npm run check` passed TypeScript, ESLint, 61 tests in 13 files, 21 asset families and the production build. The transfer estimate is 196 KiB gzipped.
- `npm run test:e2e` passed all 20 cases at root. Following the compact layout changes, all 20 passed again under `BASE_PATH=/game/` with two workers. A real catch went straight into the tank, grew while the player slept, survived reload and moved to the bag at its new size.
- Unit cases cover growth while playing, frozen time, sleep, repeated meals, species caps, two similar fish in the bag, transfer during digestion, name escaping, malformed imports and release. A new browser test loads a schema 3 fixture, names the second of two identical fish, changes its name, feeds the pair, cancels a release, reloads, releases it and checks the remaining fish and journal after another reload.
- The [1080p benchmark](PERFORMANCE.md) checked the animated model scales during growth. A 21-second local gameplay recording used a controlled tank and the 3× clock setting to show naming, feeding, confirmation and release.
- On the production preview, `scripts/aquarium.mjs` verified stock, feeding, retrieval, partial meals, import and sound output. With the other audio buses down, the effect peak measured 0.0236 when feeding and 0.0389 on retrieval. With Effects muted the measured peak was below 0.00001.
- Edge 159, Firefox 162 and Windows WebKit 27.2 passed local startup, movement, pause, save and reload checks. The recovery audit verified backup restore, conflicts, storage quota, restarts and graphics context recovery. The two-day preview run kept a 46 cm carp, released a 35 cm perch and retained eight milestones after export and reload. Physical phones and native Apple Safari remain unverified.

## Public deployment of 1.3.0

- [Run 49226874719](https://github.com/tthuy05/game/actions/runs/49226874719) passed all six shards, build and publish. Deployment 8527371781 served the same five files by SHA-256 as the local build. All 11 public Chromium cases passed. The 9 scenarios requiring development camera controls were skipped on Pages and passed locally and in CI.
- An isolated browser snapshot taken on the 1.2.0 site held six fish, including two 54 cm carp. On 1.3.0 the player named the carp Mây and Bắp, fed both, moved Mây into the bag and back, cancelled release, saved and reloaded. [Both fish grew to 54.4 cm](screenshots/care/live-grown.jpg). [Releasing Mây](screenshots/care/live-release.jpg) left Bắp in the tank. After reload, the exported world had five fish, an empty fish bag and the original 54 cm record.
- A separate playthrough on Pages caught a 46 cm carp, named it Nắng, fed it, slept until morning and checked [the 49 cm model and original length](screenshots/care/natural-grown.jpg). After release and reload, the tank and fish bag were empty and the record remained 46 cm. This run used the public save importer to travel between the pier, bed and aquarium. All fish, care and sleep actions used game controls. Neither run reported HTTP or runtime errors.
- Touch checks on Chromium covered [portrait](screenshots/care/live-phone.jpg), [editing a name](screenshots/care/live-mobile-edit.jpg) and [landscape](screenshots/care/live-landscape.jpg). The landscape check shows all six controls in one row.

# Little Cabin 1.2.0 verification

14 December 2026 · Windows · Node 24.20.0 · Chromium · Project path /game/

- `npm ci` installed the lockfile with no reported vulnerabilities. `npm run check` passed strict TypeScript, ESLint, 55 unit cases in 12 files, 21 asset families, production build and size checks. Estimated transfer is 194 KiB gzipped.
- `npm run test:e2e` passed 19 of 19 cases at root and all 19 with `BASE_PATH=/game/`, including sending a natural catch directly to the tank, feeding, saving, reloading and retrieving it.
- Inventory tests cover distinct lengths of the same species, repeated identical catches, release, transfer, full tanks, invalid stock counts, migration and export. Camera and layout tests cover the cabinet, swimming clearance, curtain reach and the entrance.
- `node scripts/aquarium.mjs` imports a controlled roster through the public save importer and operates the UI. The tank accepted six fish of five species. Moving the 37 cm carp back left the 54 cm carp in the tank, including after reload and reimport. A Web Audio analyser measured the output for tank opening, stocking, feeding and retrieval with the other buses down. Setting Effects to zero reduced the measured peak below 0.00001.
- An isolated 1.1.0 save resumed in the preview. A new 32 cm trout retained its exact length. The old carp showed an estimate, and its 66 cm journal record survived. The player position was changed via the public JSON importer for travel between the pier and the cabin.
- The root preview also passed a [walk from the porch](screenshots/aquarium/entrance.jpg) with mouse drag, W, E and Escape. This walk used a fresh game without imported position data.
- A separate development run isolated Effects and measured nonzero output for the desk lamp, wood collection, campfire, kettle, sowing, watering, cast, reel and keep actions. The [full tank benchmark](PERFORMANCE.md) averaged 59.66 FPS on Balanced and 30.05 on Low. The observer checked six species and length pairs against the displayed meshes on every update.
- Physical phones and Apple Safari remain unverified. Portrait evidence uses a 390 × 844 Chromium viewport.

[Cabin](screenshots/aquarium/cabin.jpg) · [Empty tank](screenshots/aquarium/empty.jpg) · [Six fish](screenshots/aquarium/school.jpg) · [Feeding](screenshots/aquarium/feed.jpg) · [Portrait](screenshots/aquarium/phone.jpg) · [Selection](screenshots/aquarium/select.jpg) · [Viewing without controls](screenshots/aquarium/watch.jpg)

## Public deployment of 1.2.0

- [Run 49224025135](https://github.com/tthuy05/game/actions/runs/49224025135) and deployment 8527026813 succeeded for b0eef7c. The five hosted files matched SHA-256 hashes from the local project build.
- The public site passed 10 Chromium cases and a separate walk through the front door to the tank. The recovery audit passed pointer lock, album, conflict, backup, restarts, simulated quotas, context loss and reload with no HTTP or runtime errors. The public two-day journey kept an 8 cm silver, released an 11 cm silver and retained the larger journal record with eight milestones.
- A 1.1.0 browser snapshot taken on the old site resumed on the new site. A [51 cm carp](screenshots/aquarium/live-new-catch.jpg) went directly to the tank. A second carp moved from the legacy bag. [Both survived reload](screenshots/aquarium/live-upgrade.jpg) and export. The older carp was marked ≈ 58 cm and its original 66 cm journal record remained.
- The separate [six-fish feeding check](screenshots/aquarium/live-feed.jpg) passed on Pages. Isolated peak levels for opening, stocking, feeding and retrieving were 0.0109, 0.0138, 0.0260 and 0.0400. With Effects at zero the peak stayed under 0.00001.
- On local production preview, the music and mute checks passed. Edge 159.0.4402.55, Firefox 162.0 and WebKit 27.2 on Windows also passed startup, movement, pause, save, reload and continue.

# Little Cabin 1.1.0 verification

14 December 2026 · Windows · Node 24.20.0 · Chromium · Project path /game/

- A clean install and `npm run check` passed. TypeScript, ESLint, 50 unit tests in 11 files, 20 asset families and the production build passed. The transfer estimate is 189 KiB compressed.
- `npm run test:e2e` passed all 18 cases at root and all 18 on /game/. Coverage includes keeping a fish at the pier, releasing at the bank, music preferences across reload, the M key, touch gestures, recovery and saves.
- `node scripts/fish.mjs` controls the species and length on the development server. It inspects the visible model, uniform scale, screen projection, label and varying tail weights. Each model passed. The caught carp also moved during release. The screenshots are rendered frames from the game.
- Two additional bank fixtures passed with reduced motion, 120% font size and a 55 degree field of view. A [73 cm carp](screenshots/fishing/portrait.jpg) fits at 360 × 800, and a [6 cm silver](screenshots/fishing/landscape.jpg) is visible at 800 × 360. These runs used emulated viewports. Physical phone performance and native Safari remain unverified.
- [Measurements at the pier](PERFORMANCE.md) averaged 60.07 FPS on Balanced and 30.03 FPS on Low over 30 seconds each on an RTX 3050 Laptop at 1080p.
- `node scripts/journey.mjs` uses regular catch selection. On Low, keeping an 11 cm silver at the pier and releasing a 59 cm carp at the bank left one fish after reload and both records in the journal. The same session harvested flowers, brewed coffee, placed a rug, took a photo and exported progress on the second day.
- `node scripts/sound.mjs` checked the master output after a gesture. The preview measured 0.0154 RMS for music alone, zero with music off and 0.0194 after pressing M. Master mute also produced zero. These are individual samples, not volume targets.

[Swimming](screenshots/fishing/swim.jpg) · [Lifting](screenshots/fishing/haul.jpg) · [Carp](screenshots/fishing/carp.jpg) · [Perch](screenshots/fishing/perch.jpg) · [Trout](screenshots/fishing/trout.jpg) · [Moonfin](screenshots/fishing/glowfin.jpg) · [Silver in portrait](screenshots/fishing/silver.jpg) · [Release](screenshots/fishing/return.jpg) · [Splash](screenshots/fishing/splash.jpg) · [Bank on Low](screenshots/fishing/bank.jpg)

## Public deployment of 1.1.0

- [Run 49221026751](https://github.com/tthuy05/game/actions/runs/49221026751) passed six test shards, build and publication for f780a2a. The [live game](https://tthuy05.github.io/game/) served five files with HTTP 200. All SHA-256 hashes matched local output.
- Ten Chromium scenarios passed against Pages, including reload, touch rotation, music toggle, preferences, photo, save, recovery, movement, pause and door interactions.
- An isolated session saved on the 1.0.0 site resumed at the pier on 1.1.0. Its Low preset and cat name survived. Turning music off on the cast and on again with M during the bite worked, then the player kept a [51 cm lake trout](screenshots/fishing/live-upgrade.jpg).
- A separate two-day journey kept a [13 cm silver](screenshots/fishing/live-pier.jpg) at the pier and released a [16 cm silver](screenshots/fishing/live-bank.jpg) at the bank. The export after reload contained one fish, the 16 cm personal record and eight milestones.
- With all other channels at zero, the public build measured 0.0161 RMS with music on, zero after clicking the music switch and 0.0194 after pressing M. Master mute also produced zero.

- Desktop Edge 159.0.4402.55, Firefox 162.0 and WebKit 27.2 on Windows passed load, new game, movement input, pause, save, reload and continue. The Chromium audit passed pointer lock, decor reload, album, conflict handling, backup restore, three restarts, quota simulation, WebGL context loss and recovery. It reported no HTTP or runtime errors.

# Little Cabin 1.0.0 verification

13–14 December 2026 · Windows · Intel Core i5-12500H · NVIDIA GeForce RTX 3050 Laptop · Node 24.20.0 · npm 11.19.0 · Playwright 1.66.0.

Release code [3256404](https://github.com/tthuy05/game/commit/325640480ebd75e94f7f3d6839080c13d89ee255) includes the save fix from c8c95a2. See [the release history](DEVELOPMENT_LOG.md) for the verification steps.

## Build and browser runs

| Check | Result |
| --- | --- |
| `npm ci` | PASS. Lockfile install, 141 packages added. The install audit reported zero vulnerabilities. |
| `npm run check` | PASS. TypeScript, ESLint, 43 Vitest cases across 10 files, verification of 18 asset families, Vite production build and size budget. |
| `npm run test:e2e` at root | PASS. 16 of 16, including the door unlock and inventory fix. |
| `BASE_PATH=/game/` with `npm run check` and `npm run test:e2e` | PASS. 16 of 16, including production reload under the project path. |
| `node scripts/browsers.mjs` | PASS. Edge 159.0.4402.55, Firefox 162.0 and WebKit 27.2 on Windows loaded the build, started a session, received movement input, paused, saved and continued after reload. |
| `node scripts/journey.mjs` at Low | PASS on local /game/. One save across two days kept a fish, two daisies, one coffee, a rug variant, photo record, cat name and eight milestones. Travel between activities uses the JSON importer with only the player pose changed. |
| `node scripts/sound.mjs` | PASS on local /game/. A Web Audio analyser detected the first master connection after a click, then sampled RMS levels of 0.0082 at the porch, 0.0295 in rainy weather at the jetty, 0.0182 in the cabin and zero when muted. |
| Resource checks | PASS for sampled scenes. See [frame pacing and quality changes](PERFORMANCE.md). |

## Public deployment

[GitHub Actions](https://github.com/tthuy05/game/actions/runs/49123569312) completed successfully on 13 December. The [public game](https://tthuy05.github.io/game/) passed the following checks on 14 December 2026. [Menu captured from the live website](screenshots/live-menu.jpg).

- All five files served under /game/ returned HTTP 200 with the expected MIME types and SHA-256 digests. The production script contained no development pose command, scenario event or local server address.
- With `SITE_URL=https://tthuy05.github.io/game/`, `npm run test:e2e -- boot pause door photo save settings` passed all nine production cases in Chromium. The other seven tests use a development fixture absent from the public bundle.
- `node scripts/audit.mjs` passed on the local subpath and the published site. It confirmed pointer lock, a 1152 × 720 photograph, conflict and backup handling, repeated restarts, simulated quota failures and context loss recovery. No HTTP or runtime errors were observed.
- `node scripts/journey.mjs` on the published site passed. The final exported record included a 30 cm trout, daisies, coffee, a rug, a garden photograph entry and eight milestones. The one bean awarded for sleeping and one consumed for coffee left four beans.
- `node scripts/browsers.mjs` passed on the published site with Edge 159, Firefox 162 and WebKit 27.2 on Windows. Each run started a new game, paused, saved and continued after reloading.
- `node scripts/sound.mjs` passed on the published site. Measured RMS was 0.0075 at the porch, 0.0309 at the rainy jetty, 0.0177 in the cabin and zero when muted.

## Release checklist

| Section | Review |
| --- | --- |
| 27.1 | Menu, load, recovery, return to cabin, input, collision, indoor and outdoor locations, five weather profiles, fishing, gardening, brewing, furnishing, pet, journal, photos and temporary relaxation covered below. The catalog has 12 decorations at eight slots, seven discoveries and 16 one-time awards. There is no combat, fail timer, login, tracking, advertising or gameplay server. |
| 27.2 | Reviewed eight real camera views and five UI captures, generated materials, shelter, lighting and reflections. Five quality levels affect scale, visibility and reflection cost. The build verifies the [asset catalog and Three.js notice](ASSET_LICENSES.md). |
| 27.3 | Save and settings validation, previous version migration, export, import, reset confirmation, backup, conflicts and quota tested. Keyboard, mouse, simulated touch, both languages, text and motion controls reviewed. IndexedDB stores progress and photos locally. |
| 27.4 | Build, deploy, performance, QA evidence and repository checks are recorded here and in [deployment](DEPLOYMENT.md), [task history](DEVELOPMENT_LOG.md) and [checkpoint](CHECKPOINT.md). |

## Functional verification

The scenario numbers follow section 22.3 of the [project brief](MASTER_PROMPT.md). The activity suite runs the real game, using development-only coordinates to remove travel time. The other nine browser cases use production assets. All storage tests run in fresh browser profiles.

| IDs | What was checked | Evidence |
| --- | --- | --- |
| 01, 02 | WebGL2 canvas, menu, new game, porch, skip tutorial | boot, pause, door |
| 03, 04 | Walk, drag, pause, resume, porch light, open and close the door, autosave and reload the awarded seed | pause, door, player and interaction tests |
| 05 | Reel a catch, persist fish and journal, cancel at the second spot, release once, reach all five species | activities and fishing tests |
| 06 | Sow, water, sleep, harvest, duplicate actions, rain and growth of each of the six plants | activities and garden tests |
| 07 | Cancel brewing, make coffee, validate all three drinks and inventory deltas, read, collect supplies, light campfire and sit | activities, brew and interaction tests |
| 08 | Change colour, rotate, replace and remove, preview, check stock and slot, reopen saved placement | activities, progression, save and browser audit |
| 09 | Rollover, freeze, repeatable schedule, five weather profiles, indoor and outdoor rain | time tests, photo and sound probe |
| 10 | Check JPEG dimensions and pixel range, view, download, reload, delete and handle quota failure | photo and browser audit |
| 11 | Import, export, corrupt input, cancelled and confirmed reset, restore cat, lamp, planting, fish and decor | save, activities, schema tests and browser audit |
| 12, 13 | Resolution, mute and language retention, jetty, preview night, freeze, change weather, hide HUD, return to morning | settings and photo |
| 14 | Portrait multitouch movement and look, rotate to landscape, pause and resume | settings, 390 × 844 and 844 × 390 |
| 15 | No WebGL2, retry, disabled storage, memory session, context loss and restoration through reload | settings, save and browser audit |
| 16, 17 | Static preview, subpath, published HTML, assets and gameplay | build and live checks above |

### Data integrity

The original validator required exactly the starter inventory keys. An earned item could make a valid save fail validation. A regression test reproduced this, then passed after switching to catalog validation with mandatory starter keys. New tests cover all item types, invalid extra counts and fishing record persistence. The 350 ms save delay also allowed a fast reload to discard an unlock. The revised queue batches within one input event. The door test polls the actual committed IndexedDB record before reloading and looking for the strawberry seed in the bag.

The audit exercises two conflicting tabs, damaged primary data and a valid backup, simulated write quota errors, pointer lock and exit, a frozen pause clock, quality switching and three fresh starts with one canvas. Save management has a separate export for progress. Photos and settings remain local to the browser profile. Browser termination during an unfinished storage transaction can still lose the latest operation.

## Visual review

Reviewed the eight [runtime views](screenshots/views.jsonl) and the five interface captures on Windows. The visual baseline was committed in 64747e0. Its capture log records the previous HEAD e6faa17 because capture preceded the commit. Seed 727, Balanced, 1280 × 720 on 13 December 2026. The JSON lines contain the full camera vectors, time and conditions. The garden fixture sets wet ground and mature plants. The coffee fixture activates steam.

| Scene | Inspection |
| --- | --- |
| [Porch at dawn](screenshots/porch.jpg) | Sightline to the jetty, mist, path and foreground grass |
| [Sunset exterior](screenshots/exterior.jpg) | Roof and chimney silhouette, lamp contrast, wood edges |
| [Rain indoors](screenshots/rain.jpg) | Window, fire, furniture, shelter and cat |
| [Forest trail](screenshots/trail.jpg) | Signpost, foreground ferns, morning lighting |
| [Lake](screenshots/lake.jpg) | Jetty, horizon and water reflection |
| [Moon](screenshots/moon.jpg) | Moon, stars and porch lights against the hills |
| [Coffee](screenshots/coffee.jpg) | Counter, grain, kettle, cup and window |
| [Garden](screenshots/garden.jpg) | Six planted beds, colour variation and damp soil |

[Title](screenshots/menu.jpg) · [Inventory](screenshots/inventory.jpg) · [Preferences](screenshots/settings.jpg) · [Touch portrait](screenshots/mobile.jpg) · [Photo mode](screenshots/photo.jpg)

No severe clipping, obvious terrain cracks, rain through the roof or unreadable panels were observed in the reviewed views. Regenerate into a separate artifacts folder and compare visually. Time-varying vegetation, particles and GPU rasterization make exact pixel matches unsuitable.

## Limits and incident history

- Earlier software-WebGL CI runs timed out or were superseded. The current workflow exercises Chromium with SwiftShader in six shards and allows additional time on software rendering. Hardware performance figures come from the separate Windows GPU run.
- Physical Android, iOS Safari, macOS Safari and mobile FPS are NOT VERIFIED. Touch gestures and rotation used Chromium emulation. Desktop WebKit on Windows covers a separate browser engine. Audio levels verify a signal and mute behaviour. Subjective playback across speakers and headphones remains unverified.
- The benchmark was taken at the graphics milestone. The subsequent release includes interaction, save, pet and brewing changes. See the exact build and measurement conditions in PERFORMANCE.md.


- No blocker, critical or major issue remains in the tested release flows. This finding applies to the tested browsers and scenarios.
