# Release tasks
All tasks have priority P0. Run npm run check and npm run test:e2e at each milestone in addition to the checks below. Blockers are tracked in BLOCKERS.md.

|ID|Depends|Status|Scope|Acceptance and check|
|---|---|---|---|---|
|M00|–|DONE|package, CI, tests|WebGL2 preview and clean checks|
|M01|M00|IN_PROGRESS|src/player, main|safe movement, pause, touch, drag and recovery smoke|
|M02|M01|TODO|src/world, rendering, assets|forest, lake, paths, porch daylight screenshot and timing|
|M03|M02|TODO|cabin, interactions, bag|walk in, use door, lights, seats, collect wood|
|M04|M02|TODO|clock, atmosphere, audio|sleep rollover and five weather transitions|
|M05-F|M03 M04|TODO|fishing|two spots and five fish, cancel and single catch tests|
|M05-G|M03 M04|TODO|garden|six crops from seed through watered growth to harvest|
|M05-B|M03|TODO|brewing|three drinks, books, seating, fire and rollback tests|
|M06|M05|TODO|decor, pet, journal|slot transactions, pet states, discoveries, 10 rewards|
|M07|M06|TODO|storage, album, quiet mode|schema, backup, reload, export and photo lifecycle|
|M08|M07|TODO|UI, i18n|keyboard, bilingual controls, touch and resize tests|
|M09|M08|TODO|art, scripts|8 hero views, benchmark scenes and resource checks|
|M10|M09|TODO|workflows|root and subpath preview, CI, live smoke when authorized|
|M11|M10|TODO|docs, release|full regression, licenses, gate 27 and remote audit|
