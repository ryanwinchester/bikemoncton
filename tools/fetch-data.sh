#!/bin/bash
# Downloads the real-world map data for Moncton / Dieppe / Riverview into data/raw.
#   bash tools/fetch-data.sh
# Needs only curl and awk. Safe to re-run: finished files are skipped.
#
# Sources
#   OpenStreetMap (ODbL)            streets, buildings, water, parks, trees, signals
#   Terrain Tiles on AWS (various)  ground elevation, "terrarium" PNG encoding
#   ESA WorldCover 2021 (CC BY 4.0) 10 m satellite land cover: where trees really are
set -u
cd "$(dirname "$0")/.." || exit 1
RAW=data/raw
mkdir -p "$RAW/dem"

S=46.040; W=-64.900; N=46.160; E=-64.680   # bounding box
Z=14                                        # elevation zoom, about 6.6 m per pixel here
UA="monctongame-data-fetch/1.0"
fail=0

echo "OpenStreetMap (New Brunswick extract from Geofabrik)"
PBF="$RAW/new-brunswick.osm.pbf"
URL=https://download.geofabrik.de/north-america/canada/new-brunswick-latest.osm.pbf
if [ -s "$PBF" ]; then echo "  have it"; else
  if curl -fL --progress-bar --retry 5 --retry-delay 5 -C - -A "$UA" -o "$PBF.part" "$URL" \
     && [ "$(head -c 13 "$PBF.part" | tail -c 9)" = "OSMHeader" -o "$(head -c 15 "$PBF.part" | tail -c 9)" = "OSMHeader" ]; then
    mv -f "$PBF.part" "$PBF"
  else echo "  FAILED: OpenStreetMap extract"; fail=1; fi
fi

echo "Elevation"
range=$(awk -v s=$S -v w=$W -v n=$N -v e=$E -v z=$Z 'BEGIN{
  pi=atan2(0,-1); k=2^z
  x0=int((w+180)/360*k); x1=int((e+180)/360*k)
  a=n*pi/180; y0=int((1-log(sin(a)/cos(a)+1/cos(a))/pi)/2*k)
  a=s*pi/180; y1=int((1-log(sin(a)/cos(a)+1/cos(a))/pi)/2*k)
  print x0,x1,y0,y1}')
read -r X0 X1 Y0 Y1 <<<"$range"
total=$(( (X1-X0+1)*(Y1-Y0+1) )); got=0
for ((x=X0; x<=X1; x++)); do for ((y=Y0; y<=Y1; y++)); do
  f="$RAW/dem/${Z}_${x}_${y}.png"
  if [ ! -s "$f" ]; then
    curl -fsS --retry 3 --max-time 60 -A "$UA" -o "$f.part" \
      "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/$Z/$x/$y.png" && mv -f "$f.part" "$f"
  fi
  [ -s "$f" ] && got=$((got+1))
done; done
echo "  $got of $total tiles"
[ "$got" -eq "$total" ] || fail=1

echo "Satellite land cover (about 100 MB)"
LC="$RAW/worldcover.tif"
if [ -s "$LC" ]; then echo "  have it"; else
  if curl -fL --progress-bar --retry 5 --retry-delay 5 -C - -A "$UA" -o "$LC.part" \
       https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N45W066_Map.tif \
     && case "$(head -c 2 "$LC.part")" in II|MM) true;; *) false;; esac; then mv -f "$LC.part" "$LC"
  else echo "  FAILED: land cover"; fail=1; fi
fi

echo "{\"south\":$S,\"west\":$W,\"north\":$N,\"east\":$E,\"zoom\":$Z,\"x0\":$X0,\"x1\":$X1,\"y0\":$Y0,\"y1\":$Y1}" > "$RAW/bounds.json"
echo; du -sh "$RAW"
if [ $fail = 0 ]; then echo "All done."; else echo "Some downloads failed. Run the same command again to retry just those."; fi
exit $fail
