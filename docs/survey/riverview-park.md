# Riverfront Park and Riverfront Trail, Riverview

Everything with numbers is in `riverview-park.json`: 19 stretches, 13 side paths, 40 features, 379 trees, bank lines, real heights, 16 picture spots, 25 map differences. Script `src/riverview-park.py`, raw measurements `src/riverview-park-measured.json`.

## Extent
One strip between Coverdale Road and the river, from the causeway bridge ramp (-2126,2543) to Gunningsville Bridge (-407,1607): 2.05 km. The heart is Riverfront Park at Pine Glen Road (x -1435 to -1238), with the play park (x -690 to -500) as a second centre. The Town's trail (5.2 km) goes on E of the bridge beside Hillsborough Road, over the marsh dyke to Outhouse Point and Point Park. There is no riverfront park W of the causeway.

## What makes it recognisable
A light grey crushed-stone path beside a wide brown river, green marsh opposite, the long rust-brown bridge always in view. Going E: a big round grass hill, a birch wood, the station with its red roof edges and bear mural, a red-brown boardwalk, the white gazebo with the red roof, a toy lighthouse, a long row of boulders with black pines, a covered bridge with a red roof, red play arches, a carved stone in front of a dark hedge.

## Get these right first
1. Gazebo (284161673) at (-1372,2222.5): octagon 13 m, red metal roof, 7.2 m high, white posts, grey-blue rail.
2. Covered bridge (284161327) at (-754,1876): grey boards, HIGGS BROOK board, yellow plate 6-6, red roof since 2025, timber deck on the river side.
3. Boardwalk at the station: real outline with four bays, posts with mesh, red-brown planks with a pale wave line (2026).
4. Little lighthouse (658469752, tagged toilets on the map) at (-1337,2205): white, tapered, dark red dormers and gallery rail.
5. The river edge: no rail outside the boardwalk. Boulders x -1322 to -1057, clipped hedges E of that.
6. Pine rows: dark, wide, leaning, x -1240 to -1060 and -845 to -680.
7. Play park: two framed areas, red and silver arches, red tube slide, blue and green exercise machines.
8. Third Wave stone at (-512,1725) with sandstone lumps and the high curved hedge.
9. The hill in the W park: 13.9 m real height, 4.9 m above the lower way, open.
10. Garden way (-2045,2527) to (-1961,2573), missing on the map, with long beds.

## Heights
Real trail height 7.7 to 10.6 m, turf edge 6.8 to 7.4, lowest water 0.8 in the W and -0.7 near the bridge. The game's ground is 1.5 to 3.5 m lower along the trail and flat at 6.0 from x -690 to 200. Trail height minus 2.1 m fits the game's water at 2.6.

## Best start
(-1438,2261.6) heading 62: river on the left, pergola and red gazebo ahead, bridge on the horizon.

## What the map gets wrong
Trail lines are 0.5 to 2 m off in most places; the upper way through the wood is 3 to 5 m too far N. The boardwalk is 1.5 m wide on the map and really 2.8 to 8 m. The garden way, garden shelter, pergola and huts are missing. The playground is a single point. Lawn E of x -1475 has no area.

## New and important for everybody
The public GeoNB Map Viewer has newer photos that cover Riverview, Moncton and Dieppe: spring 2022 and 2024 (7.5 cm), August and September 2025 (15 cm), and 1 m LiDAR heights. Viewer: `src/riverview-park-geonb.js`. They fit the map within 0.5 m; the older viewers sit about 1 m to the N and W.

## Weak or not seen
- Not seen from the ground: garden way, hill top, the 2025 deck at the covered bridge, bank lookout at (-1408,2229), rebuilt boardwalk close up, lay-by at x -48 to 48, everything E of x 700.
- Captain's sign: seen in 2021 and 2022; the 2024 and 2025 air photos show only a small object there. It may be gone.
- Heights of the lighthouse, stone, signs and play pieces are by proportion.
- Trees: LiDAR of about 2016, checked against 2024 and 2025. Add 1 to 2 m of growth; the young row on the ramp is only half listed; a few evergreen or leafy marks may be wrong.
- The flower garden at (-1963,2441) is very likely the David Williams garden; the name was not read on site.
- No trail lamps, dock, flagpoles or splash pad found. The outhouse was gone in 2025.
- The Town's website refused scripted reading after a few pages (flood protection), so its community garden page and site search were not read there; its documents were read through the web reader. The playground, washroom and parking symbols on the 2023 street map were not seen.
- Boardwalk contract: about $560,000, approved September 2025 (newspaper summary). The drawings are not public.
- No public map service of the Town itself was found. The regional commission's Riverview zoning map (nbse.maps.arcgis.com) has no open licence; nothing was taken.

# Build (24 December 2026, done)
Code: `src/core/riverview-park.js` (lines, levels, bank, decks), `-track.js` (distance to a line), `-ring.js` (ring, steps, tunnel at the bridge), `-map.js` (ways, areas, planting, spots), `-things.js` (furniture shapes), `-survey.js` (tables, written by `tools/survey_hand/riverview-park.py`); models in `src/buildings/landmarks-riverview-park*.js`. Ids: buildings 9820000-3, areas and lines 9825000+, ways 9825500+.
- Heights: real height plus `OFFK`, which runs from -0.15 to -1.8 m instead of a flat -2.1: with 2.1 the way would lie 2 m under the game's Coverdale Road only 4 m from its kerb. The trail lies 3.6 m or more above the water in the park, 3.0 on the marsh dyke and 2.35 under the bridge.
- Bank from the measured turf and low-water lines. West of the wood the low-water line is moved out so that the mud shelf shows. The marsh dyke's surroundings came down from up to 11.5 m to 5 m; the ground rises again to the houses 25 to 95 m south of the dyke.
- The path dips to 4.95 m under Gunningsville Bridge, whose deck lies low in the game.
- The bridge walk no longer has its own low footbridge: it climbs from the top of the ring onto the bridge's sidewalk. The tunnel is ridden through `d.under` (terrain/index.js); `d.hole` leaves its mouths open (terrain/mesh.js).
- Moved on purpose: pergola 1.3 m away from the way (its posts would stand on the gravel), tables and chairs on the boardwalk towards rail and hut, some boulders, hedges and trees that stood within the way.
- Guessed: exact shape of the bear picture, hut, kiosk, tunnel mouths and steps; tables after the 2026 rebuild; which shrubs stand in the beds; levels at the ring. The captain's sign is kept although it may be gone. The outhouse is left out.
- Bicycle cannot be pedalled up the steps or beyond 30 % (down works).
