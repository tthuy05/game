# Release tasks
All tasks have priority P0. Run npm run check and npm run test:e2e at each milestone in addition to the checks below. Blockers are tracked in BLOCKERS.md.

|ID|Depends|Status|Scope|Acceptance and check|
|---|---|---|---|---|
|M00|–|DONE|package, CI, tests|WebGL2 preview and clean checks|
|M01|M00|DONE|src/player, main|safe movement, pause, touch, drag and recovery smoke|
|M02|M01|DONE|src/world, rendering, assets|forest, lake, paths, porch daylight screenshot and timing|
|M03|M02|DONE|cabin, interactions, bag|walk in, use door, lights, seats, collect wood|
|M04|M02|DONE|clock, atmosphere, audio|sleep rollover and five weather transitions|
|M05-F|M03 M04|DONE|fishing|two spots and five fish, cancel and single catch tests|
|M05-G|M03 M04|DONE|garden|six crops from seed through watered growth to harvest|
|M05-B|M03|DONE|brewing|three drinks, books, seating, fire and rollback tests|
|M06|M05|DONE|decor, pet, journal|slot transactions, pet states, discoveries, 10 rewards|
|M07|M06|DONE|storage, album, quiet mode|schema, backup, reload, export and photo lifecycle|
|M08|M07|DONE|UI, i18n|keyboard, bilingual controls, touch and resize tests|
|M09|M08|DONE|art, scripts|8 hero views, benchmark scenes and resource checks|
|M10|M09|DONE|workflows|root and subpath preview, CI, live smoke when authorized|
|M11|M10|DONE|docs, release|full regression, licenses, gate 27 and remote audit|
|M12|M11|DONE|fish, tackle, lake, sound|Five fish models at real scale, swim, lift, keep and release at both spots. Verify music switch, reload, audio, visual QA and redeploy.|
|M13|M12|DONE|aquarium, fish inventory, action sounds|Keep individual lengths, migrate saves, transfer, feed, swim and return fish. Verify game audio, visuals, CI and Pages.|
|M14|M13|VERIFYING|aquarium care|Feed for gradual growth, track and name individual fish, confirm release into lake. Verify save upgrade, visuals, CI and Pages.|
