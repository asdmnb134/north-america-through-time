#!/usr/bin/env bash
# Step 1 of the data build: converts the raw downloads in ../raw into simplified GeoJSON in ../build.
# Run from tools/ after `npm install`. Step 2 is `node build.js`, which writes ../data/gen-*.js.
set -euo pipefail
cd "$(dirname "$0")"
NE=../raw/ne; B=../build; mkdir -p $B
NB=../raw/newberry/US_AtlasHCB_StateTerr_Gen001/US_HistStateTerr_Gen001_Shapefile/US_HistStateTerr_Gen001.shp

# US states & territories 1783–2000 (Newberry Library AHCB)
npx mapshaper $NB -simplify 6% keep-shapes planar -o precision=0.001 $B/newberry.json format=geojson
# Royce land cessions (USDA Forest Service digitization); attributes come from raw/royce/attrs_*.json
npx mapshaper ../raw/royce/S_USA.TRIBALCEDEDLANDS.shp -proj wgs84 -simplify 10% keep-shapes planar -o precision=0.001 $B/royce.json format=geojson
# Census 2023 AIANNH tribal areas
npx mapshaper ../raw/census_aiannh/cb_2023_us_aiannh_500k.shp -proj wgs84 -filter-fields NAME,NAMELSAD,LSAD,GEOID -simplify 8% keep-shapes planar -o precision=0.002 $B/aiannh.json format=geojson
# Natural Earth base layers
npx mapshaper $NE/ne_50m_admin_0_countries.geojson -filter-fields ADMIN,ISO_A3,CONTINENT -clip bbox=-180,5,-15,84 -dissolve2 -simplify 40% keep-shapes -o precision=0.005 $B/land.json format=geojson
npx mapshaper $NE/ne_50m_admin_0_countries.geojson -filter-fields ADMIN,ISO_A3 -filter '["Canada","Mexico","United States of America","Puerto Rico","Cuba","The Bahamas","Greenland","Russia","United States Virgin Islands"].includes(ADMIN)' -clip bbox=-180,5,-15,84 -simplify 40% keep-shapes -o precision=0.005 $B/countries.json format=geojson
npx mapshaper $NE/ne_10m_lakes.geojson -filter-fields name,scalerank -clip bbox=-170,14,-50,72 -filter 'scalerank<=5' -simplify 30% keep-shapes -o precision=0.005 $B/lakes.json format=geojson
npx mapshaper $NE/ne_10m_rivers_lake_centerlines.geojson -filter-fields name,scalerank,featurecla -clip bbox=-170,14,-50,72 -filter 'scalerank<=7 && featurecla!="Lake Centerline"' -simplify 25% -o precision=0.005 $B/rivers.json format=geojson
npx mapshaper $NE/ne_50m_admin_1_states_provinces.geojson -filter 'adm0_a3=="CAN"' -filter-fields name,postal -simplify 30% keep-shapes -o precision=0.005 $B/canada_prov.json format=geojson
echo "build/*.json ready. Now run: node build.js"
