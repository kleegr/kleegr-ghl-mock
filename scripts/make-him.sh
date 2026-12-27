#!/bin/sh
# Packs the character's own code (src/low/who/him/src) and the 3D engine three.js 0.162 (MIT) into src/low/who/him/engine.js.
# THREE = the folder of three (npm i three@0.162.0 somewhere outside of this repo). His shapes (*.data.js) come from the character lane's branch.
cd "$(dirname "$0")/.." || exit 1; node_modules/.bin/esbuild src/low/who/him/src/engine.js --bundle --minify --format=esm --target=es2020 --legal-comments=inline --alias:three="${THREE:?folder of three}/build/three.module.js" --outfile=src/low/who/him/engine.js --log-level=warning && ls -l src/low/who/him/engine.js
