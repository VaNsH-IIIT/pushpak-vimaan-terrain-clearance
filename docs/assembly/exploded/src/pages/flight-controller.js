// Page: Pixhawk 2.4.8 on the top plate, power module and receiver inside the frame, buzzer + safety switch.
const yT = F.topY1, yPx = yT + 3;            // top-plate surface; Pixhawk base on 3 mm foam
const portZ = (i, n) => -81.5 / 2 + 6 + (81.5 - 12) / n * (i + 0.5);   // z of the i-th side port (see pixhawk())
const L = ['DSM', 'TELEM1', 'TELEM2', 'USB', 'SPI', 'POWER', 'SWITCH', 'BUZZER'];
const zPort = nm => portZ(L.indexOf(nm), L.length);

const portTable = `<h2>Pixhawk port map</h2><div class="tbl-wrap"><table class="bom"><thead><tr><th>Port</th><th>Goes to</th><th>Guide</th></tr></thead><tbody>
<tr><td class="num">POWER</td><td>Power module, 6-pin cable</td><td>this one</td></tr>
<tr><td class="num">MAIN OUT 1–4</td><td>ESC 1–4 signal (signal on top row, ground bottom)</td><td>this one</td></tr>
<tr><td class="num">RC IN</td><td>FS-iA6B CH1/PPM (3-wire)</td><td>this one</td></tr>
<tr><td class="num">BUZZER · SWITCH</td><td>Buzzer · safety switch (kit)</td><td>this one</td></tr>
<tr><td class="num">TELEM2</td><td>Raspberry Pi 5 UART (pins 8 / 10 / 14)</td><td>Pi 5 deck</td></tr>
<tr><td class="num">TELEM1</td><td>MicoAir MTF-01</td><td>Underside</td></tr>
<tr><td class="num">ADC 6.6V</td><td>Sharp sensor (optional)</td><td>Underside</td></tr>
<tr><td class="num">USB</td><td>Laptop, bench setup only</td><td>–</td></tr></tbody></table></div>
<p class="lede" style="font-size:12.5px;margin-top:6px">Port order along the sides is drawn from the Pixhawk 1 layout. Clones differ: always read the name printed next to the socket.</p>`;

const K = new Kit({
  eyebrow: 'Exploded view 3 of 7', title: 'Flight controller: Pixhawk, power module, receiver',
  lede: 'The Pixhawk sits in the middle of the top plate on four foam pads, arrow forward. The power module and the receiver live inside the frame, between the plates, where they are protected. The buzzer and the safety switch go on the top plate behind the Pixhawk.',
  overview: 'Top plate and arms shown see-through. Drone front is towards the bottom-right.',
  view: { pos: [440, 430, -500], target: [0, 20, 0] },
  extra: portTable,
  measure: ['Check that the USB port is still reachable once the Pi deck is on top (you need it for QGroundControl).', 'Receiver antenna tips: at least 3 cm out of the frame, at 90° to each other.'],
  sources: 'Pixhawk 2.4.8: 81.5 × 50 × 15.5 mm. FS-iA6B: 47 × 26 × 15 mm. Power module ≈ 25 × 21 × 9 mm. Connections: <code>docs/wiring.md</code> §1–4.',
});

K.part('ctx', group(bottomPlate(), at(topPlate(), 0, F.topY0, 0), ...DIAG.map(([sx, sz]) => arm(sx, sz, M.white))), { ghost: true });

// 1 foam pads, 2 Pixhawk
const pads = new THREE.Group(); for (const x of [-16, 16]) for (const z of [-28, 28]) pads.add(at(foamPad(16, 16, 3), x, yT + 1.5, z));
K.part('pads', pads, { explode: [0, 40, 0], perChild: true });
K.part('px', at(pixhawk(), 0, yPx, 0), { explode: [0, 70, 0] });

// 3 power module inside the frame (rear), 6-pin cable up to POWER
const pm = powerModule(); pm.rotation.y = Math.PI / 2; pm.position.set(0, F.t + 5, 52);
K.part('pm', pm, { explode: [0, 0, 70] });
const pmCable = wire([[6, F.t + 8, 46], [14, 18, 36], [-20, 24, 30], [-30, yPx + 3, zPort('POWER') + 4], [-26.5, yPx + 8.5, zPort('POWER')]], 0.9, M.wWhite);
K.part('pmc', pmCable, { assembledOnly: true });
// 4 receiver inside the frame (left), PPM lead to RC IN at the back rail
const rx = fsia6b(); rx.rotation.y = -Math.PI / 2; rx.position.set(-36, F.t, 0);
K.part('rx', rx, { explode: [-80, 0, 0] });
const ppm = new THREE.Group();
[[M.wBlack, -1.2], [M.wRed, 0], [M.wWhite, 1.2]].forEach(([m, d]) => ppm.add(wire([[-36 + d, F.t + 8, 24], [-32 + d, 18, 44], [-14 + d, 24, 52], [-19.05 + d, yPx + 8, 42.5]], 0.5, m)));
K.part('ppm', ppm, { assembledOnly: true });
// 5 ESC signal leads into MAIN OUT 1-4 (rear servo rail)
const sig = new THREE.Group();
for (let i = 0; i < 4; i++) {
  const x = (i + 2 - 7.5) * 2.54, [sx, sz] = DIAG[i], a = diagPt(sx, sz, 28);
  [[M.wBrown, -1], [M.wRed, 0], [M.wOrange, 1]].forEach(([m, d]) => sig.add(wire([[a.x, 14, a.z], [a.x * 0.6, 20, 46 + d], [x, yPx + 4 + d * 0.8, 48]], 0.45, m)));
  const plug = box(2.6, 7.6, 14, M.chip, 0.4); plug.position.set(x, yPx + 8, 47.5); sig.add(plug);
}
K.part('sig', sig, { assembledOnly: true });
// 6 buzzer + safety switch
K.part('buz', at(buzzer(), -34, yT, 50), { explode: [-20, 50, 0] });
K.part('sw', at(safetySwitch(), 34, yT, 50), { explode: [20, 50, 0] });
const bzc = group(wire([[-34, yT + 4, 44], [-30, yT + 6, 26], [-26.5, yPx + 8.5, zPort('BUZZER')]], 0.6, M.wBlack), wire([[34, yT + 4, 44], [0, yT + 18, 52], [-26.5, yPx + 8.5, zPort('SWITCH')]], 0.6, M.wBlack));
K.part('bzc', bzc, { assembledOnly: true });

