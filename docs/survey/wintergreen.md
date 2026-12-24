# Wintergreen Drive

A rural estate street of 14 houses, each alone in a clearing of about half a hectare, 36-75 m back from the road, with tall aspen, birch and spruce wood between them. A narrow, worn road without lines, kerb, sidewalk or lamps; grassed ditches; one pole line on the west side. You ride through a wood and see each house for a moment through its driveway opening.

Data: `wintergreen.json` (made by `src/wintergreen.py`). All positions in game metres. Keys: W/E = side of the road, numbered from the south.
Sources: aerial photos City of Moncton 2018-2026 and its open data; GeoNB orthophoto 2020 and LiDAR building outlines 2017; reference pictures of July 2025, passed on in words. **Credit the City of Moncton and GeoNB.** There is no KartaView or Mapillary picture here.

## What the game shows now and what is wrong (pictures of 23 December 2026), most visible first
1. **City street instead of country road.** The game has pale concrete sidewalks on both sides, smooth dark asphalt, red hydrants and street lamps. Really: none of these. Cracked pinkish-brown chip seal, a paler strip along each edge, 1-2.5 m of gravel, then grass.
2. **White edge lines and a yellow centre line** on the north part (map class "tertiary"). Really: no paint at all on Wintergreen. The one yellow line belongs to Zack Road.
3. **No ditches, no verges.** Flat ground runs from the sidewalk into the wood. Really: a ditch 0.6-1 m deep and 5-8 m wide on both sides nearly everywhere, with a pipe under the drives; mown at some houses, cattails and wild flowers at others.
4. **The clearings are filled with trees.** Seen from the air, houses stand in closed forest and the big lawns do not exist. 15 clearings are listed with corners.
5. **Most driveways are missing or generic.** All 14 are listed with line, width, surface and court. They are how you see the houses at all.
6. **The houses are random two-storey boxes** in white or blue-grey with small porches. The street's real mix is bungalows, 1.5-storey and hipped or gabled two-storey houses, each different.
7. **All 14 houses are in the map, but 10 outbuildings are not**: five garages or workshops and five sheds, huts and pool houses. The two garages at (-9303,-2579) and (-9183,-3104) and the garage wing at (-9322,-3154) matter most.
8. **The road line is off by up to 5 m** between z -2720 and -2880 (too far east) and made of straight pieces. The real street is one soft S-curve; use `course.centre_line`.
9. **No brook.** It runs behind the garage at (-9299,-2753), turns into the western ditch and passes under the road at z about -2800.
10. **Poles** have crossarms and lamps. Really: no crossarm, one top wire, two thick black cables, 14 poles on the WEST side (positions listed), short branches across the road to E3, E6 and E8.

## Get these right first
- Road surface and edge, no paint, no sidewalk; ditches and verges **plot by plot** (`street.roadside`, 26 stretches).
- The open lawns: E8 (50 x 40 m, white birches), the gap of E4 with the timber frame, W3 (swale and lawn), W2 (mown field), E6 (rising lawn, one purple maple).
- The six houses that can really be seen: E6, E8, E4, W7, W6, E3. Then the garage of W4 and both corner houses at Zack Road, E10 and W9.
- Tall wood close to the road everywhere else, with a dense bush edge. W2, E2, W4 and W5 must stay nearly invisible.

## The houses, south to north
| key | where | what |
|---|---|---|
| W2 | -9246,-2531 | large, very pale, almost invisible |
| E2 | -9118,-2608 | very large, one storey under a high hip, dark olive, tan-brown roof; S-shaped black drive edged with white stone, mulch mound and lantern at the mouth |
| E3 | -9163,-2663 | dark brown-grey bungalow, white trim, garage gable to the road with two white carriage doors |
| W3 | -9290,-2605 | big two-storey stone house, staggered gables, turned to the NE; separate garage |
| E4 | -9184,-2731 | tan two-storey house, deep wrap-round porch, seen over a lawn with a timber frame; gravel drive further south leads to the same house |
| W4 | -9308,-2712 | hidden; its pale garage (-9299,-2753) with the brown roof is what you see |
| W5 | -9274,-2835 | corner of Wichita, front to Wichita: grey-taupe two-storey with a bay window, see "Added" below |
| E5 | -9169,-2873 | opposite Wichita, dark brown roof, through drive to Balsam, **front unseen** |
| W6 | -9262,-2928 | white, blue-grey roof, steep narrow gable with three windows, opposite Balsam |
| W7 | -9252,-2994 | split level, two-storey gable over a wide white garage door, gravel drive |
| E6 | -9162,-3002 | light blue-grey Cape Cod, full-width white porch, centre gable and two dormers |
| E8 | -9204,-3116 | long beige bungalow, red shutters, turning circle, garage with two red doors |
| E10 | -9271,-3198 | cream raised bungalow, faces Zack Road |
| W9 | -9319,-3169 | taupe over brown brick, low hipped red-brown roof, chimney; white garage wing with gambrel roof |

## Where the pictures and the aerial disagree (aerial used)
- Timber frame of E4: five portals 4.9 m apart, not six at 4 m.
- Drive of W7: about 28 m, not 40-45 m.
- Turning island of E8: 13 x 7.3 m, not 9 x 6 m.
- Lawn gap of E4: about 16 m wide at the road.
- Garage wing of E10: 2 m behind the main front, not in front of it.
- The drive of W9 does **not** join Wintergreen. It stops at the ditch.

## Not known
- E5's front is unseen. W2, E2 and W4 were only glimpsed; W5's front was added later (below). Colours there are marked "assumed" or "glimpsed".
- The walls of the nine side-street houses in the list: only height and roof colour.
- Stop signs: none seen at Zack Road, the others cannot be told from above.
- Which building is the small repair workshop at the bend. The outbuilding at (-9177,-3078) is the only candidate; not confirmed.
- The pale 3.5 m unit on the west shoulder at (-9224,-3038) is certain as an object; that it is the community mailbox is a guess.
- Ditch depth comes from the pictures, not from measured heights. Tree positions are good to 1-2 m where the aerial shows a crown; those marked "by eye" are not.

## Added 23 December 2026: front of W5 (reference picture of July 2025, in words)
Seen from Wichita Drive down its driveway. Two full storeys, eaves to Wichita, warm grey-taupe lap siding (#8d867c), white window frames and trim, dark grey-brown shingles (#625b57). Left (E) section: slightly lower ridge, set back, one double window above another. Right (W) section: taller, double window above a three-sided white bay window with its own small hipped roof; tan-brown stone strip at its right end, probably the entrance, with a curved paved path. A lower wing with a tan stone base further left, half hidden. Straight asphalt drive, about 35 m, into a cross-wise court before the house; dense wood close on both sides. Plain pole about 6 m W of the drive.

## Added 23 December 2026: back of W6 from Wichita Drive (two reference pictures of July 2025, in words)
South end: low gable of the garage wing, white rakes, white lap siding. Back (W): two-storey part with two skylights side by side in the blue-grey roof slope; in front a lower one-storey wing, own low roof, white small-paned windows. Dark brown board fence, 1.8 m, cap rail, round terrace and pool on mown lawn. Towards Wichita only a thin belt of trees, 6-10 m: aspens and poplars 14-18 m over young spruce and alder; one gap 6-8 m wide with a larch about 9 m, through which roof and fence are plain to see; W of it 10-12 slim white birches with a pole among them and willow bushes, E of it a closed birch row up to the corner. Wichita: worn grey-brown asphalt, no lines, broken-up patch near the N edge.

E5's front remains unseen.
