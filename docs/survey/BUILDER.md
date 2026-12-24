# Builder's brief (somebody else surveyed; you build)

Read first: docs/survey/ROAD-BRIEF.md ("Build" and "Working together"), docs/CONTRACT.md, docs/survey/TEAM.md, the head of src/buildings/spec.js, your survey (docs/survey/<slug>.json and .md), and two finished landmark files as the level wanted: src/buildings/landmark-monctonhigh.js, landmarks-stgeorge*.js or landmarks-schools.js. Helpers: stonework.js, landmarks.js, geom.js (Buf), fronts.js.

- Files you own: tools/survey_hand/<slug>.py, src/buildings/landmarks-<slug>.js (split in several files if long), src/core/<slug>.js. Everything else is shared: one-line hooks only, under the lock.
- What the survey calls defining is modelled by hand: true massing, storeys, window rhythm counted, materials, entrances, roof edge, plain-lettered signs. onWall() takes ABSOLUTE heights. Keep each under about 25k triangles (most need 2-8k).
- If the survey is thin on something that matters, look it up yourself (web search, page pictures in your own browser tab; never Google, Apple or Bing imagery) rather than guess.
- Grounds count as much as walls: paths, paving, lawns, lamps, trees, flags, sculptures, benches, parking, signs, on the right side.
- Work in passes and leave the tree building after each: (1) the 5-8 things people recognise first, (2) the other defining buildings, (3) grounds and road facts, (4) ordinary buildings, (5) corrections from your own pictures.
- LOOK at every picture you take and compare it with the survey, point by point. Typical faults to hunt: floating or sunken walls, doors above ground, doubled walls, windows cut by corners, signs mirrored or inside walls, trees through roofs, cars on lawns, paths that end in nothing, z-fighting.
- The page builds the ground in a background thread from the same code (src/terrain/worker.js runs core/data.js again), so road and ground facts must come from data.js hooks only, never from the page.
- public/terrain/far.binz and floors.binz are worked out ahead of time and are out of date the moment you change roads, lots, water or footprints. The game then warns and does the sums itself: ignore the warning, the coordinator runs tools/bake.py before publishing. Don't run it yourself.
- Two processor cores for everybody. Screenshots go through the queue in tools/shot.mjs; batch 4-6 views a run. If the dev server on :5199 does not answer, start it: `cd /home/claude/game && (NO_HMR=1 setsid npx vite --port 5199 --strictPort >/tmp/vite.log 2>&1 &)`.
- No logos, mascots, brand lettering, real people. No notes that tie a house to a person. Never git, never publish.
- Finish with one line in docs/BUILD-LOG.md and a report of at most 15 lines: what is recognisable now, what was guessed, known flaws, and SIX good camera positions as tools/shot.mjs JSON.

## The lock (several builders at once)
Use `bash tools/lock.sh take <slug> && ( ...edit shared files, build, load the game once... ); bash tools/lock.sh free <slug>`; `bash tools/lock.sh who` shows the holder. `take` waits up to 100 s and then says BUSY: do something in your own files and try again. If `take` fails, NOTHING after it may run: always join with `&&`. Never remove a lock that isn't yours (no `rm -rf`, no `rmdir /tmp/build.lock`). If one has stood for more than 20 minutes, tell the coordinator. Re-read a shared file right before you edit it, and change it with small replacements, never by writing back an older copy.

## Memory: one browser at a time
All work shares 8 GB. At 18:18 two test browsers ran at once and one was killed. Every browser start goes through the queue: tools/shot.mjs does it itself, anything else needs `flock -o -w 1500 /tmp/shot.lock timeout N ...`. Close the browser at the end of the script. If your run ends with "killed" or an empty picture, it is probably this: run it again, don't look for a bug first.