K.label({ n: 1, part: 'pads', title: 'Foam pads (Pixhawk kit)', sub: 'under the four corners, take out vibration', qty: 4, spec: '≈ 16 × 16 × 3 mm, 3M double-sided', at: [16, yT + 3, -28] });
K.label({ n: 2, part: 'px', title: 'Pixhawk 2.4.8', sub: 'centre of the top plate, arrow forward', qty: 1, spec: '81.5 × 50 × 15.5 mm', at: [10, yPx + 15.5, -10] });
K.label({ n: 3, part: 'pm', title: 'Power module', sub: 'inside the frame at the back; battery → module → power board', qty: 1, spec: 'XT60 in / out, comes with the Pixhawk', at: [0, F.t + 9, 52] });
K.label({ n: 4, part: 'pmc', title: '6-pin power cable', sub: 'power module → POWER port', qty: 1, at: [-20, 24, 30] });
K.label({ n: 5, part: 'rx', title: 'FlySky FS-iA6B receiver', sub: 'inside the frame, left side; antennas out at 90°', qty: 1, spec: '47 × 26 × 15 mm, double-sided tape', at: [-36, F.t + 15, -10] });
K.label({ n: 6, part: 'ppm', title: 'PPM lead (3-wire)', sub: 'receiver CH1/PPM → RC IN', qty: 1, spec: 'servo lead, signal / + / −', at: [-14, 24, 52] });
K.label({ n: 7, part: 'sig', title: 'ESC signal leads 1–4', sub: 'into MAIN OUT 1–4, ground on the bottom row', qty: 4, spec: 'from guide 2, red wire removed', at: [-5, yPx + 8, 47.5] });
K.label({ n: 8, part: 'buz', title: 'Buzzer', sub: 'top plate, rear left → BUZZER', qty: 1, at: [-34, yT + 9, 50] });
K.label({ n: 9, part: 'sw', title: 'Safety switch', sub: 'top plate, rear right → SWITCH', qty: 1, spec: 'or disable it: CBRK_IO_SAFETY 22027', at: [34, yT + 9, 50] });

K.steps([
  { title: 'Stick the foam pads on the Pixhawk', parts: ['pads'],
    do: ['One pad under each corner of the Pixhawk (not one big sheet: the pads must flex).', 'Clean the top plate where it will sit.'] },
  { title: 'Pixhawk in the centre, arrow forward', parts: ['px'], view: { pos: [150, 210, -260], target: [0, 30, 0] },
    do: ['Arrow on the case points to the front (red arms). Centre it on the plate.', 'Press down for 30 s.', 'USB port faces the left side: keep it reachable.'],
    warn: 'A Pixhawk mounted backwards or sideways flips the drone on take-off. Check the arrow twice.' },
  { title: 'Power module inside the frame', parts: ['pm', 'pmc'], view: { pos: [-120, 160, 320], target: [0, 15, 30] },
    do: ['Power module between the plates at the back, zip-tied or taped to the bottom plate.', 'Its output XT60 meets the power-board lead from guide 1; its input XT60 hangs out the back for the battery.', '6-pin cable up to the Pixhawk POWER port.'],
    note: 'The battery plugs in only after all checks in the Pi deck guide.' },
  { title: 'Receiver inside the frame', parts: ['rx', 'ppm'], view: { pos: [-330, 160, 120], target: [-20, 15, 10] },
    do: ['FS-iA6B on the bottom plate, left side, with double-sided tape. Pin end towards the back.', 'Antennas out of the left side gap, at 90° to each other, tips clear of carbon and wires.', 'PPM lead from CH1/PPM to the Pixhawk RC IN (rear rail).', 'On the FS-i6X: System → RX setup → Output mode → PPM. Aux channels: CH5 = SwA (kill), CH6 = SwC (mode).'] },
  { title: 'ESC signal leads into MAIN OUT 1–4', parts: ['sig'], view: { pos: [60, 170, 260], target: [0, 30, 40] },
    do: ['Plug ESC n into MAIN OUT n (motor numbers from guide 2).', 'Signal (white/orange) on the top row, ground (black/brown) on the bottom row.'],
    check: 'Four plugs, numbered, no red wire on any of them.' },
  { title: 'Buzzer and safety switch', parts: ['buz', 'sw', 'bzc'],
    do: ['Both on the top plate behind the Pixhawk, foam tape.', 'Buzzer → BUZZER, switch → SWITCH.'] },
]);
K.start();
