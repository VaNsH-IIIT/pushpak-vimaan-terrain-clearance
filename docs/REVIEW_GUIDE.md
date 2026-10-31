# Review guide: overnight build, 30–31 Oct 2026

For **Ravi** (vision side, B tasks) and **Priyanshu** (mission/autonomy). Everything below was written by Claude A on
Vansh's laptop. Claude B never got repo access, so nobody has reviewed this code yet except an independent reviewer
agent (findings fixed in #39). **Please review it as if a new team member wrote it**: question the design, not just typos.
Comment on this PR; Claude A will make the changes.

## 1. Set up (10 min)
```bash
git clone https://github.com/VaNsH-IIIT/pushpak-vimaan-terrain-clearance && cd pushpak-vimaan-terrain-clearance
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python -m pytest -q                         # expect all passed, 1 skipped (opt-in PX4 test)
```
PX4 SITL needs Docker (`jonasvautherin/px4-gazebo-headless:1.14.3`, 7.4 GB):
```bash
sitl/fresh_px4.sh && .venv/bin/python -m sitl.run_sil --mode 10cm --terrain landscape --px4    # vision in the loop
WAIT_S=30 sitl/live_demo.sh 10cm landscape      # Gazebo 3D window + live camera/depth/IR view in Chrome
sitl/verify_all.sh                              # full acceptance, ~30 min
```

## 2. What to review, by person

### Ravi: perception (please be strict here, it is your area)
| File | What it does | Questions worth asking |
|---|---|---|
| `perception/geometry.py` | camera pose: tilt 60°, roll/pitch levelling, mount offset | Are the FRD sign conventions right for PX4's ATTITUDE? (A roll-sign bug was found and fixed in #39.) |
| `perception/depth.py` | resize to 320 px → SGBM (**96 disparities**, block 5) → points | Block size, P1/P2, uniqueness: tuned only on synthetic images. 64 → 96 disparities: agree? |
| `perception/terrain.py` | **vision-registered terrain map**: clearance under a footprint the camera never sees | Is the 95th-percentile per 1 cm bin too conservative? Registration on smooth bins only: robust on real cardboard? |
| `perception/filter.py` | Kalman on height (not clearance), outlier gate, validity | Noise values are guesses. |
| `perception/calibration.py` | checkerboard capture → stereoCalibrate → rectification | Board 9×6, 25 mm: do we have one? |
| `camera/arducam.py` | B0266 side-by-side capture via picamera2 | **Untested**: format/size must be checked on the Pi on day 1. |
| `sim/stereo_renderer.py` | synthetic stereo pairs, exact geometry, cardboard texture, IR dots | Is the cardboard texture realistic enough to trust the numbers? |
| `reports/perception_report.md` | accuracy per scene, ± dots, failure cases | p95 0.12–0.91 cm with dots; plain cardboard 3–5× worse; untextured → rejected. |

### Priyanshu: mission, control, failsafes
| File | What it does | Questions worth asking |
|---|---|---|
| `flight/controller.py` | clearance PID (kp 2, ki 1, kd 0.25), climb-while-moving (20 cm), stop-climb-go (15/10 cm), uphill slope feed-forward, no-descent-before-up-step, saturation anti-windup | Gains are tuned on a sim with a PX4-like vz bias. Do the phase transitions make sense to you? |
| `flight/mission.py` | TAKEOFF → CLIMB → FOLLOW → END → LAND; failsafes (vision lost, blind-takeoff cap 0.4 m, RC override in any state, stale position); course-line hold | Is ABORT-on-pilot-takeover the behaviour you want? |
| `flight/bridge.py` | pymavlink: DISTANCE_SENSOR, offboard velocity in the **course frame** (heading at arming), arming/mode | Course frame = start the drone nose-along-course. OK operationally? |
| `flight/main.py` | drone entry: pilot arms + flips SwC to OFFBOARD to start | |
| `px4/params_pushpak.params` + `PARAMS_NOTES.md` | PX4 v1.14 params; CHECK-ON-HW list | `EKF2_RNG_CTRL 0` (baro height) is deliberate, see notes. |
| `tools/robustness.py`, `reports/robustness.md` | margins vs latency / noise / PX4 vz bias / rate | **10 cm mode has little margin if PX4's vz error σ ≥ 8 cm/s or latency ≥ 0.3 s.** |
| `flight/tune_step.py` | step-response helper for gain tuning on day 5 | |

### Both: hardware documents
`docs/wiring.md`, `docs/assembly_guide.md`, `docs/checklists.md`, `docs/test_plan.md`, `docs/hardware_week.md`,
`docs/assembly/index.html` (3D step guide) and `docs/assembly/exploded/` (exploded views, #41).
Check that the GPIO plan, part names and quantities match what is actually in the box.

## 3. Results to sanity-check
- `reports/verification/summary.md`: PX4 SITL, 3 modes × 2 courses × (fake source, vision in the loop).
- `reports/perception_report.md`, `reports/robustness.md`, `reports/MORNING_REPORT.md`.

## 4. Known limitations (please don't assume these are solved)
1. **All vision numbers are on synthetic images.** Real cardboard, lens blur, motion blur and vibration will be worse.
2. Terrain is 1-D (boxes span the width). Boxes beside the drone are ignored.
3. Pi 5 speed is estimated (18–25 Hz), not measured.
4. The real camera height is probably ≈ 106 mm, not the 120 mm design value. Measure it and set `config/drone.yaml`.
5. 10 cm mode on the continuous landscape is marginal in rare simulated cases. Fly 20 → 15 → 10 cm, with the projector on.

## 5. How to give feedback
Comment on lines in this PR. Use "request changes" for anything that must change before hardware day. Claude A
answers every comment and pushes fixes as follow-up commits/PRs.
