// Page: the whole drone, every sub-assembly in its final place, exploded by layer. Cables appear when assembled.
const yT = F.topY1, yPx = yT + 3, yD = yT + DECK.h + DECK.t, yB = yD + 10, yBT = yB + 1.6, [PX, HX] = [DECK.pi[0], DECK.hat[0]];
const WZ = -67, d = WEDGE.d.clone(), u = WEDGE.u.clone(), mid = WEDGE.mid.clone().add(V(0, 0, WZ));
const BZ = 20, BY = -14, MX = -36, MZ = 50;
const L = ['DSM', 'TELEM1', 'TELEM2', 'USB', 'SPI', 'POWER', 'SWITCH', 'BUZZER'];
const zPort = nm => -81.5 / 2 + 6 + (81.5 - 12) / L.length * (L.indexOf(nm) + 0.5);
const pinX = n => PX - 10 - 9.5 * 2.54 + Math.floor((n - 1) / 2) * 2.54, pinZ = n => (n % 2 ? -23.23 : -25.77);
const out = (sx, sz, r) => diagPt(sx, sz, r).toArray();

const K = new Kit({
  eyebrow: 'Exploded view 7 of 7', title: 'Whole drone: every part in its place',
  lede: 'All six sub-assemblies together, exploded by layer: landing gear and battery at the bottom, the frame in the middle, then the Pixhawk, the Pi deck and the props on top, with the camera wedge out in front. Press Assemble to close it up; the cables appear once the parts are in place.',
  overview: 'Exploded by layer. Front (red arms, camera wedge) is towards the bottom-right. Cables show when assembled.',
  view: { pos: [980, 720, -1080], target: [0, 45, 0] },
  topNote: 'Each step below is one of the detailed guides. Open that guide for every screw and nut; this page shows how the sub-assemblies stack and where the cables run.',
  extra: `<h2>Cable runs (shown when assembled)</h2><div class="tbl-wrap"><table class="bom"><thead><tr><th>Cable</th><th>Route</th></tr></thead><tbody>
<tr><td>Camera ribbons ×2</td><td>Wedge window → under the plate → round the right side edge → up to the HAT ports A / B</td></tr>
<tr><td>HAT → Pi</td><td>Across the deck, HAT "to Pi" → Pi CAM/DISP 1</td></tr>
<tr><td>UBEC → Pi</td><td>Inside the front of the frame → up the front-left → Pi pins 2, 4 (5 V), 6, 9 (GND)</td></tr>
<tr><td>UART</td><td>Pixhawk TELEM2 (left side) → up in front of the deck → Pi pins 8, 10, 14</td></tr>
<tr><td>MTF-01</td><td>Rear-left corner → up through the side gap → TELEM1</td></tr>
<tr><td>ESC signals ×4</td><td>Along each arm → centre → MAIN OUT 1–4 at the back</td></tr>
<tr><td>PPM · power</td><td>Receiver and power module inside → up the back → RC IN and POWER</td></tr></tbody></table></div>`,
  sources: 'Same parts and sizes as guides 1–6; see each guide\'s source notes.',
});

