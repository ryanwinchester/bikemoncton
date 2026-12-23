# How to survey a street

Sources allowed: KartaView, Mapillary, Wikimedia Commons, ordinary web pages about a building (listings, builders, businesses). Not Google, Apple or Bing imagery, including where another site embeds it (Redfin's off-market pages do: close them, use nothing from them). Don't sign in or create accounts. Copy no photos into the project. Record nothing about residents, vehicles or prices.

## Which tool works
- The shell and WebFetch cannot reach the image hosts. Use the Browser pane, `mcp__remote-devices__Claude_Browser__*` (load with ToolSearch: `tabs_create, navigate, browser_batch, computer, javascript_tool, resize_window, tabs_close`). Open YOUR OWN tab and pass its `tabId` every time; the pane is shared.
- The pane is hidden, so pages only draw when a screenshot is taken. For a slow page: `wait`, `screenshot` at scale 0.1, `wait`, real `screenshot`.
- `javascript_tool` stops at about 45 s. In `browser_batch` a failed step loses the images before it: keep batches to about 3 photos.
- `resize_window` fails on a blank tab: navigate first. Reset with preset `desktop` at the end.

## Coordinates
Game x east, z south, metres: `x = (lon + 64.7782) * 77340.7576`, `z = (46.0878 - lat) * 111153.0365`. Direction: 0 = north, 90 = east; `yaw` in tools/shot.mjs is the same, so a photo's position and direction can be used as is.

## KartaView
1. Navigate your tab to `https://api.kartaview.org/2.0/photo/?lat=46.0885&lng=-64.7782&radius=100&itemsPerPage=1` so that fetches are same-origin.
2. Which passes are near a point: `.../2.0/photo/?lat=LAT&lng=LNG&radius=METRES&itemsPerPage=150&page=N`. Group by `sequenceId`, read `sequenceIndex`, `shotDate`, `lat`, `lng`. Query every 100-150 m along the street, and at the cross streets.
3. A whole pass: `.../2.0/photo/?sequenceId=ID&itemsPerPage=150&page=N` until `result.hasMoreData` is false. 150 is the most per page, and order across pages is not by index: sort by `sequenceIndex`. Skip `visibility != 'public'`.
4. Pictures: `imageProcUrl` (large), `imageLthUrl`, `imageThUrl` on cdn.kartaview.org.
5. Direction: work it out from the positions two frames before and after. Don't rely on `heading`.
6. HTTP 500 "azure download error" means their file is missing, in every size. It is not a block; note the gap.

Paste these into `javascript_tool` (they vanish on reload):
```js
window.T={};
window.load=async id=>{const A=[];for(let g=1;g<70;g++){const j=await (await fetch(`https://api.kartaview.org/2.0/photo/?sequenceId=${id}&itemsPerPage=150&page=${g}`)).json();const d=j.result?.data||[];
 for(const p of d)if(p.visibility==='public')A.push({s:id,i:+p.sequenceIndex,x:(+p.lng+64.7782)*77340.7576,z:(46.0878-+p.lat)*111153.0365,d:p.shotDate.slice(0,10),u:p.imageProcUrl});if(!j.result?.hasMoreData||!d.length)break}
 A.sort((a,b)=>a.i-b.i);A.forEach((p,k)=>{const a=A[Math.max(0,k-2)],b=A[Math.min(A.length-1,k+2)];p.t=Math.round((Math.atan2(b.x-a.x,a.z-b.z)*180/Math.PI+360)%360)});T[id]=A;return A.length};
window.show=async(id,ids,cols=2)=>{const f=T[id].filter(p=>ids.includes(p.i));document.body.style.cssText='margin:0;display:grid;gap:2px;grid-template-columns:repeat('+cols+',1fr)';document.body.innerHTML='';
 const r=await Promise.all(f.map(p=>new Promise(k=>{const d=document.createElement('div'),m=new Image(),c=document.createElement('div');m.style.width='100%';c.textContent=`${p.s}/${p.i} x${p.x|0} z${p.z|0} dir${p.t}`;d.append(m,c);document.body.append(d);m.onload=()=>k(p.i+' ok');m.onerror=()=>k(p.i+' MISSING');setTimeout(()=>k(p.i+' slow'),15000);m.src=p.u})));return r};
```
Then `await load('53142')`, `await show('53142',[170,171,172,173])`, screenshot. Viewport 1500x1160 fits four frames; use 1-2 per screenshot to read house details.

## Mapillary
- `https://www.mapillary.com/app/?lat=LAT&lng=LNG&z=17`. Decline optional cookies. Tracks are green lines, photos are dots at z17. Viewing needs no account.
- Click a dot, then the enlarge button on the thumbnail. The arrows at top centre step along the track (the pane's 0.7-scale image shows them near (398,22) and (450,22); multiply by 1/0.7 to click). Wait 4 s after each. Date is at the bottom right of the small map.
- The address bar's lat/lng is the MAP centre and may lag behind the photo; the orange dot on the small map is the camera and the cone its view. Stepping can also skip or show the previous picture for a moment, so check that the dot moved.
- On the small map, footprints beside the dot tell you which house you see.

## Listings
- realtor.ca pages carry the coordinates in the source, as `data-value="id_lat_lng"`; read only that attribute. The ones I tried landed inside or on the footprint. REW puts them in its ld+json; its off-market pins are 20-35 m off, a rough anchor only.
- Listing text without a photo gives storeys and garage at best. OSM has no house numbers on most of these streets. Leave a house out if you can't narrow it to one footprint.
- Some pages hold data about the viewer's own location. Ignore it.

## Tools (run from /home/claude/game)
- `python3 tools/survey-near.py --street "^Ryan Street" [--box x0,z0,x1,z1]`: footprints within 45 m, with side and distance.
- `python3 tools/survey-near.py --frame X Z DIR [FOV]`: footprints left to right as % of picture width, FOV 62 by default. Check it against one unmistakable building first; positions are several metres out.
- `python3 tools/survey-near.py LAT LON [BEARING FOV]`: what stands around a point.
- `tools/survey-write.py`: `B(id, storeys, type, src=, date=, conf=, ...)` fills x, z, name and refuses unknown ids; `save(area, coverage, buildings, street)` refuses duplicates. Copy the first three lines of `src/jonathan-park.py`, put yours in `src/<street>.py`, run it, then `rm -rf tools/__pycache__`.
- Game picture: `node tools/shot.mjs shots/<name> '{"x":..,"z":..,"yaw":..,"h":1.7}' ...` (up to 9 views; allow 590 s). Never stop the server on :5199.

## Format
`<street>.json`: `area`, `coverage` {seen, total, years, gaps}, `buildings` [osm, x, z, storeys, type, facades_seen, height_m, massing, cladding {main: {mat, col}, trim}, windows, roof {form, col}, ground_floor, features[], note, source, imagery_date, confidence], `street` {}. `<street>.md`: what makes it recognisable, get these right first, what the game gets wrong now, not seen.

## Pitfalls
- Before adding a building, search `docs/survey/*.json` for its id: corners overlap between streets.
- Confidence: high = clear view and one possible footprint; medium = clear view, match by position; low = match rests on numbering or a poor view.
- Colours: 2017 passes are backlit or snowy, Mapillary 2015 is evening light. Say so; hex values are by eye.
- In statistics, say how many houses were seen and what is carried over from another street.
- Compare against a FRESH game picture: builders change the game all the time.
