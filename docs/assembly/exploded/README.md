# Exploded assembly views

Realistic 3D exploded views of every sub-assembly. Every screw, nut, standoff and cable is drawn at real size, numbered and listed with its quantity. Open `index.html` in Chrome, Edge or Firefox. three.js loads from jsDelivr, so the first open needs internet.

| Page | Covers |
|---|---|
| `frame.html` | plates, arms, power-board leads, printed 120 mm gear |
| `motor-arm.html` | 2212 motor, 30 A ESC, wires, prop adapter, prop, motor numbering |
| `flight-controller.html` | Pixhawk on foam, power module + receiver inside the frame, ESC leads, buzzer, switch |
| `pi-deck.html` | printed deck over the Pixhawk, Pi 5 + cooler, CamArray HAT, ribbons, UBEC → GPIO, UART → TELEM2 |
| `camera-mount.html` | the real 60° wedge STL, both OV9281 boards on VHB, IR projector, ribbon route, focus/lock |
| `underside.html` | battery + strap, MTF-01 (rear-left corner), optional Sharp, tether |
| `whole-drone.html` | everything together, exploded by layer, cable routes |

Each page has steps (highlighted parts + labels), an "Assemble" animation, the hardware table and a "measure when the parts arrive" list. `#step-3` in the URL opens step 3.

Rebuild after editing `src/`: `python3 build.py .` (pages are self-contained HTML; `src/lib.js` holds the shared part models).

Sizes: datasheets/listings for the exact parts, the real wedge STL, `config/drone.yaml`, `docs/wiring.md`. Anything not published (OV9281 board holes, projector size, 450 plate holes) is marked "measure".