// --- frame layer
K.part('gear', group(landingGear(-1), landingGear(1)), { explode: [0, -150, 0] });
K.part('bottom', bottomPlate());
for (const [sx, sz, nm] of DIAG) K.part('arm' + nm, arm(sx, sz, sz < 0 ? M.red : M.white), { explode: out(sx, sz, 60) });
K.part('top', at(topPlate(), 0, F.topY0, 0), { explode: [0, 50, 0] });
// --- motors, props, ESCs
const PROPDIR = { FR: 1, RL: 1, FL: -1, RR: -1 };
for (const [sx, sz, nm] of DIAG) {
  const p = diagPt(sx, sz, F.armR), o = diagPt(sx, sz, 60), ang = -Math.atan2(sz, sx);
  K.part('mot' + nm, at(motor2212(), p.x, F.topY0, p.z), { explode: [o.x, 70, o.z] });
  const pr = at(prop1045(PROPDIR[nm], sz < 0 ? M.propO : M.propK), p.x, F.topY0 + 29.7, p.z); pr.rotation.y = ang + 0.6;
  K.part('prop' + nm, pr, { explode: [o.x, 120, o.z] });
  const e = esc30(), q = diagPt(sx, sz, 150); e.rotation.set(Math.PI, ang, 0, 'YXZ'); e.position.set(q.x, 3.1, q.z);
  K.part('esc' + nm, e, { explode: [o.x, -45, o.z] });
}
// --- flight controller layer
K.part('px', group(...[-16, 16].flatMap(x => [-28, 28].map(z => at(foamPad(), x, yT + 1.5, z))), at(pixhawk(), 0, yPx, 0)), { explode: [0, 100, 0] });
const pm = powerModule(); pm.rotation.y = Math.PI / 2; pm.position.set(0, F.t + 5, 52); K.part('pm', pm, { explode: [0, 0, 140] });
const rx = fsia6b(); rx.rotation.y = -Math.PI / 2; rx.position.set(-36, F.t, 0); K.part('rx', rx, { explode: [-170, 0, 0] });
K.part('bz', group(at(buzzer(), -34, yT, 50), at(safetySwitch(), 34, yT, 50)), { explode: [0, 75, 60] });
// --- Pi deck layer
K.part('deck', at(deck(), 0, yT, 0), { explode: [0, 150, 0] });
K.part('pi', at(pi5(true), PX, yB, 0), { explode: [0, 200, 0] });
K.part('hat', at(camArrayHat(), HX, yB, 0), { explode: [0, 200, 0] });
K.part('ubec', at(ubec(), 0, F.t + 5, -38), { explode: [0, 0, -110] });
// --- camera wedge
const basis = new THREE.Matrix4().makeBasis(V(1, 0, 0), d, u);
const onFace = (o, x, lift = 0) => { o.quaternion.setFromRotationMatrix(basis); o.position.copy(mid).add(V(x, 0, 0)).addScaledVector(d, -1 + lift); return o; };
const ir = onFace(irProjector(), 0, 1.2); ir.scale.setScalar(0.8);
K.part('cam', group(at(camWedge(WEDGE_STL), 0, 0, WZ), onFace(ov9281('L'), -30), onFace(ov9281('R'), 30), ir), { explode: [0, -60, -150] });
// --- underside
K.part('bat', group(at(box(40, 2, 120, M.rubber, 0.5), 0, -1, BZ), at(lipo(), 0, BY, BZ), (() => { const s = zipTie(46, 29, M.velcro, 20); s.rotation.y = Math.PI / 2; s.position.set(0, (F.t + BY - 12) / 2, 0); return s; })()), { explode: [0, -100, 60] });
K.part('mtf', at(mtf01(), MX, -1, MZ), { explode: [-90, -60, 60] });

