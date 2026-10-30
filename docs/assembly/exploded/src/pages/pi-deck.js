// Page: printed deck over the Pixhawk with the Pi 5, active cooler, CamArray HAT, UBEC power, UART to the Pixhawk.
const yT = F.topY1, yPx = yT + 3, yD = yT + DECK.h + DECK.t;        // deck top surface
const SO = 10, yB = yD + SO, yBT = yB + 1.6;                         // board bottom / top (10 mm standoffs)
const [PX, HX] = [DECK.pi[0], DECK.hat[0]];
const pinX = n => PX - 10 - 9.5 * 2.54 + Math.floor((n - 1) / 2) * 2.54, pinZ = n => (n % 2 ? -23.23 : -25.77);
const pinTop = n => [pinX(n), yBT + 9.5, pinZ(n)];
const L = ['DSM', 'TELEM1', 'TELEM2', 'USB', 'SPI', 'POWER', 'SWITCH', 'BUZZER'];
const zPort = nm => -81.5 / 2 + 6 + (81.5 - 12) / L.length * (L.indexOf(nm) + 0.5);

const used = { 2: ['5 V', 'UBEC +', 'red'], 4: ['5 V', 'UBEC +', 'red'], 6: ['GND', 'UBEC −', 'black'], 9: ['GND', 'UBEC −', 'black'], 8: ['TXD', '→ TELEM2 pin 3 (RX)', 'yellow'], 10: ['RXD', '← TELEM2 pin 2 (TX)', 'green'], 14: ['GND', '↔ TELEM2 pin 6', 'black'] };
const col = { red: '#c92a2a', black: '#1c1c1e', yellow: '#d8a915', green: '#2f9a4a' };
let pins = '';
for (let n = 1; n <= 40; n++) {
  const c = Math.floor((n - 1) / 2), x = 20 + c * 14, y = n % 2 ? 58 : 40, u = used[n];
  pins += `<circle cx="${x}" cy="${y}" r="5.2" fill="${u ? col[u[2]] : 'var(--chip)'}" stroke="${u ? 'var(--ink)' : 'var(--line)'}" stroke-width="${u ? 1.4 : 1}"/>`;
  if (u) pins += `<text x="${x}" y="${n % 2 ? 80 : 26}" text-anchor="middle" font-size="9" font-family="var(--f-mono)" fill="var(--ink)">${n}</text>`;
}
const gpioInset = `<h2>GPIO pins used</h2><div class="inset" style="overflow-x:auto"><svg viewBox="0 0 300 92" style="min-width:300px" role="img" aria-label="Raspberry Pi 5 header: pins 2 and 4 UBEC 5 V, 6 and 9 UBEC ground, 8 TXD, 10 RXD, 14 ground to the Pixhawk TELEM2">
<rect x="10" y="30" width="276" height="38" rx="4" fill="none" stroke="var(--line)"/>
<text x="10" y="90" font-size="9" fill="var(--muted)" font-family="var(--f-body)">pin 1 end (away from the USB ports) · even pins on the board edge</text>${pins}</svg></div>
<div class="tbl-wrap"><table class="bom"><thead><tr><th>Pin</th><th>Name</th><th>Wire to</th></tr></thead><tbody>
${Object.entries(used).sort((a, b) => a[0] - b[0]).map(([n, [nm, to, c]]) => `<tr><td class="num">${n}</td><td>${nm}</td><td><span style="display:inline-block;width:9px;height:9px;border-radius:5px;background:${col[c]};margin-right:6px;vertical-align:0"></span>${to}</td></tr>`).join('')}
</tbody></table></div>
<div class="note" style="margin-top:8px"><b>Pin plan:</b> <code>docs/wiring.md</code> lists pin 14 for both the UBEC ground and the TELEM2 ground, and pin 4 for both the UBEC and the projector. One Dupont plug fits on a pin, so this guide uses 2 + 4 (5 V) and 6 + 9 (GND) for the UBEC, 8 / 10 / 14 for the UART, and powers the projector from the UBEC output directly.</div>`;

