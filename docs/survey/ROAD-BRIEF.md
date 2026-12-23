# One road, start to finish (December 2026 round)

You do both halves for ONE road: survey it, then build it into the game, the way Mountain Road was done (docs/survey/mountain.json, mountain.md, tools/survey_hand/mountain.py, src/core/mountain.js). Working copy: /home/claude/game. Read first: docs/survey/HOWTO.md (sources, browser recipes, tools), docs/survey/TEAM.md (locks), docs/CONTRACT.md, the head of src/buildings/spec.js (the vocabulary for a building).

## Survey
- Sources: KartaView, Mapillary, Wikimedia, historicplaces.ca, city and company pages, builders' and architects' pages, listings. NOT Google, Apple or Bing imagery. Use your OWN browser tab and pass its tabId every time; other surveyors share the browser. No sign-ins. Copy no pictures into the project.
- Cover the whole road inside greater Moncton. Priority: (1) buildings people know the road by: schools, churches, malls, big stores, civic buildings, corner buildings at main crossings; (2) everything seen in open imagery; (3) the road itself: lanes, centre line, medians, kerbs, sidewalks and which SIDE each thing is on (poles, lamps, fences, hedges, trees, sidewalks). Work out compass sides from positions, twice; a wrong-side fence was reported by the owner.
- For a well-known building with no street imagery, search the web for photos (architect, contractor, supplier, heritage register, news) before giving up.
- Write docs/survey/<slug>.json + .md in the usual format. If docs/survey already has the road (elmwood, edward) extend and correct it.

## Build
- Ordinary buildings: entries in tools/survey_hand/<slug>.py, then `python3 tools/survey-build.py`. Unseen houses get the street's statistics, never invented specifics.
- Never leave a shop as a warehouse: a shop needs a real entrance, windows and its name. The generic big-box look (blank wall with roller doors) is wrong for stores; give each big store its true massing, colours and entrance.
- The 3-8 buildings that define the road: model by hand as landmarks in a NEW file src/buildings/landmarks-<slug>.js, imported and spread into LANDMARKS in landmarks.js (one line each). Good examples of the level wanted: landmark-alma.js, landmark-monctonhigh.js, landmark-maryshome.js, landmarks-schools.js; helpers in stonework.js and landmarks.js. onWall() takes ABSOLUTE heights: add fy.
- Road facts (widths, lanes, medians, which side) go through src/core/<slug>.js called from data.js next to fixMountain, or survey-roads.js. Lawns that must stay open: see mow() in src/core/northwest.js.
- Leave alone: anything already hand-modelled (search landmarks*.js and survey_hand for the id), Main Street's planned section, files other areas own.
- No logos, mascots or brand lettering: plain lettering with the real name, plain colours. No real people.
- Performance: keep each finished view under about 460 draws and 2.4M triangles; landmarks are always loaded, so stay under about 25k triangles each.

## Working together
- Shared edits (landmarks.js, data.js, index.js, survey-build.py runs, survey.json) only while holding `mkdir /tmp/build.lock`; hold it for seconds, not minutes; rmdir after. Re-read a shared file right before editing; change only your lines; never overwrite a whole shared file from an old copy.
- The tree must build at every moment you release the lock (`npx vite build --outDir /tmp/chk-<slug>` if in doubt). The coordinator publishes from this tree at any time.
- Screenshots: `node tools/shot.mjs shots/<slug>-NAME '{...}' ...` (queue is automatic; two CPU cores for everybody: batch several views per run, use --mods=terrain,buildings for close-ups, aim for no more than about 12 runs in total). Dev server on :5199, never stop it. LOOK at your pictures and compare them with the photographs; fix what is off before finishing.
- Never run git, never publish.
- When finished, append one line to docs/BUILD-LOG.md: `2026-12-22 ROAD <slug> done: ...` and hand back a report of at most 15 lines: what is recognisable now, what was guessed or unseen, known flaws, two good camera positions.
