# Current checkpoint
- Updated 2026-12-14T06:03:06.3537496Z on main
- Previous push — 5f5d039. M13 VERIFYING. Version 1.2.0 is ready for the main CI run. Last verified live build was f780a2a.

## Work completed since previous checkpoint
Added a six-fish tank by the window, feeding, transfers and action sounds. Schema 3 retains catch lengths. Migrated stock is marked with an estimate, preserving species counts and journal records.

## Relevant files and symbols
- src/game/aquarium.ts handles stock. src/storage/schema.ts migrates old quantities.
- src/world/aquarium.ts and src/ui/aquarium.ts control visuals and transfers. src/audio.ts synthesizes action sounds.

## Checks
PASS npm ci, npm run check, 55 unit cases, 21 asset families, 194 KiB estimate, 19 Playwright cases under /game/. Local aquarium test and 1.1 migration passed. See docs/QA_REPORT.md.

## Uncommitted changes and risks
Source, documentation, tests and screenshots in this change. Lengths missing in pre-1.2 saves cannot be reconstructed exactly.

## Active blockers
None.

## Next ready tasks in order
Confirm the main workflow and public hashes, verify a resumed 1.1 save on Pages, retest fish, audio and persistence, then update the deployment record.