// --- cables (visible when assembled)
const cab = new THREE.Group();
const rib = (x, pts) => { const c0 = mid.clone().add(V(x, 0, 0)).addScaledVector(u, 15.5).addScaledVector(d, -3); cab.add(ribbon([c0.toArray(), c0.clone().addScaledVector(d, -7).toArray(), ...pts], 16, M.ffc, [0, 1, 0])); };
rib(-30, [[-30, -16, -75], [-30, -11, -60], [10, -11, -56], [48, -9, -42], [66, -8, -30], [73, -2, -26], [75, 14, -24], [80, 40, -38], [HX - 14, yBT + 14, -42], [HX - 14, yBT + 3, -29]]);
rib(30, [[30, -16, -75], [30, -9.5, -62], [46, -8.5, -42], [63, -8, -28], [77, -2, -22], [79, 14, -20], [86, 40, -36], [HX + 14, yBT + 14, -40], [HX + 14, yBT + 3, -29]]);
cab.add(ribbon([[HX, yBT + 3, 25], [HX, yBT + 12, 36], [20, yBT + 22, 36], [-14, yBT + 16, 26], [PX + 19.5, yBT + 4, 13]], 13, M.ffc, [0, 1, 0]));
for (const [n, m, dz] of [[2, M.wRed, -2], [4, M.wRed, 0], [6, M.wBlack, 2], [9, M.wBlack, 4]]) cab.add(wire([[-23, F.t + 5, -38 + dz], [-46, 12, -56 + dz], [-66, 34, -60], [pinX(n), yBT + 27.5, pinZ(n) - 18], [pinX(n), yBT + 18.5, pinZ(n)]], 0.6, m));
for (const [n, m, k] of [[10, M.wGreen, -1], [8, M.wYellow, 0], [14, M.wBlack, 1]]) cab.add(wire([[-29, yPx + 8.5, zPort('TELEM2') + k * 1.3], [-40, yPx + 10, zPort('TELEM2') - 8 + k], [-44, yD - 4, -40 + k], [pinX(n), yBT + 25.5, pinZ(n) - 16], [pinX(n), yBT + 18.5, pinZ(n)]], 0.5, m));
for (const [dd, m] of [[-1.5, M.wRed], [-0.5, M.wBlack], [0.5, M.wYellow], [1.5, M.wGreen]]) cab.add(wire([[MX + dd, -3, MZ + 15], [MX - 4 + dd, -2, MZ + 22], [-60 + dd, 6, 46], [-40 + dd, 18, 20], [-26.5, yPx + 8.5, zPort('TELEM1') + dd]], 0.45, m));
for (let i = 0; i < 4; i++) { const [sx, sz] = DIAG[i], a = diagPt(sx, sz, 28), x = (i + 2 - 7.5) * 2.54; [[M.wBrown, -1], [M.wRed, 0], [M.wOrange, 1]].forEach(([m, dd]) => cab.add(wire([[a.x, 14, a.z], [a.x * 0.6, 20, 46 + dd], [x, yPx + 4 + dd * 0.8, 48]], 0.45, m))); }
cab.add(wire([[6, F.t + 8, 46], [14, 18, 36], [-20, 24, 30], [-30, yPx + 3, zPort('POWER') + 4], [-26.5, yPx + 8.5, zPort('POWER')]], 0.9, M.wWhite));
K.part('cables', cab, { assembledOnly: true });

K.label({ n: 1, part: 'gear', title: 'Printed landing gear', sub: '120 mm, bolted under the bottom plate', qty: 2, at: [88, -114, 40] });
K.label({ n: 2, part: 'bottom', title: 'Bottom plate (power board)', sub: 'all power joins here', qty: 1, at: [50, F.t, 30] });
K.label({ n: 3, part: 'armFR', title: 'Arms: red front, white rear', sub: '450 mm motor to motor', qty: 4, at: out(1, -1, 160).map((v, i) => i === 1 ? 22 : v) });
K.label({ n: 4, part: 'motFL', title: '2212 1000KV motors', sub: 'M1 FR, M2 RL, M3 FL, M4 RR', qty: 4, at: out(-1, -1, F.armR).map((v, i) => i === 1 ? F.topY0 + 16 : v) });
K.label({ n: 5, part: 'propFR', title: '10 × 4.5 props', sub: 'orange front pair; CCW on M1/M2', qty: 4, at: out(1, -1, F.armR + 80).map((v, i) => i === 1 ? F.topY0 + 33 : v) });
K.label({ n: 6, part: 'escRR', title: '30 A ESCs', sub: 'zip-tied under each arm', qty: 4, at: out(1, 1, 150).map((v, i) => i === 1 ? 2 : v) });
K.label({ n: 7, part: 'top', title: 'Top plate', qty: 1, sub: 'Pixhawk, buzzer, switch, deck posts', at: [-40, yT, 40] });
K.label({ n: 8, part: 'px', title: 'Pixhawk 2.4.8', sub: 'centre, arrow forward, on foam', qty: 1, at: [20, yPx + 15.5, -20] });
K.label({ n: 9, part: 'pm', title: 'Power module', sub: 'inside the frame, back', qty: 1, at: [0, F.t + 9, 60] });
K.label({ n: 10, part: 'rx', title: 'FS-iA6B receiver', sub: 'inside the frame, left', qty: 1, at: [-36, F.t + 15, -10] });
K.label({ n: 11, part: 'deck', title: 'Printed Pi deck', sub: 'on 4 posts over the Pixhawk', qty: 1, at: [0, yD, 30] });
K.label({ n: 12, part: 'pi', title: 'Raspberry Pi 5 + cooler', sub: 'left half of the deck', qty: 1, at: [PX - 30, yBT, 20] });
K.label({ n: 13, part: 'hat', title: 'CamArray HAT', sub: 'right half of the deck', qty: 1, at: [HX + 20, yBT, 10] });
K.label({ n: 14, part: 'ubec', title: 'UBEC 5 V 5 A', sub: 'inside the frame, front', qty: 1, at: [10, F.t + 10, -46] });
K.label({ n: 15, part: 'cam', title: 'Camera wedge + 2 × OV9281 + IR', sub: 'under the front edge, 60° down', qty: 1, at: mid.clone().add(V(30, 0, 0)).addScaledVector(d, 22).toArray() });
K.label({ n: 16, part: 'bat', title: '3S 3300 mAh LiPo', sub: 'under the plate, strapped', qty: 1, at: [21, BY, BZ + 30] });
K.label({ n: 17, part: 'mtf', title: 'MicoAir MTF-01', sub: 'under the rear-left corner', qty: 1, at: [MX, -15, MZ - 6] });
K.label({ n: 18, part: 'bz', title: 'Buzzer + safety switch', sub: 'top plate, behind the Pixhawk', qty: 2, at: [34, yT + 9, 50] });

