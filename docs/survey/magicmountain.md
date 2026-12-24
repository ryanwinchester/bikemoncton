# Magic Mountain (SplashZone, FunZone, GolfZone)

Everything is in `magicmountain.json` (written by `src/magicmountain.py`; golf outlines in `src/magicmountain-golf.json`). `buildings` = OSM footprints, `street` = new buildings, slides, pools, rides, golf, grounds, levels, walk, views, skyline, map errors.

Positions: GeoNB aerial 2020, slide lines checked by drawing them back on it (within about 0.5 m). Heights: GeoNB LiDAR building tops and grounds (2017); the slides from a camera fitted to the operator's 2021 drone photo with those heights (error 0.4-1 m). Looks: operator's gallery 2021-2025, Commons 2007, Flickr 2007-2015, KartaView 2017. Changes since 2020 were looked up in the City aerials of 2024 and 2026 (looked at, not measured; marked "by eye").

## Biggest findings
1. **The hill is missing in the game's height data.** The slides start on a man-made grass mound 14 m above the pool deck. The game is 6-8 m too low there and 1.5-2.5 m too high at the gate. Use `levels.targets_xz_h` and `levels.contour_90` first, or nothing else will look right.
2. **The pirate golf no longer exists.** Since 2021: four mining-town courses in green, orange, brown and blue carpet, a Western-front golf house with a green roof, and a round-boat pool.
3. **No Ferris wheel, roller coaster, dragon, Viking ship, Puckerbrush Kreek or Vortex** in any source from 2007 to 2026. Don't build them.
4. **The centre of the park is a white paddle steamer**, 52 m long, standing in the lazy river. It is the entrance building.

## Get these right first
1. Kamikaze: dark blue frame tower on the hill crest, top at 108.3 (27 m above the gate), one narrow strip in blue and yellow sections, near-vertical, 72 m of flat run-out beside the red-orange and yellow two-lane ProRacer.
2. Four ring and S-bend slides side by side down the hill into one blue pool, N to S: blue tube, yellow (two rings), red, turquoise. Tornado ends in blue and yellow bands.
3. Orange tower with a teal and purple figure-of-eight tube and a pale green drop tube.
4. The ship: white, blue foot band, yellow half-wheel arch on both sides, two black funnels with gold crowns, light-blue awnings and stair roof.
5. Wave pool with the blue arch and yellow half sun over the deep end, two blues, cream beach.
6. Dark green ARTIFICIAL turf covered with hundreds of white loungers; blue and cream striped tents; blue and yellow umbrellas and sails.
7. Pale grey rock sign with the fat yellow-orange letters, cream ticket houses with mauve-grey roofs, three purple maples.
8. Golf house with three stepped false fronts, bright green roofs, blue boat pool with green striped boats, four carpet colours on grey stones.
9. Rides on the slope: cream and gold swing tower with a red and white cone, blue and cream carousel, orange and blue drop tower with lit faces (new after 2022), lime green Scrambler, tree-house tower.
10. Pink splash pad with blue hoops and an orange and yellow sail roof.

## Best starting point
(-8300,-5700) facing 280, on the driveway asphalt. The ten best views are in `views`; the first is up the two flumes from (-8506,-5684), yaw 291.

## The skyline
From the car park, left to right: striped tents, blue pyramid roof, blue tower, orange tower lower in front, funnels, swing tower, drop tower, winery cupola on the ridge. From Mountain Road the tower top is only about 4.5 degrees up and mostly behind trees; by calculation the clearest line is from about (-8568,-5237) looking north. I found no photograph from there, so this is worked out, not seen.

## Sure and not sure
- High: slides, pools, buildings, rides (except the drop tower), turf, tents, colours, ground heights at buildings.
- Medium: ground heights at pools and paths (about 0.7 m), golf hole positions (0.5-1 m), drop tower height (12.5 m from one photo), which of the two small children's slides has which name.
- Measured since on the City aerial of 2026 (credit: City of Moncton): all golf holes, water tower, mine front, mill, drop tower, big umbrellas, sails; see `street.measured_2026`.
- Not seen: lifeguard chair spots, bins, small boards, W side of the ship after 2007, insides apart from the two ride halls.
- GeoNB offers a 2025 LiDAR tile (20 points per m2, open licence) that would settle all heights. It is a large download, so it needs the owner's yes.
