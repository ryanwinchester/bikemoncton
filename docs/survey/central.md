# Central Moncton side streets

210 entries (147 high, 56 medium, 7 low confidence) in `central.json`; every entry has `street`, `front` (compass side of the street wall), colours, roof, source and date. Widths, poles, trees and house shares are under `street`. Source scripts: `src/central.py`, `src/central2.py`.
Street pictures are from April 2017 to November 2019 (January 2019 with snow); heritage register photos 2004-2006; construction photos, aerials and listings 2021-2026. Colours by eye. Distances from the kerb and road widths by proportion.

## Wrong in the game or the map now
1. **The wave roof is on the wrong building.** It belongs to the former library, 559772679 (x -472, z -54). 559772678 at Gordon Street is a hall with a steep pale metal roof and a small square tower. The earlier note in downtown-side.json was mistaken.
2. **Peters House (35 Highfield) is missing.** The map has only a big oblong, 906173861, marked as a six-storey site. The red brick mansion with the beehive turret was still for lease in 2026. An estimated footprint is in the entry (`osm: null`). Drop or cut back the oblong.
3. **999594528 is the Hilton Garden Inn** (four storeys, colour blocks), no longer the V Hotel.
4. **560099443 (86 Weldon) was demolished in summer 2026**: fenced empty lot. Known from a forum post only.
5. **Police headquarters on Albert Street** (finished 2026) has no footprint in the map. Looks in `street["Albert Street"]`; position about (-690, 735), good to 40 m.

## Lutz Street
Mountain Road to the railway seen house by house. Gabled wooden houses 5-7 m from the kerb, porches, no garages, almost no trees; the cathedral tower closes the view south. Main pole line with lamps WEST, low poles EAST. Get right first: the lavish mix of white houses with a few strong ones: mustard yellow corner house at Woodman Lane (561022901), mint porch (561022920), dark shingled three-storey (553355444), red-and-white corner at Park Street (561022868), gambrel (561022897). Yellow line only from St. George south. Not seen: north of Mountain Road, south of Main.

## Botsford Street
St. George to Wheeler Boulevard seen in both directions. Landmarks in order: yellow mansard house at Alma (553355491), dark grey theatre with the orange portal (553355496), the row purple / pale yellow / burnt orange / red-roofed white / sage green on the east side, the worn brick Passage building (553292220), Speedy Glass, the long blind bakery wall (502764700), **Brown Holder Building** (553292089), **stone fire station with its clock tower** (477156308). Lamps: EAST side up to Alma, WEST side from Mountain Road to the fire station, then steel lamps EAST. Main to St. George not driven: only Rand House, 72 and 86 from register photos.

## Highfield Street
Main to Gordon is the strong part: hotel, Peters House, library with the wave roof, metal-roofed hall, orange turret house (69), teal house with the cone tower (73), Killam House (84), two six-storey blocks. The block Dufferin to Park comes from a 2026 aerial, with the yellow **Thomas Williams House** behind its white picket fence. Mountain to Providence from Mapillary. Poles EAST side. Not seen: most of Gordon to St. George, Park to Mountain, and north of z -1100.

## Archibald Street
Mountain to St. George seen completely (2017 and 2019). An avenue of maples north of Princess Street, porches on nearly every house. Strong ones: blue and ochre pair (561022913, 561022911), cream verandah house (564814121), corner shop with the stepped false front (564446776), sage green gable (564446777), unpainted cedar house at Park (561022880), wraparound porch at Williams (564821988). Poles and lamps WEST. Two Killam blocks (101 and 100) south of St. George. The Canadiana Inn (46 Archibald: white, three-storey entrance tower) could not be placed on a footprint.

## John Street
Bonaccord to Lockhart seen. Poles and lamps SOUTH; old maples in the NORTH verge from Birch to Weldon; Victoria Park open lawn on the south side between Weldon and Cameron, no fence. Pedestrian signals at Weldon, full signals at High. Get right first: 149 John (674107934, stepped parapet, 1930), the yellow shop at High (575772450), the inn with the red roof and burgundy awning (575772562), brick semi-detached row (575994972-974), 99 John with white columns and green roof, craftsman and navy houses (566443945, 566443944). The sub shop left its building in 2023.

## Connaught Avenue
Seen along its whole length (July 2017). Poles and lamps SOUTH in the verge, north sidewalk at the kerb. Post-war bungalows, brick 43 %. Get right first: Mountain View United Church (601853692: blind tan brick hall on white piers, white saw-tooth wing), two brick walk-ups (674009071, 674022664 with the white fascia), blue-metal-roofed block at MacBeath (674020040), sky-blue house (674020490). The 2017 positions lag 15-20 m; matches are corrected for that.

## Weldon Street
Gordon to St. George seen in 2017, new blocks from 2022-2025 photos: 66 Weldon, Encore Residences (1301640922), brick 119, credit union with the navy totem, blue houses on the west side. Three giant old trees on the EAST verge in front of 119. Victoria Park borders the WEST side from Park to John. 33 Weldon (559772713): three storeys, 2010, looks unknown.

## Robinson Street
Park to St. George seen (2019): narrow, porches at the sidewalk, poles WEST, blue house 561022933, yellow 561022932, round-cornered white verandah 561022945. 196 Robinson (brick, three storeys) from a register photo. Dowd bungalow (385) described but not placed.

## High Street
Only the John Street corner. No open picture of the street. Mosque and Harvest House not seen.

## Collishaw Street
Only the signals at Vaughan Harvey and the roundabout. Low industrial buildings behind car parks, a row of houses on the north side in the west half (from map data).

## Albert, Foundry and Canada Streets
Ends only. Police headquarters and number 178 from photos; Three Sisters towers finished 2023-2026 (side of Foundry not checked).

## Edward Street
Still nothing. Five listing pages were tried, all expired without pictures. `edward.json` stands.

## Matching
Footprints were matched by projecting the map onto each photo. Houses in a row are certain in order; a slip of one house is possible where confidence is medium. Two pictures that turned out to be Google street views (a leasing page for 245-253 Collishaw, a before/after post of Weldon at St. George) were closed and nothing was used.