const K = new Kit({
  eyebrow: 'Exploded view 4 of 7', title: 'Pi 5 deck: Pi, cooler, CamArray HAT, power',
  lede: 'A printed deck stands on four posts over the Pixhawk and carries the Raspberry Pi 5 and the Arducam CamArray HAT side by side. The 5 V UBEC sits inside the frame and powers the Pi through its GPIO header. Three wires join the Pi\'s UART to the Pixhawk\'s TELEM2.',
  overview: 'Top plate and Pixhawk shown see-through. Drone front is towards the bottom-right.',
  view: { pos: [540, 520, -620], target: [0, 75, -5] },
  extra: gpioInset,
  measure: ['Top-plate hole positions for the four deck posts (drawn at ±52 / ±14 mm). Print the deck with the legs where your plate has holes.', 'UBEC output with a multimeter before it touches the Pi: 5.0–5.2 V.', 'IR projector voltage before you connect it to the UBEC splice.', 'CamArray HAT hole spacing: drawn as the standard 58 × 49 mm HAT pattern; check with a ruler.'],
  sources: 'Pi 5: 85 × 56 mm, M2.5 holes 58 × 49 mm, CAM/DISP connectors are 22-pin. CamArray HAT 65 × 56 mm, kit includes 4 × M2.5 × 10 nylon standoffs, nuts and screws; it connects by ribbon only (Arducam docs: Pi 5 uses the CAM 1 port by default). Pins and UART: <code>docs/wiring.md</code> §1, §3, §5.',
});

K.part('ctx', group(at(topPlate(), 0, F.topY0, 0), at(pixhawk(), 0, yPx, 0)), { ghost: true });

// 1 deck + 2 M3 x 25 posts + 3 nuts in the pockets
K.part('deck', at(deck(), 0, yT, 0), { explode: [0, 40, 0] });
const posts = new THREE.Group(), pn = new THREE.Group();
for (const [x, z] of DECK.legs) { const s = screw(3, 25, M.steel); s.rotation.x = Math.PI; s.position.set(x, F.topY0, z); posts.add(s); pn.add(at(nut(3), x, yD - 2.6, z)); }
K.part('posts', posts, { explode: [0, -45, 0], perChild: true });
K.part('pnuts', pn, { explode: [0, 75, 0], perChild: true });
// 4 Pi 5 + 5 cooler
const pi = at(pi5(false), PX, yB, 0); K.part('pi', pi, { explode: [0, 90, 0] });
K.part('cool', at(activeCooler(), PX, yB, 0), { explode: [0, 112, 0] });
// 6 standoffs, 7 nuts under the deck, 8 screws (Pi and HAT)
const so = new THREE.Group(), sn = new THREE.Group(), ss = new THREE.Group();
for (const x of [PX - 39, PX + 19, HX - 29, HX + 29]) for (const z of [-24.5, 24.5]) {
  so.add(at(standoff(2.5, SO, M.nylonW, 'MF'), x, yD, z));
  sn.add(at(nut(2.5, M.nylonW), x, yD - DECK.t - 2, z));
  ss.add(at(screw(2.5, 6, M.nylonW, 'pan'), x, yBT, z));
}
K.part('so', so, { explode: [0, 50, 0], perChild: true });
K.part('sn', sn, { explode: [0, -40, 0], perChild: true });
K.part('ss', ss, { explode: [0, 125, 0], perChild: true });
// 9 HAT
K.part('hat', at(camArrayHat(), HX, yB, 0), { explode: [0, 90, 0] });
// 10 HAT -> Pi ribbon, 11 camera ribbons
K.part('hrib', ribbon([[HX, yBT + 3, 25], [HX, yBT + 12, 36], [20, yBT + 22, 36], [-14, yBT + 16, 26], [PX + 19.5, yBT + 4, 13]], 13, M.ffc, [0, 1, 0]), { assembledOnly: true });
const cr = new THREE.Group();
for (const [x, k] of [[HX - 14, 0], [HX + 14, 1]]) cr.add(ribbon([[74 + k * 4, 6, -24], [82 + k * 6, 30, -40 - k * 3], [x, yBT + 14, -42 - k * 3], [x, yBT + 3, -29]], 16, M.ffc, [0, 0.3, 1]));
K.part('crib', cr, { assembledOnly: true });
// 12 UBEC inside the frame + 13 its output leads to the header + projector splice
const ub = at(ubec(), 0, F.t + 5, -38); K.part('ubec', ub, { explode: [0, -30, -60] });
const ul = new THREE.Group();
for (const [n, m, dz] of [[2, M.wRed, -2], [4, M.wRed, 0], [6, M.wBlack, 2], [9, M.wBlack, 4]]) {
  const [x, y, z] = pinTop(n);
  ul.add(wire([[-23, F.t + 5, -38 + dz], [-46, 12, -56 + dz], [-66, 34, -60], [x, y + 18, z - 18], [x, y + 9, z]], 0.6, m));
  ul.add(at(dupont(), x, y + 2, z));
}
ul.add(wire([[-23, F.t + 3, -42], [-14, -1, -52], [-4, -8, -62], [0, -10, -72]], 0.6, M.wRed), wire([[-23, F.t + 3, -44], [-12, -1, -54], [-2, -8, -64], [2, -10, -72]], 0.6, M.wBlack));
K.part('ulead', ul, { assembledOnly: true });
// 14 UART: Pixhawk TELEM2 (DF13 6-pin) -> Pi pins 8 / 10 / 14
const ua = new THREE.Group(), z2 = zPort('TELEM2');
ua.add(at(box(3, 4, 8, M.wWhite, 0.4), -27.5, yPx + 8.5, z2));
for (const [n, m, k] of [[10, M.wGreen, -1], [8, M.wYellow, 0], [14, M.wBlack, 1]]) {
  const [x, y, z] = pinTop(n);
  ua.add(wire([[-29, yPx + 8.5, z2 + k * 1.3], [-40, yPx + 10, z2 - 8 + k], [-44, yD - 4, -40 + k], [x, y + 16, z - 16], [x, y + 9, z]], 0.5, m));
  ua.add(at(dupont(), x, y + 2, z));
}
K.part('uart', ua, { assembledOnly: true });

