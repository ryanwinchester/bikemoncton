# Moncton by Bike: how the pieces fit

Goal: riding a bike in Moncton, NB in the browser should feel like really being there. Everything stands on
real OpenStreetMap geometry and real elevation. Season: summer, clear afternoon. The whole city is rideable
(17 x 13 km, incl. Dieppe and Riverview); downtown gets the most detail.

## Frame
Metres. x = east, z = SOUTH, y = up. Origin = downtown (46.0878, -64.7782), beside Assumption Place.
Compass yaw is clockwise from north. The sun comes from the south-west (`ctx.sunDir`).

## Data (public/data, loaded once, read-only, in `ctx.data`) — see tools/build-data.py
- `roads[]`: `{id, c: highway class, w: width m, l: lanes, p: [x,z,x,z..], n: [node ids], car: 1|0, one?, bridge?, tunnel?, layer?, name?, ref?, surface?, maxspeed?, service?, junction?, 'turn:lanes'?, sidewalk?, ...}`. Roads that share a node id meet there. One-way roads run in point order.
- `rails[]`, `lines[]` (waterway, barrier, power, tree_row, coastline..): `{id, p, t: osm tags}`
- `points[]`: `{id, x, z, t}`: trees, signals, stop signs, crossings, lamps, shops with names, addresses... Node ids match `roads[].n`.
- `areas[]` biggest first: `{id, a: m2, p, h?: [holes], t}`
- `buildings[]`: `{id, p: footprint (not closed), h?, t: tags}`, 40k; `parts[]` = building:part
- `demAt(x,z)`, `heightGrid` (10 m), `landcoverAt(x,z)` / `landcoverGrid` (4 m, classes in `data.LC`), `roadsNear(x,z)`, `nearestRoad(x,z,max,filter)`
- `rng(seed)` from core/data.js. Everything must be deterministic by place: never Math.random for world content.

## Module shape: `src/<name>/index.js`
`export async function create(ctx)` returns `{ update(dt), settle(), ...api }`.
`update` runs each frame; `settle()` synchronously finishes all streaming around `ctx.player.pos` (screenshots use it).
Load order terrain, buildings, trees, cars: a later module may use `ctx.<earlier>` in create; anyone may use anyone in update.
Stream with `ChunkStream` (core/chunks.js), budget ~2-3 ms per frame. `ctx.camera`, `ctx.player.pos/heading/speed`, `ctx.quality` ('high'|'low'), `ctx.time.value` are available.

| Module | Owns | API others rely on |
|---|---|---|
| terrain | ground, road surfaces and markings, kerbs, sidewalks, paths, parking lots, crosswalks, water, river banks and mud, rails, bridges, fences/barriers, pitches | `heightAt(x,z)` final ground height, no bridges. `groundAt(x,z,y=Infinity)` -> `{y,nx,ny,nz,type}`, the highest walkable surface at or below y+1.5 (so bridge decks work); type: road, sidewalk, path, gravel, grass, dirt, sand, mud, water. `waterY` |
| buildings | every building, landmarks, storefronts and shop signs, roofs, building parts | `collide(x,z,r,y)` -> null or `{nx,nz,depth}` (push-out) |
| trees | trees, woods, hedges, shrubs, grass tufts, flower beds, AND vertical street furniture: utility poles + wires, street lamps, benches, hydrants, bus shelters, bins | `collide` same |
| cars | moving traffic, parked cars, buses, traffic signals (with real phases), stop/yield/street-name signs | `collide` same; `nearbyVehicles(x,z,r)` |
| core (main session) | src/main.js, src/core/*, bike, camera, UI, sky, light | |

Edit ONLY your own `src/<name>/` folder (plus new files `public/<name>/`, `tools/<name>-*`). Need something from core or another module? Say so in your final report, or work around it. No git.

## Rules
- three.js r188, WebGLRenderer, plain ES modules, no new runtime dependencies, no network at runtime. Textures are procedural (canvas or shader) unless made by a script into `public/<name>/` (small).
- Colours are lit by core/sky.js with ACES tone mapping. Author albedo realistically (asphalt ~0.1 linear, grass ~0.06-0.12) and judge in screenshots, not in theory.
- Budgets for the view at street level downtown on an ordinary laptop, high quality, per module: terrain 120 draw calls / 600k tris; buildings 150 / 900k; trees 80 / 900k; cars 80 / 400k. Merge or instance everything; share materials; dispose what you unload. Provide distance LOD so the far view (2-4 km) still reads as a city. No per-frame allocation in hot paths. create() under ~2 s.
- castShadow only within ~150 m; the shadow box is about 220 m wide.
- No z-fighting: camera near is 0.15, far 9000. Road decals in the ground shader or offset meshes.
- Business names as plain lettering are fine; do not reproduce logos, mascots or brand artwork. Car models are generic with invented shapes, no badges. No real people.
- Look up what Moncton really looks like (WebSearch / WebFetch, and image search if you have it) before modelling landmarks; do not guess when you can check. Don't copy photos into the game.

## Testing
`node tools/shot.mjs shots/<name>-a '{"x":0,"z":60,"yaw":0,"h":1.7,"pitch":-5}' '{...}' --mods=terrain,<name>` then Read the .jpg. Views in one run are cheap; runs are queued behind a lock because four agents share 2 CPU cores, so batch views (4-6) and don't loop on tiny tweaks. Prints draw calls, triangles and errors. Rendering is software: ignore ms. LOOK at every picture critically: does it look like a photo of Moncton? Fix the worst thing, repeat. The vite server on :5199 is shared; never kill it.
Good places: Main St by City Hall (199,-200), Main/Botsford, Capitol Theatre (-84,-70), Assumption Place (40,40), Avenir Centre (-520,200), Cathedral St George St (-300,-290), VIA station (-648,480), Riverfront trail (560,-170), residential west end (-1500,-600), Mountain Rd, Wheeler Blvd, Champlain Place (1100,-800), Centennial Park (-2700,100), Université de Moncton (-740,-1900), Gunningsville Bridge (south of downtown to Riverview), Magnetic Hill (-8683,-5456).
Main Street downtown runs roughly WSW-ENE.
