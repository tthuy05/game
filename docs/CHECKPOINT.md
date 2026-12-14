# Current checkpoint
- Updated 2026-12-14T06:35:08.6094773Z on main
- Last verified code push — 314a320d06b02d65ba1f14b80ff897fffb3e681c
- M14 DONE. Version 1.3.0 is live at https://tthuy05.github.io/game/. GitHub run 49226874719, deployment 8527371781.

## Work completed since previous checkpoint
Verified gradual growth, fish names, partial meals across transfers, confirmed release, a live upgrade from 1.2.0 and a separate playthrough with a new carp that grew from 46 to 49 cm.

## Relevant files and symbols
- src/game/aquarium.ts, src/game/time.ts and src/storage/schema.ts cover growth, clock and schema 4 migration.
- src/ui/aquarium.ts, src/world/aquarium.ts and src/main.ts handle selection, names, animation and controls.
- src/game/fishing.ts and src/world/view.ts play the pier release without changing the player pose.
- See docs/QA_REPORT.md, PERFORMANCE.md, DEPLOYMENT.md and screenshots/care.

## Checks
- PASS npm ci, npm run check, 61 unit tests, 21 asset families, 196 KiB transfer estimate.
- PASS npm run test:e2e at root and /game/, 20 of 20 each. Local Edge, WebKit and Firefox startup and save checks passed, as did the audio, recovery and two-day journey checks.
- PASS six CI shards, build and publish, five HTTP 200 and SHA-256 checks, 11 public Chromium cases, two Pages playthroughs and save migration.
- RTX 3050 Laptop at 1080p with six fish averaged 59.57 FPS Balanced, 30.05 Low. Verified species and 3D lengths throughout.

## Uncommitted changes and risks
Only release verification documentation in the follow-up. Native Apple Safari and physical phones remain unverified. Fish from saves before 1.2.0 retain the estimate marker.

## Active blockers
None.

## Next ready tasks in order
No remaining M14 tasks. Check Git and the relevant QA procedures before new work.