K.label({ n: 1, part: 'deck', title: 'Printed deck (PLA)', sub: 'on 4 legs over the Pixhawk', qty: 1, spec: '190 × 66 × 3 mm, legs 20 mm', at: [0, yD, 28] });
K.label({ n: 2, part: 'posts', title: 'M3 × 25 screws (posts)', sub: 'up from under the top plate, through each leg', qty: 4, spec: 'component list M3 × 25', at: [52, F.topY0 - 3, -14] });
K.label({ n: 3, part: 'pnuts', title: 'M3 nuts', sub: 'in the hex pockets on the deck top', qty: 4, at: [-52, yD + 1, -14] });
K.label({ n: 4, part: 'pi', title: 'Raspberry Pi 5 (8 GB)', sub: 'left half of the deck, USB-C to the back', qty: 1, spec: '85 × 56 mm; 64 GB microSD flashed first', at: [PX - 30, yBT, 20] });
K.label({ n: 5, part: 'cool', title: 'Active cooler', sub: 'clips onto the Pi before it goes on the deck', qty: 1, spec: 'fan cable → Pi FAN socket', at: [PX + 7, yBT + 10, 3] });
K.label({ n: 6, part: 'so', title: 'M2.5 × 10 nylon standoffs', sub: 'male end down through the deck', qty: 8, spec: '4 for the Pi + 4 for the HAT (HAT kit has 4)', at: [PX + 19, yD + 5, -24.5] });
K.label({ n: 7, part: 'sn', title: 'M2.5 nylon nuts', sub: 'under the deck on each standoff', qty: 8, at: [HX + 29, yD - 4, 24.5] });
K.label({ n: 8, part: 'ss', title: 'M2.5 × 6 nylon screws', sub: 'through the board into each standoff', qty: 8, at: [HX - 29, yBT + 2, -24.5] });
K.label({ n: 9, part: 'hat', title: 'Arducam CamArray HAT', sub: 'right half of the deck, camera ports to the front', qty: 1, spec: '65 × 56 mm (B0266 kit)', at: [HX + 20, yBT, 10] });
K.label({ n: 10, part: 'hrib', title: 'HAT → Pi ribbon, 300 mm', sub: 'HAT "to Pi" port → Pi CAM/DISP 1', qty: 1, spec: '22 → 22 pin, in the kit', at: [20, yBT + 22, 36] });
K.label({ n: 11, part: 'crib', title: 'Camera ribbons from the wedge', sub: 'left camera → port A, right → port B', qty: 2, spec: 'from the camera-mount guide', at: [HX + 14, yBT + 14, -45] });
K.label({ n: 12, part: 'ubec', title: 'UBEC 5 V 5 A', sub: 'inside the frame at the front, on foam tape', qty: 1, spec: 'input = the lead from guide 1', at: [10, F.t + 10, -38] });
K.label({ n: 13, part: 'ulead', title: 'UBEC → Pi header leads', sub: '5 V on pins 2 + 4, GND on 6 + 9; second pair → IR projector', qty: 1, spec: 'female Dupont, 20 AWG', at: [-66, 34, -60] });
K.label({ n: 14, part: 'uart', title: 'UART lead: TELEM2 → Pi', sub: 'DF13 6-pin → pins 8 / 10 / 14', qty: 1, spec: 'leave TELEM2 pin 1 (5 V) unconnected', at: [-44, yD - 4, -40] });

