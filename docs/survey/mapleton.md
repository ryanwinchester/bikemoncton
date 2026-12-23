# Mapleton Road, Mountain Road to the upper end (December 2026)
Seen from KartaView: northbound April 2017 (z -1989 to -2900) and September 2017 (z -3250 to -4700), southbound August 2018 (z -4830 to -3280) and June and November 2019 (z -3240 to -2940). Medical centre, 555, 500 and the hotels also from architects', brokers' and company pages. Mapillary has only a 2015 pass here.

## What makes it recognisable
1. The huge white box on its high bank west of the road (Costco to 2018, U-Haul now), with one thin red line.
2. The lime-green and black medical centre at 585 with its sign slab and glass stair tower.
3. The crossing at Plaza Boulevard: Montana's stepped stone front, Home Depot's orange pylons, Esso and Value Village signs.
4. The red, white and charcoal fronts of 30 Wyse, Sleep Country and Moxie's, lying below the road behind a guardrail.
5. Hampton Inn's six storeys beside the roundabout beyond the Trans-Canada bridges.
6. South end: small houses with shop signs and heavy wires on the east side, plaza lots and white apartments with green stairs on the west side.

## Get these right first
Side of the pole line (east, west, east: see `street.poles`), the bank and the hollow north of Trinity Drive, one yellow line and not two, sidewalks right behind the kerb north of Plaza Boulevard.

## What the game had wrong
Generic green-topped sheds for every big store, a six-storey white office at 585, four- and five-storey blocks for the two-storey apartments, bicycle arrows on the south end, meadow grass on mown lots, a double yellow line, no signs at all.

## Not seen
The upper road beyond the roundabout (houses there use ordinary shares), Wyse Street's inner side, Kent, the signs U-Haul put up in 2023. Placeholders say so in their notes.

## Built (December 2026)
`src/core/mapleton.js` (frame, widths, medians, sidewalks to the kerb, terraces, lots, planting, poles, steel lamps), `src/buildings/landmarks-mapleton.js` (8 landmarks, 0.6-4.5k triangles each), `tools/survey_hand/mapleton.py` (everything else and the signs). The terraces shift three things together: `heightGrid`, the ground module's own grid (`data.liftGround`) and the solved road heights (`data.lift`).
