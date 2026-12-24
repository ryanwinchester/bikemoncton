# Irishtown Nature Park (surveyed 24 December 2026)

Everything with numbers is in `irishtown.json`: 23 trail lines with heights and 114 stretches (both sides, both directions), 13 bridges, 15 plank walks, 33 shore stretches, 16 features, 23 picture spots with skylines, 22 map differences. Generator `src/irishtown.py` + `src/irishtown_geo.py` + `src/irishtown_stands.py`; raw notes `src/irishtown-notes.md`.

| Data file (docs/survey/src/) | Holds |
|---|---|
| `irishtown-assets.json` | 108 City park objects, gates, signs, car park outlines, park outline |
| `irishtown-trees.json` | 7,124 single trees along trails and shore: x, z, height, evergreen or leafy |
| `irishtown-stands.json` | stand map, 369 polygons: kind, height, cover |
| `irishtown-height-park.binz` | real ground for the park, 412 x 250 cells of 10 m |
| `irishtown-height-dam.binz` | dam and brook valley, 113 x 169 cells of 2.5 m |
| `irishtown-height-north.binz` | strip N of the map, 1702 x 170 cells of 10 m |
| `irishtown-extension.json` | grid details, OSM ways, areas, buildings, City brooks, ponds and wetlands N of the edge |

## Extent
City outline 842 ha in eight pieces. What visitors use: x -380 to 2530, z -8932 to -5288. The lake covers 100 ha at 46.1 m, with 9.8 km of shore. Its N end is at z -8115, 90 m beyond the present map.

## What makes it recognisable
A tea-brown, shallow lake in completely flat dark forest: a narrow winding arm from the dam, then a wide round basin. No hills, no houses. A dead-straight railway aisle through spruce that suddenly runs out onto the water. Low bright green belts of sweet gale and sedge in front of a dark spruce wall.

## Get these right first
1. **Lake outline and level.** The old outline is up to 56 m and more off; in the game the water stands 5.5 m too low. Use `lake.outline`, level 46.1 and the park heights.
2. **Causeway and red bridge** of the Bouctouche Line (1165,-6522): 18.9 x 3.9 m, rust red-brown steel rails under a heavy grey timber cap, pale planks, water 1 m below; grass and flowers on the bank.
3. **Dam and spillway** (708,-6212): timber bridge, concrete chute with rows of teeth, two falls, 9.5 m down to the brook. Fence only on the dry side.
4. **Shelter over the water** (774,-6190): 7.8 m square, two-tier pale grey-green pyramid roof on thin posts, four benches.
5. **Lawn at the dam** with grey boulders and two white pines of 27 m. Keep it open.
6. **Marsh boardwalk** on Malcolm's Way: 260 m, silver grey, three railed bridges, two lookouts with three benches each, 30 ha of open marsh. It lies N of the present map edge.
7. **The spruce aisle** of the Bouctouche Line and the red-brown or pale gravel of the main trails, 3 to 4 m wide (1.5 m in the game).
8. **Shore belts**: `lake.shore` says for each of 33 stretches how deep sedge and shrubs are before the trees start. Along the arm trees stand at the very edge; the basin has wide belts.
9. **Footpaths** with four broad planks side by side over wet moss, bridges over both Scout inlets.
10. **Lily fields**: round yellow-green patches of 5 to 12 m; boxes in `lake.lily_fields`.
11. **Old spruce grove** N of the marsh (0,-8280), 24 to 26 m high.
12. **High maple hall** on Spillway (1100,-6030), 22 m high.
13. **Map board** in a timber frame with an open gable; yellow name bars on posts; yellow-green panels; grey half gates.
14. **Washroom building**: dark red-brown and tan blocks, dark green hip roof.
15. **Hooked point** (2050,-7049) in front of the canoe landing.

## Bicycles
Gravel and asphalt: Dragonfly, Gerhardt, Bouctouche Line, Spillway, Spillway Access, Forêt Acadienne, Caledonia, Canoe, Ogilvie Brook between the car parks, Elmwood Trail. All others are footpaths. Lake round on gravel: 3.7 km.

