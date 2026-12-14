# Current checkpoint
- Updated 2026-12-14T05:18:41.2013960Z on main
- Last verified and pushed before this documentation change — b65e0d9
- Release code — 325640480ebd75e94f7f3d6839080c13d89ee255
- Release 1.0.0 deployed and verified at https://tthuy05.github.io/game/
- M11 DONE. All release gates in section 27 reviewed. The version tag identifies the final documentation commit.

## Work completed since previous checkpoint
Verified the public two-day journey, browser compatibility, audio and final static output. Added the release notes, reports, installation and gameplay instructions.

## Relevant files and symbols
- README.md covers play, controls, save portability and local builds.
- docs/QA_REPORT.md maps the release checklist to the tests and screenshots.
- docs/PERFORMANCE.md records 1080p measurements and limits.
- docs/DEPLOYMENT.md records build time, URLs and the publishing workflow.

## Checks
- PASS npm ci, npm run check, 43 unit cases, 18 asset families, 182 KiB compressed estimate.
- PASS npm run test:e2e, 16 scenarios at root and 16 on /game/.
- PASS GitHub run 49123569312, deployment 8514311364, five SHA-256 comparisons, nine public Chromium cases and four verification scripts.
- PASS desktop Edge, Firefox and WebKit smoke. Native mobile FPS and Safari on Apple devices remain unverified.

## Uncommitted changes and risks
Release documentation only. The application and workflow match the deployed code. Saves are local to the browser and origin.

## Active blockers
None.

## Next ready tasks in order
No remaining release tasks. For future changes check git status and git log, then use the relevant checks in docs/QA_REPORT.md.