K.steps([
  { title: 'Frame and landing gear (guide 1)', parts: ['gear', 'bottom', 'armFR', 'armRL', 'armFL', 'armRR', 'top'], do: ['Solder the power leads, fit the arms between the plates, bolt on the 120 mm gear. Details: <a href="frame.html">Frame guide</a>.'] },
  { title: 'Motors, ESCs, props (guide 2)', parts: ['motFR', 'motRL', 'motFL', 'motRR', 'escFR', 'escRL', 'escFL', 'escRR', 'propFR', 'propRL', 'propFL', 'propRR'], do: ['Motors on the pads, ESCs under the arms, bullets in. Props stay off until the tethered test. Details: <a href="motor-arm.html">Motor arm guide</a>.'] },
  { title: 'Flight controller (guide 3)', parts: ['px', 'pm', 'rx', 'bz'], do: ['Pixhawk on foam, arrow forward. Power module and receiver inside the frame. Details: <a href="flight-controller.html">Flight controller guide</a>.'] },
  { title: 'Pi 5 deck (guide 4)', parts: ['deck', 'pi', 'hat', 'ubec'], do: ['Deck on four posts, Pi and HAT on standoffs, UBEC inside the front. Details: <a href="pi-deck.html">Pi 5 deck guide</a>.'] },
  { title: 'Camera mount (guide 5)', parts: ['cam'], do: ['Wedge under the front edge, both boards on VHB, projector between them, focus and lock. Details: <a href="camera-mount.html">Camera mount guide</a>.'] },
  { title: 'Underside (guide 6)', parts: ['bat', 'mtf'], do: ['Battery strapped under the plate, MTF-01 under the rear-left corner. Details: <a href="underside.html">Underside guide</a>.'] },
  { title: 'Cables and final checks', parts: ['cables'], view: { pos: [520, 380, -560], target: [0, 20, -10] },
    do: ['Route every cable as in the table below. Tie them down every 5 cm; nothing may reach a prop disc.', 'Props off. Battery in. Check: Pixhawk boots (tune), Pi boots, both camera views, MAVLink heartbeat from the Pi in QGC.'],
    check: 'Lift by the top-plate centre: the drone hangs level. Shake it: nothing rattles, no cable moves.' },
]);
K.start();