## Best start
(1183,-6490) heading 328: red bridge 25 m ahead, water on both sides. Second: (700,-6214) heading 105 on the spillway bridge, shelter ahead.

## Heights
Real trail heights 34.9 (Ogilvie bridge) to 66.2 m (Malcolm's Way). The game's ground is 2 to 6 m too low S and W of the lake, up to 13 m at the worst place, and about right N of it. Dam, brook valley and causeway do not exist in it.

## How far the map must grow
North only: 1,700 m, 170 rows, new edge z -9725.25. Lake views end at a wooded rise at z -9490; the Elmwood Trail ends at z -8932 and looks up the road to about -9700. West and east need nothing. Old and new heights differ by -17 to +7 m along the seam: `heights.seam` in the extension file says how to fade.

## Changed lately
Red bridge 2019, Spillway Trail 2021, Forêt Acadienne and the middle of the Bouctouche Line 2023, its N part 2025, Dragonfly and Gerhardt autumn 2026. The 2015 marsh path is replaced by the boardwalk.

## Look, don't confuse
- The bridge with red rails is not the one at the dam: that one is grey timber.
- Pictures of a grassy marsh path are from before the boardwalk.
- The marsh pond W of the airfield is a second water, at 49 m, not part of the lake.

## Weak or not seen
- No ground picture of Hawk, Anguille, John Howard, Gerhardt, Forêt Acadienne, Caledonia, the new boardwalk, the inside of the shelter or the N car park. Their undergrowth follows the stand kind and species records.
- Hawk's line is +-10 m: the City drew it with 15 points and no photo shows it.
- Bridges `scout-1` and `howard-3` are hidden by trees; rails of the John Howard bridges not seen.
- Wishing well, beaver lodge and the memorial benches: place or look uncertain, see `features`.
- Dragonfly after the 2026 works: colour and width follow the works done on the other trails.
- Heights of rails, shelter, boards and buildings are by proportion. Trees: LiDAR of 2015 to 2018 plus 1.5 m; evergreen marks right for about four of five.
- eBird refused access; bird list from iNaturalist. No turtle is in those records. Mapillary and KartaView have nothing inside the park.

## Credits
City of Moncton (aerial photos 2026, park data, trails, water), GeoNB / Service New Brunswick (Open Government Licence - New Brunswick), © OpenStreetMap contributors (ODbL).


## Build
State 2026-12-24: built, ridden and checked.
- `tools/survey_hand/irishtown.py` reads the survey and writes `public/data/irishtown.binz` (98 KB: trails, decks, lake, brook, dam grid, stand raster, 7,124 trees) and `src/core/irishtown-map.js`. Run it again after a change to the survey; never edit those two by hand.
- `src/core/irishtown.js`: ground, water, trail beds, decks, stops (hooks fixIrishtown and fixIrishtownGround in core/data.js). `irishtown-woods.js`: what grows where. `irishtown-things.js`: benches, gates, stumps, lodge. `irishtown-life.js`: lilies, birds, boats (made near the park, freed far away).
- `src/buildings/landmarks-irishtown*.js`: bridges and boardwalks, dam with shelter and spillway, washrooms, signs. New ids: 9830000 (shelter) and up.
- Trail check (every 0.5 m, centre and both sides, 102,156 points): nothing solid except two crown brushes of 3 and 6 cm on the Elmwood trail; no step above 12 cm but the arm of the canoe gate (2231.5, -6721.4); never under water.
- Guessed: beaver lodge (1504.4, -6811.4); a pale stone slab seat for the wishing well (132.3, -7880.3); facing of signs and benches; rails of the John Howard and Vince bridges; join of the John Howard shore path at (1709, -7070); parked cars; more spruce along the Bouctouche Line than the photo marks; all animals and boats.
- Open: the marsh pond W of the airfield (427..1048, -7833..-7518, 49 m) is marsh, not open water; the beaver pond at (1900, -8215) is only a brook; wild roses at the spillway are left out; the far N shore from (2059, -6858), 1.3 to 1.5 km away, is very faint in the haze.