K.steps([
  { title: 'Print the deck and stand it on four posts', parts: ['deck', 'posts', 'pnuts'],
    do: ['Print the deck flat in PLA, 3 walls, 30 % infill. Legs must line up with four free top-plate holes.', 'M3 × 25 from under the top plate, up through each leg. A nut in each hex pocket on top.'],
    check: 'The deck does not touch the Pixhawk (≈ 2 mm gap) and the Pixhawk USB port is still reachable.' },
  { title: 'Prepare the Pi 5', parts: ['pi', 'cool'], view: { pos: [-120, 230, -260], target: [PX, yB, 0] },
    do: ['Flash the 64 GB microSD (Raspberry Pi OS Bookworm 64-bit) and run <code>pi/setup_pi.sh</code> on the bench first.', 'Fit the active cooler: peel the thermal pads\' film, push the two spring pins through the Pi\'s cooler holes, plug the fan cable into the FAN socket.'] },
  { title: 'Pi and HAT onto the deck', parts: ['so', 'sn', 'ss', 'hat'],
    do: ['Eight nylon standoffs, male end down through the deck, nylon nut underneath.', 'Pi on the left four (USB-C to the back), HAT on the right four (camera ports to the front).', 'Nylon M2.5 × 6 screws on top. Finger-tight: nylon strips easily.'] },
  { title: 'Ribbons: HAT to Pi, cameras to HAT', parts: ['hrib', 'crib'], view: { pos: [260, 230, -170], target: [20, yB, 0] },
    do: ['300 mm kit ribbon from the HAT\'s "to Pi" port to the Pi\'s <b>CAM/DISP 1</b> socket (the Arducam overlay uses CAM 1 by default).', 'Camera ribbons up the right side: left camera → port A, right camera → port B.', 'Each latch: lift, insert to the stop with the contacts facing the contacts, press the latch down.'],
    warn: 'Pi 5 sockets are the small 22-pin type. Don\'t force a 15-pin ribbon in.' },
  { title: 'UBEC power to the Pi', parts: ['ubec', 'ulead'], view: { pos: [-260, 160, -330], target: [-40, 30, -30] },
    do: ['UBEC inside the frame at the front, on foam tape, away from the Pixhawk.', 'Input: the thin lead soldered in guide 1.', 'Output: red to pins 2 and 4, black to pins 6 and 9. Splice a second red/black pair for the IR projector.'],
    warn: 'Measure 5.0–5.2 V at the UBEC output with a multimeter BEFORE plugging into the Pi. A wrong UBEC kills the Pi at once.',
    check: 'Pi boots on battery; <code>vcgencmd get_throttled</code> prints 0x0 (no undervoltage).' },
  { title: 'UART to the Pixhawk (TELEM2)', parts: ['uart'], view: { pos: [-280, 200, -260], target: [-50, 45, -20] },
    do: ['DF13 6-pin plug into TELEM2. Use only three wires: pin 2 (TX) → Pi pin 10, pin 3 (RX) → Pi pin 8, pin 6 (GND) → Pi pin 14.', 'Tape off TELEM2 pin 1 (5 V): the Pi has its own supply.'],
    check: 'In QGC MAVLink Inspector: HEARTBEAT from the Pi\'s component, DISTANCE_SENSOR arriving ≥ 10 Hz once the vision service runs.' },
]);
K.start();
