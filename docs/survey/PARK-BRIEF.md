# Parks and attractions: what a surveyor brings home (adds to SURVEYOR.md)

The owner wants these places to be exceptional and accurate: somebody who goes there every week should know where they are from any spot on the path, and enjoy being there. Here the GROUNDS are the subject; buildings are only part of it.

1. Walk the place in your head, along every path, both ways. For each stretch (give start and end in game metres): surface and colour, width, edging, what is on the left and on the right, what you see ahead, what changes at the next bend. Name the 10-20 spots people take pictures at and describe the view from each.
2. Everything that stands: position in game metres, compass facing, size, material, hex colour, number. Lamps, benches, picnic tables, bins, signs and boards (plain wording), railings, fences, gates, bollards, planters, flags, sculptures, memorials, cannons, bandstands, shelters, docks, bridges, boardwalks, playground pieces by type and colour, slides and rides by shape, height and colour, pools with their outlines, animal enclosures with their fences, shelters and rocks.
3. Water: outline, level relative to the path, bank type (stone, reeds, lawn, sand, concrete), colour, fountains, islands, weirs.
4. Planting: kinds, sizes, spacing, rows or groups, flower beds with colours, open lawns that must STAY open, woods and their edge, hedges.
5. Levels: slopes, terraces, steps, dykes, hills, with heights estimated from steps, people or fences.
6. How it is used in summer: where people sit, where cars park, stalls, ducks and geese, boats, so the builder can place life.
7. What the map gets wrong or lacks: check public/data (areas, roads for paths, lines, points, buildings) against what you see and list every difference with coordinates (ids for the run-time additions are the builder's business).
8. The best starting point and direction for a rider, on a rideable surface, with the finest view.
9. The time of year is summer, a clear afternoon. Where there are several states over the years, use the newest and give its date.

Sources that work well: the operator's own site (maps, photo galleries, press kit), the city's park pages and master plans, landscape architects' and contractors' project pages, Tourism NB and Destination pages, Wikimedia Commons, Flickr pages that open without sign-in, news and drone films (stills viewed on the page), AllTrails and trail guides, geocaching and playground-review pages, public council documents, Mapillary and KartaView where a road passes. Not Google, Apple or Bing imagery, also not when embedded elsewhere. No people, no logos or mascots (describe them only as "plain substitute: shape, colour, size"), no copied pictures.

## Aerial photos you may use: GeoNB
Service New Brunswick orthophotos (0.15 m), Open Government Licence - New Brunswick. Viewer with a game-metre grid: `docs/survey/src/boardwalk-geonb.js` (instructions at its top).
View and measure only; copy no picture into the project. Name it in your sources, with the year the picture shows if you can tell.
The viewer's fit holds near Magnetic Hill. Elsewhere replace the constants in BOTH `toM` and `inv`, using
E = E0 + a*(x-cx) + b*(z-cz), N = N0 + c*(x-cx) + d*(z-cz) (max error 0.24 m within 1.2 km):

| place | cx, cz | E0 | N0 | a | b | c | d |
|---|---|---|---|---|---|---|---|
| Centennial | -3500, -100 | 2629648.0059 | 7455655.2077 | .999786 | .021153 | .021152 | -.999804 |
| Victoria | -890, -515 | 2632248.4863 | 7456125.8876 | .999714 | .021579 | .021577 | -.999799 |
| Riverfront downtown | 300, 0 | 2633449.3572 | 7455636.7850 | .999795 | .021773 | .021773 | -.999796 |
| Riverfront west | -1500, 900 | 2631669.0528 | 7454698.0394 | .999946 | .021477 | .021481 | -.999799 |
| Dieppe side | 2500, 800 | 2635666.6069 | 7454885.2462 | .999922 | .022130 | .022133 | -.999791 |
| Riverview side | -800, 3000 | 2632414.3531 | 7452613.5431 | 1.000287 | .021588 | .021599 | -.999796 |

## Newer aerial photos: City of Moncton (allowed for measuring)
The owner asked the City and reports that it agreed (23 December 2026): its aerial photos of 2020-2026 may be used to measure places for this game, with credit to the City. This replaces the earlier "look only" rule.
- Viewer: `docs/survey/src/boardwalk-aerial.js`. It covers the City of Moncton only, not Dieppe or Riverview.
- Prefer the newest year that shows the thing clearly; use GeoNB as a second check.
- Measure things that were `"placed": "by eye"` properly now, and mark them `"measured_from": "city <year>"`.
- Still no copies: no picture, tile or crop goes into the project or its textures.
- Name the City of Moncton and the year in your sources. The game and README will carry the credit.

## City park data: allowed
The owner reports (23 December 2026) that the City's yes also covers its park data: the `ParkAssets_gdb` service (benches, lamps, bins, flags and other park objects with exact points). Use its positions, kinds and wording, with credit to the City of Moncton. Extracted per park in `docs/survey/parkassets.json` (game metres) once the surveyor has written it. Leave out anything that isn't needed to place an object (asset numbers, maintenance notes, names of staff or donors).

## Newer GeoNB photos and heights (found 23 December 2026)
Same licence as above (Open Government Licence - New Brunswick), and they cover Riverview, Moncton and Dieppe: `NB_2024` and `NB_2022` (spring, 7.5 cm), `Imagery2025` (August-September 2025, 15 cm), LiDAR ground and surface heights at 1 m. Viewer: `docs/survey/src/riverview-park-geonb.js`; it fits the map within about 0.5 m (the first version, before 23:45 on 23 December, stretched north-south: do not use old copies).
