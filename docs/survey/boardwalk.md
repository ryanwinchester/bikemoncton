# The Boardwalk at Magnetic Hill (2800 Mountain Road)

Everything outdoors is in `boardwalk.json` under `street` (positions, sizes, colours, date, confidence); buildings under `buildings`. Positions are read from the GeoNB orthophoto of summer 2020 (Open Government Licence) and check within about 1 m against the domes and the shop. Things newer than 2020 are marked `"placed": "by eye"`. Looks come from a drone film of September 2024, visitor films published in 2022, August 2025 and September 2026, the operator's site, and street pictures of 2017. The City's 2026 aerial was looked at for what still stands; parts of the kart track under tree shadow were read from it (marked).

**Builder's note, 23 December 2026:** with the City's permission (reported by the owner) the kart track, tyre lines, pits, plaza, flower box, play corner, bumper-car floor, pool, pool walk, dock, pond fence, golf greens and paths and the turn of each hut were measured again on the City of Moncton aerial photo of 2026; these entries say `"measured_from": "city 2026"` and replace the by-eye values. Differences found: the flower box stands between an open plank walk (2.4 m, car park side) and the rail; the pool is 11.8 m across, with a plank ring on its west half only; no yellow edge line crosses the pits; the tyres lie flat on most bends and stand half sunk on the straights. Still by eye: fountain, benches, flags, parked cars, rules board. No picture was copied.

## What makes it recognisable
From the road: two big domes, one clear and one white, behind a cluster of small six-sided huts in red, yellow, blue and teal with pale roofs; a red-roofed shop with wavy brown boards; the round-topped black-and-white-checked sign; a gravel lot full of cars; red and blue tent roofs over a grey timber deck edged with yellow marigolds. To the left a real little race track with old tyres along every bend. To the right a castle on the mini golf, and a dark pond with a fountain and coloured pedal boats.

## Get these right first
1. **Two domes**, 11.6-11.8 m across, top about 7.3 m, small vent box on top. Clear one (-8616.6,-5199.6): triangles, white joints, plants inside. White one (-8615.1,-5179.6).
2. **Nine six-sided huts** (plus the store hut in the field): pale pyramid roofs, each its own colour. The map puts them 3 m too far north; use `true_centre`.
3. **Kart track**: closed centre line in the json, 7 m wide, pinkish asphalt, yellow edge lines, white dashes, half-sunk tyres. Rideable, 338 m round, anticlockwise.
4. **Arched sign** (-8559.5,-5218.3) and **billboard** (-8609,-5253).
5. **Red-roofed shop** 656303677: gable, porch to the south-east. The present spec has a hip roof and pale walls.
6. **Deck** with bumper-car floor, blue and red canopies, sand box with yellow toy diggers, flower box along the car park.
7. **Bumper-boat pool** (-8579.2,-5176.2), turquoise, with the two-storey grey timber stand and its pale blue roof between it and the karts.
8. **Batting cage** 673256427: open netting on pipes, pale floor. Never a building.
9. **Pond** with fountain, dock and pedal boats at the NORTH end, timber fence all round.
10. **Mini golf**: lanes in the json, castle white-blue with blue merlons, coloured flags.
11. **Driving range**: green mats, blue dividers along (-8699.5,-5226.2) to (-8652,-5158.3); field open, one spruce in it.

## Walk it (west to east)
- **West entrance** (-8642,-5291): gravel, split-rail fence and brick-and-white house on the right, grass tongue on the left. Ahead the range huts and the open field.
- **Range path** (-8700,-5232) to (-8661,-5170): gravel, 5 m; mats and dividers on the right, white benches, fence and pond on the left; ahead the wood and the white trailers.
- **Golf walk** (-8639,-5250) to (-8604,-5220): pale planks, 1.7 m; parked cars on the left, greens and castle on the right; ahead the maple, the red hut, the clear dome.
- **Link walk** round the north of the clear dome to the blue golf hut; the court with chess and tables lies between the domes.
- **Curved walk** (-8605,-5207) to (-8590,-5182): planks, 3 m, rails; bumper cars on the left, lawn, water-balloon nets on the right; ahead pool, stand and cage.
- **Car park** to the **east entrance** (-8530,-5197): deck and flowers, blue and teal huts, then the track fence, all on the right when riding out; shop and sign on the left.

## Best views and start
Start (-8549,-5194.5) facing 279. The eight views with positions and directions are in `street.views`.

## What the game gets wrong now
See `street.map_differences`. In short: huts shifted, cage as a building, hip roof on the shop, one thin driveway instead of a wide gravel lot, and no track, deck, pool, dock, fence or range. The height map also slopes the pond, which has to be level.

## Newest date for each thing
2026: domes, huts, shop roof, sign, billboard, canopies, boats, karts, stand, castle, pond fence, fountain, tees, trailers. 2025: chess, toy cars, water-balloon nets. 2024: dock layout, golf props, store hut. 2022: price roundels, close look at the nets. 2017: A-frame boards on the verge (optional).

## Not there
No drive-in screen was found in any picture or on the operator's site; the big field is a golf driving range. Also none of: jumping pillow, climbing wall, bungee, axe throwing, campground. The big tube climbing frame of 2017-2020 is gone.

## Not seen or uncertain
- The shop's present use and gable sign; what the white dome holds; inside the huts.
- Hole numbers on site: 19 greens counted, the operator says 18.
- Heights are estimates from street pictures and shadows, good to about 0.5 m (domes 1 m). Which hut sells what: medium.
- The pond's true level and the bank on its south-east side: medium.
- Colours by eye.
