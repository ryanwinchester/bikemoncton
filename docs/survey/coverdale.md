# Coverdale Road (Riverview), x -373 to -9416, about 10 km

69 buildings with an entry (24 new, 45 corrected or refined against `riverview.json`), 196 more measured from above only (`street.from_above`: ridge height, storeys, roof colour, house number). Where this file and `riverview.json` differ, this one is newer. Raw notes: `src/coverdale-notes.md`; heights and sizes of every footprint: `src/coverdale-measured.json`; to rebuild: `python3 docs/survey/src/coverdale.py`.

## Sources and how far they reach
- GeoNB photos of May 2024 (7.5 cm) and Aug-Sept 2025 (15 cm), LiDAR heights 2017, house numbers: the whole road.
- Drone film of 11 July 2026 (YouTube YFQMyQfnq4M, 3:04-5:40 and 8:30-9:20): Findlay Boulevard to the bridge, summer colours. Best source for the core.
- KartaView 2017-2019: x -3230 to -390. W of there no street picture exists, so walls are unknown except numbers 771, 939, 1169 and 1174 (listing photos).
- First close-ups of the 2024 and 2025 photos were stretched north-south; all positions taken from them were measured again after the fix.

## The big correction: three lanes, not four
A road diet before 2020 left one lane each way, a left-turn lane between, and painted bicycle strips along both kerbs from Gunningsville to the pizza house and again from x -2385 W. The game still draws 2 + 2 lanes and, further W, two lanes into town. Asphalt width stays 14.4 m. Real four-lane pieces: x -480..-570, -1640..-1905, the overpass, -2160..-2385. W of Trites Road the bicycle strips are parted from the lane by two white lines with slanting bars. Offsets of every line are in `street.cross_section`.

## What makes each stretch recognisable
- **-430..-745** black sign beam; white houses and one dark barn-roofed house on the bank S; the brick house with half-timbered bay; open lawn and river N.
- **-745..-1230** grey sign beam at -750; The Tides, black with white frames, and its new zebra at -880; orange-tan brick flats; Dairy Queen's red roof; Irving canopy, now dark blue and magenta.
- **-1230..-1560** the old houses used as shops: white 354, white 342 with red-brown roof, Homestead (pink-red roof), Steve's (olive walls, black roof), Kwong's (green cottage, red roof, red chimney), Chocolate River Station.
- **-1560..-1905** Wonder Auto dark green, McDonald's, BMO blue corner, Superstore with its long brown roof slope and two cream gables.
- **-2160..-2650** empty former Kent, Canadian Tire canopy, brown-shingled church, turquoise-green roofs of Coverdale Square, school.
- **-2650..-3260** navy house 700, Lions hall, Grass Home, flats 712, 727 and 747, power mast, red pyramid roof of 754.
- **-3260..-4250** bungalows with driveways, identical twin houses, 771 in honey and charcoal, Parkland behind its oval drive, red-roofed farmhouses 834 and 866, then the open marsh.
- **-4250..-9416** country road: house lots, mini-home parks, petrol station, cemetery, the former church, the dairy farm with its red and white striped silo dome, creek bridge with brown water, hay fields.

## Wrong until now
- Kwong's is the green cottage 658461405, not the brick building 658461404.
- 672778272 is dark brown with a barn roof; the white house with black shutters is 658461439.
- 658461450 / 658461451 were mixed up, and 658461458 was described as another house.
- 332980803 has a red band now, not blue. 139540473 is a rebuilt shop block. 673260334 is a twin house, not a nursery shed.
- Grey sign beam stands at x -750, not -860. No sidewalk on the N side between x -1250 and -1433.
- Gone: 658461440, 658461426, 658461413, 658461451, 674007616, 673260604, 673260631 (`street.gone`).
- Missing in the map: Grass Home (705), flats 727 and 771, building site 775 (`street.missing_in_map`, with outlines).

## Not seen or not certain
- Walls W of x -3230. Storeys there come from roof heights and are too high on slopes.
- Walls of Grass Home, 774, 779, both parts of the petrol station 1017.
- New signals at Trites Road (being built in October 2025); finished look of 775; the diner's road sign in 2026.
- 656311681: older entry says three storeys, LiDAR says 6.9 m. Look at it before building.
- Shop names W of Findlay are from 2017 unless the entry says otherwise. No bus stop could be identified.
- Hex colours are by eye; the July 2026 film is evening light, so walls may be a little brighter in the sun.

## Build (24 December 2026)
Done: all passes. Files: `src/core/coverdale.js` (road moved between its measured kerbs, lane paint from tables, kerbs, traffic lanes), `src/core/coverdale-map.js` (gone and new buildings, lots, drives, rails, planting, land cover), `tools/survey_hand/coverdale.py` (28 described buildings, 225 houses from roof heights, signs, crossing arms), `src/buildings/landmarks-coverdale*.js` (old houses, shops, 705, 727, 771, 754, Superstore, Homestead, dairy farm).
- `EDGE` in coverdale.js is read by coverdale.py too: keep it plain numbers.
- The road's ways are cut into 10 m pieces with ids -9815000 down; `r.np` tells terrain/net.js how many solved heights each piece had before the move. Run-time ids: buildings 9810000-2 and 9810010-13, ways 9815000+, areas and lines 9815100+.
- 656311681 is built with two storeys (LiDAR 6.9 m), the three-storey block is its neighbour 673260575.
- Guessed: walls of 705, 774, 779, of all houses W of x -3230 but five, and of 1017; the PHARMACY gable of the Superstore; sizes and places of signs; 775 left out; Trites Road signals in the usual grey-post look.
