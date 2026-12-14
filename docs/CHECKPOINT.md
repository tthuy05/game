# Current checkpoint
- Updated 2026-12-14T06:24:29.2928270Z on main
- Last verified code push — b0eef7cab21d4008c8b13de75d780444bbeabf53
- M14 VERIFYING. Version 1.3.0 adds growth, names and lake release. Version 1.2.0 remains the last verified public release.

## Work completed since previous checkpoint
Added one non-stacking meal per fish, game-time growth, name tags, transfer persistence and confirmed release at the pier. A release keeps the journal record and returns to the tank view.

## Relevant files and symbols
- src/game/aquarium.ts and src/game/time.ts advance meals, with schema 4 checks in src/storage/schema.ts.
- src/ui/aquarium.ts, src/world/aquarium.ts and src/main.ts handle selection, names, resizing and controls.
- src/game/fishing.ts and src/world/view.ts reuse the release animation without changing the saved player pose.

## Checks
- PASS npm ci, npm run check with 61 unit cases, 21 asset families and 196 KiB compressed estimate.
- PASS browser tests at root and under /game/, 20 of 20 each. Checked the care flow using two identical 54 cm carp on a local preview, including save, reload, return to bag, transfer back and release. Saved a separate 1.2.0 world on Pages to test migration.

## Uncommitted changes and risks
Schema 4 stores optional names and meal progress. Native Apple Safari and physical phones remain unverified.

## Active blockers
None.

## Next ready tasks in order
Publish, verify Pages, resume the 1.2.0 save and record evidence.
