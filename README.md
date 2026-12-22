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

## Layout
- `src/core` bike, camera, interface, sky. `src/terrain`, `src/buildings`, `src/trees`, `src/cars`: the world.
- `docs/CONTRACT.md` how the pieces fit together.
- `tools/fetch-data.sh` downloads raw map data; `tools/build-data.py` compiles it into `public/data`.

## Credits
Map data © OpenStreetMap contributors, under the Open Database License (ODbL): keep this credit visible if you publish the game.
Elevation: Terrain Tiles on AWS (Mapzen/Tilezen, including NRCan data).
