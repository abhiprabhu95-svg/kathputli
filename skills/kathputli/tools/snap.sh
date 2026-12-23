#!/usr/bin/env bash
# snap.sh <scene folder> <times, e.g. 0.5,2,4.2> : snapshots a scene and builds its review sheet, <folder>_sheet.jpg
T="$(cd "$(dirname "$0")" && pwd)"; P="${1%/}"
(cd "$P" && npx --yes hyperframes@0.10.56 snapshot --at "$2") > "$P.log" 2>&1 || tail -3 "$P.log"
python "$T/sheet.py" "$P"
