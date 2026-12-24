# Centennial Park (with Jones Lake as second priority)

All positions, colours and pieces are in centennial.json (`street`). This page says what matters and in which order. Season to build: a clear afternoon in summer 2026. Main sources: City of Moncton aerial photos 2024/2026 (measured, credit the City), three films of June to August 2026 shot on foot and by bike, a 2014 drone film, the pool and bridge builders' pages, City open data (trails, contours). Raw notes: src/centennial-notes.md; measured modules: src/centennial_bowl.py, src/centennial_areas.py; generator: src/centennial.py.

## What somebody who goes there every week will miss at once
1. **The lake lies in a bowl.** Shore path 11 m, car park 18-19 m, playground 20 m, picnic grounds 18 m, W gate 20.5 m, lodge 22.5 m, Firebreak 24-25 m above sea level. The game is flat (13.0-15.6 m). Without the slopes the stairs, the ramp and the sledding hill make no sense. `levels` has 27 heights from the City's 1 m contours.
2. **The island.** One narrow island 240 m long runs down the middle of the lake with 12 groups of dark spruces 10-14 m high. No bridge to it. The map has the trees but not the land.
3. **The old beach is gone.** The S-shaped pool, the sand, its fence, the beach house and the basketball court by the creek were removed in 2021. In their place: the lower bowl, an unmown meadow with a grey 3.6 m loop, two half-round seat walls, a dry stream of pale boulders, painted picnic tables and a mown sledding hill.
4. **The new pool** is on the higher ground by the W gate: big pale deck, bright blue water, finger wall, pool house with one strong blue end wall and solar roof.
5. **Red-brown ground.** Every trail and lane that is not Colvert is crushed red-brown asphalt or gravel (#8f7468 in sun, #6b5348 in shade). Only Colvert, the ramps and car parks are grey.

## Build in this order
1. Levels and lake with island, shore bushes, brown mirror water.
2. Colvert all round: path, verge, flowers, bank woods, S wall of squared stone with the red-brown rail fence, weir box, NW fence, E stairs.
3. Bridge: 15 x 3 m slate-grey arched truss between four granite blocks with a black reed drawing; willows on the W side; boulder banks.
4. Plaza: tan pavers, square shelter with a two-tier dark roof and red-brown ceiling, reed-pattern benches, pale rail, row of dark red barberries, mallards.
5. Lower bowl with loops, seat walls, dry stream, tables, sledding hill; ramp road with the string of bulbs; accessible ramp in the pines.
6. Monuments: jet silver with red wing ends, tip tanks and tailplane, nose bearing 121; white anchor; 14 flags in two groups; pale olive tank; the LOCOMOTIVE in its open shed; annuals bed.
7. Splash pad: little ring road with white dashes, four sand-coloured petals, yellow bucket in a red tower, 24 toy cars, light blue roofs.
8. Main playground: three blue-roofed towers on plum rubber, red slides; swings; arch climber in sand under a big maple; blue-roofed stage with the event sign.
9. Rotary ground: open maples, 16 tables, two green-roofed shelters, stairs, natural playground (logs, sand, mound with a teal double slide under a picket fence); lodge in dark green boards with a red-brown roof.
10. Forest trails: slim dark trunks close together, bare below, closed above, light flecks on the red path; four timber bridges, the S-curved boardwalk on Lynx being the finest; marsh ponds with cattails.

## Corrections to the St. George round
- 297301148 is **not a log pavilion**: it is the shed of steam engine 5270 (24.9 x 6.3 m, grey shingle gable, two railed vents, iron fence).
- Jet: centre [-2764.1,344.8], was 13 m too far E and turned 47 degrees wrong; repainted in autumn 2024.
- Tank at [-2720.7,326.7], gun to the W; it stood at x -2733. Anchor at [-2744.4,334.2], white; it stood black at x -2720.

## Look, don't confuse
- The long wooden footbridge, the black swans and the barn in the Commons category "Centennial Park (Moncton)" are from the Magnetic Hill area.
- The golden log lodge with a green roof on the rental site is Mapleton, not the Rotary Lodge.
- Pictures before 2021 show the old black timber bridge, the white canteen barn, the beach and the TreeGO sign: all gone.

## Not there
Fountain, boats, docks on the park lake, disc golf (no trace in any source), skate plaza (planned in 2021, not built by spring 2026), TreeGO (closed 2024). Leave them out.

## The best views and rides
Ten views with position and direction are in `views`; the best is the S wall [-2850,368] looking N (350). **Start the rider at [-2857,370], direction 75**, on Colvert with the lake on the left: once round is 0.95 km. The long loop by Firebreak, Martre, the bowl, the Rotary ground and the monuments is about 3.2 km.

## Jones Lake (second priority)
Measured: E lookout deck, N shore pad with shelter, E lawn (keep open), spruce groups, wooded rim. The path on the map is right. Seen at eye level only in four old photos: low confidence for furniture and planting.

## Weak or unseen
- Camp cabins and hall walls, washroom walls by the playground, the field houses from close up, dog park fences and gates, the sign at the W gate, the small trails Hibou, Renard, Lapin.
- Heights of buildings, trees and play pieces are by proportion. The climbing tower's 11 m is by eye.
- Which end of the locomotive points to St. George Boulevard is not certain (probably the smokebox).
- Table and bench positions are those of spring 2024 (coloured tables, splash pad cars) and 2026 (the rest); loose tables move every year.
- Water changes: dark brown mirror in June 2026, opaque red-brown in August 2026. Build the dark mirror.
- Exact points of the City's 415 park objects here (66 benches, 132 tables, 67 bins ...) are in docs/survey/parkassets.json; use them for placement, except the points marked `doubt`.
