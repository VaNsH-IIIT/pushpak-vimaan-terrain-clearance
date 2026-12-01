#!/usr/bin/env bash
# Mocap method in ArduCopter SITL: ArUco clearance (one camera) + drone position, height and heading from a
# simulated motion-capture system (true pose + 1 mm / 0.2 deg noise, 10 ms latency, 50 Hz; flight/mocap.py),
# GPS, flow and compass off. Same 12 flights as sitl/verify_nomocap.sh (ardupilot-migration). ~25 min.
#   sitl/verify_mocap.sh -> reports/mocap/{summary.md, summary.jsonl, *.png}
set -uo pipefail
cd "$(dirname "$0")/.."
PY=${PY:-.venv/bin/python}
OUT=${OUT:-reports/mocap}
POSITION=${POSITION:-mocap}
EXTRA=${EXTRA:-}
mkdir -p "$OUT"
: > "$OUT/summary.jsonl"
PARAMS_EXTRA=ardupilot/params_sitl_mocap.parm sitl/fresh_ardupilot.sh >/dev/null 2>&1 || { echo "ArduCopter SITL start failed"; exit 1; }
for course in course landscape; do
  for mode in 20cm 15cm 10cm; do
    for seed in 1 2; do
      if ! sitl/ardupilot.sh restart >/dev/null 2>&1; then
        echo "{\"terrain\": \"$course\", \"mode\": \"$mode\", \"seed\": $seed, \"position\": \"$POSITION\", \"result\": \"SITL_RESTART_FAILED\"}" >> "$OUT/summary.jsonl"
        continue
      fi
      out=$($PY -m sitl.run_aruco --mode $mode --terrain $course --position $POSITION --seed $seed $EXTRA 2>&1)
      line=$(echo "$out" | sed -n 's/^SUMMARY //p')
      [ -z "$line" ] && line="{\"terrain\": \"$course\", \"mode\": \"$mode\", \"seed\": $seed, \"position\": \"$POSITION\", \"result\": \"CRASH\"}"
      echo "$line" >> "$OUT/summary.jsonl"
      echo "$course $mode s$seed: $(echo "$out" | grep -E '^result=|^FOLLOW' | sed 's/ log=.*//' | tr '\n' ' ')"
    done
  done
done
sitl/ardupilot.sh stop >/dev/null
$PY -m tools.method_report "$OUT/summary.jsonl" --out "$OUT" > "$OUT/summary.md"
cat "$OUT/summary.md"
