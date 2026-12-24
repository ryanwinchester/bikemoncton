# Moncton by Bike

Ride a bike around the real Moncton, New Brunswick in your browser. Streets, buildings, parks and hills come from
OpenStreetMap and public elevation data.

    npm install
    npm run dev        # opens http://localhost:5173

`npm run build` writes a static site to `dist/` that any web host can serve.

| | |
|---|---|
| W A S D / arrows | pedal, brake, steer (gamepads work too) |
| Shift / Space | sprint / hard brake |
| E | boost: three seconds of extra speed; three charges, each takes about 8 s to refill (gamepad: X) |
| C, mouse drag, wheel | rider's eye or chase view, look around, zoom |
| Esc, or click the minimap | pause and menu: keep riding, other places, city map, sound (gamepad: Start) |
| M | city map: click a street to ride from there |
| B, N, R, H, F | bell, sound, back to the road, hide display, frame rate |

Phones and tablets get thumb controls: steer on the left; sprint, pedal and brake on the right, with boost beside them; pinch to zoom the map; tap the minimap for the menu.
They also start in low quality (`?q=high` overrides).

Resolution drops by itself when frames run long. On a slow computer also add `?q=low` to the address.

## Shop signs
Signs are drawn from the shop's name in plain typefaces: no logos and no brand's own lettering. If you have the right to use a real sign,
put the picture (PNG, WebP or SVG) in `public/signs/` and name it in `public/signs/index.json` by the shop's OpenStreetMap id
(the number in its page address on openstreetmap.org, node or building):

    { "1567236461": "my-sign.png" }

The picture then replaces the lettering on that shop's sign, in its own proportions. Fonts and their licences: `public/signs/fonts`.

## Layout
- `src/core` bike, camera, interface, sky. `src/terrain`, `src/buildings`, `src/trees`, `src/cars`: the world.
- `docs/survey` what is really there, street by street; `tools/survey-build.py` (with `tools/survey_hand/`) compiles it into `public/buildings/survey.json`.
- `docs/CONTRACT.md` how the pieces fit together.
- `tools/fetch-data.sh` downloads raw map data; `tools/build-data.py` compiles it into `public/data`.

## Credits
Map data © OpenStreetMap contributors, under the Open Database License (ODbL): keep this credit visible if you publish the game.

Many places are measured with the City of Moncton's aerial photos and its park and tree data, used with the City's agreement, and with the City's open data ([terms of use](https://www5.moncton.ca/docs/Open_Data_Terms_of_Use.pdf)). No aerial photo is part of the game. Contains information licensed under the [Open Government Licence – New Brunswick](https://www.gnb.ca/en/campaign/geonb/open-government-license.html) (GeoNB aerial photos and lidar). Keep these credits too.
Elevation: Terrain Tiles on AWS (Mapzen/Tilezen, including NRCan data).
Tree cover: © ESA WorldCover project 2021 (CC BY 4.0), contains modified Copernicus Sentinel data. Applied by `tools/build-woods.py` after `build-data.py`.

Building appearance surveyed from KartaView contributors' street imagery (CC BY-SA), with Mapillary, Wikimedia Commons, the Canadian Register of
Historic Places and the other sources listed in `docs/survey`. The images themselves are not included.

## Keeping it fast

- `public/terrain/far.binz` and `floors.binz` hold the distant ground and every building's floor level, worked out ahead of time. Run `python3 tools/bake.py` (dev server running) after changing roads, lots, water or building plans. A forgotten bake is noticed when the game loads (a console warning) and only costs loading time.
- `src/core/workshop.js` starts background threads as soon as the page opens: textures, trees, cars and people are made there, and on computers the ground is built there too (`src/terrain/worker.js`). Everything still works without them.
- Press F while riding to see frames per second, draw calls, and processor and graphics time.
