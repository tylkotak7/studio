#!/bin/bash
# Run from the repository root with bash lot/tools/bake.sh
# Node 24, Blender 4.3.2, Python 3 (numpy, scipy), ImageMagick 6.
# Rebuild after changes to tree or prop placement. Keep terrain and sun
# constants in export.mjs and cycles.py synchronized with gra.js.
set -eu
export BAKE="$(mktemp -d)"
trap 'rm -rf -- "$BAKE"' EXIT
tools="$PWD/lot/tools"
node "$tools/export.mjs"
(cd "$BAKE" && blender -b --python-exit-code 1 -P "$tools/cycles.py")
python3 "$tools/pack.py"
