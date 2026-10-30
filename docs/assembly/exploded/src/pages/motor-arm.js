// Page: one motor arm (front-right, motor 1): motor, ESC, wires, prop. The other three are the same.
const Q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI / 4);   // local +X (along the arm) -> front-right diagonal
const Wd = (x, y, z) => V(x, y, z).applyQuaternion(Q);
const Wa = (x, y, z) => Wd(x, y, z).toArray();
function place(obj, x, y, z) { obj.position.copy(Wd(x, y, z)); obj.rotation.y += Math.PI / 4; return obj; }
const R = F.armR, yPad = F.topY0, armBot = r => F.topY0 - (26 - 12 * (r - F.rootR1) / (F.armR - 16 - F.rootR1));

const svgInset = `<h2>Motor numbers and spin</h2><div class="inset"><svg viewBox="0 0 320 300" role="img" aria-label="Top view of the quad: motor 1 front-right CCW, 2 rear-left CCW, 3 front-left CW, 4 rear-right CW">
<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--accent)"/></marker></defs>
<text x="160" y="18" text-anchor="middle" font-family="var(--f-display)" font-weight="700" font-size="15" letter-spacing="2" fill="var(--ink)">FRONT</text>
<path d="M160 26 L160 46" stroke="var(--ink)" stroke-width="2" marker-end="url(#ah)"/>
<line x1="80" y1="70" x2="240" y2="230" stroke="var(--muted)" stroke-width="10" stroke-linecap="round"/><line x1="240" y1="70" x2="80" y2="230" stroke="var(--muted)" stroke-width="10" stroke-linecap="round"/>
<rect x="128" y="118" width="64" height="64" rx="8" fill="var(--chip)" stroke="var(--line)"/><text x="160" y="155" text-anchor="middle" font-size="11" fill="var(--muted)" font-family="var(--f-mono)">Pixhawk ↑</text>
${[[240, 70, 1, 'CCW', 1], [80, 230, 2, 'CCW', 1], [80, 70, 3, 'CW', -1], [240, 230, 4, 'CW', -1]].map(([x, y, n, d, s]) => `
<circle cx="${x}" cy="${y}" r="44" fill="none" stroke="var(--line)" stroke-dasharray="4 4"/>
<path d="M${x + s * 0} ${y - 34} A34 34 0 0 ${s > 0 ? 0 : 1} ${x - s * 34} ${y}" fill="none" stroke="var(--accent)" stroke-width="2.4" marker-end="url(#ah)"/>
<circle cx="${x}" cy="${y}" r="17" fill="${n === 1 ? 'var(--accent)' : 'var(--ink)'}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="var(--f-mono)" font-weight="600" font-size="15" fill="${n === 1 ? '#fff' : 'var(--paper)'}">${n}</text>
<text x="${x}" y="${y + (y < 150 ? -50 : 62)}" text-anchor="middle" font-size="12" font-family="var(--f-body)" fill="var(--ink)">M${n} · ${d} · MAIN OUT ${n}</text>`).join('')}
</svg></div><p class="lede" style="font-size:12.5px;margin-top:8px">PX4 quad X (<code>SYS_AUTOSTART 4001</code>), seen from above. This page shows motor 1 (highlighted). Wrong spin: swap any two of the three motor wires. Props: CCW props on M1 and M2, CW props on M3 and M4 (CW props usually carry an "R" mark on 1045 sets; check the blade twist).</p>`;

const K = new Kit({
  eyebrow: 'Exploded view 2 of 7', title: 'Motor arm: 2212 motor, 30 A ESC, prop',
  lede: 'Each arm gets one 2212 1000KV motor on top and one 30 A ESC zip-tied underneath. This page shows the front-right arm (motor 1). The other three are identical except for the spin direction and the prop.',
  overview: 'Front-right arm, seen from the front. Parts pulled apart along the dashed lines.',
  view: { pos: Wa(150, 330, -620), target: Wa(175, 45, 0) },
  extra: svgInset,
  measure: ['Motor screw length against your arm: the screw may go at most 3–4 mm into the motor base. A longer screw touches the windings and burns the motor.', 'ESC lead lengths: the motor wires must reach the bullets without strain when the arm flexes.'],
  sources: '2212 1000KV: Ø27.7 mm bell, M3 mounting on 16 / 19 mm, 3.17 mm shaft. 30 A ESC ≈ 52 × 25 × 8 mm. Prop 10 × 4.5 (254 mm). Motor order and directions: <code>docs/wiring.md</code> §2.',
});

K.part('plates', group(bottomPlate(), at(topPlate(), 0, F.topY0, 0)), { ghost: true });
K.part('armctx', arm(1, -1, M.red), { ghost: true });

// 1 motor + 2 screws
const mot = place(motor2212(), R, yPad, 0);
K.part('motor', mot, { explode: Wa(0, 45, 0) });
const ms = new THREE.Group();
for (const [hx, hz] of [[8, 0], [-8, 0], [0, 9.5], [0, -9.5]]) { const s = screw(3, 8, M.blackSteel); s.rotation.x = Math.PI; s.position.copy(Wd(R + hx, yPad - 5, hz)); ms.add(s); }
K.part('mscr', ms, { explode: [0, -55, 0], perChild: true });
// 3 ESC + 4 zip ties
const yE = armBot(150) - 4.2;
const esc = place(esc30(), 150, yE, 0); esc.rotation.x = Math.PI; esc.rotation.order = 'YXZ'; esc.rotation.set(Math.PI, Math.PI / 4, 0, 'YXZ');
K.part('esc', esc, { explode: [0, -60, 0] });
const zt = new THREE.Group();
for (const x of [138, 166]) { const top = F.topY0, bot = yE - 4.2, z = zipTie(30, top - bot); z.rotation.y = Math.PI / 2 + Math.PI / 4; z.position.copy(Wd(x, (top + bot) / 2, 0)); zt.add(z); }
K.part('zips', zt, { explode: [0, -95, 0], perChild: true });
// 5 motor wires to the ESC bullets
const ml = new THREE.Group();
[[M.wBlack, -5], [M.wRed, 0], [M.wYellow, 5]].forEach(([m, z]) => {
  ml.add(wire([Wa(R - 12, yPad + 6, z * 0.8), Wa(R - 18, yPad - 3, z), Wa(205, yE + 1, z * 1.2), Wa(192, yE, z * 1.2)], 1.1, m));
  const b = cylX(2.3, 8, M.shrinkBlack, 16); b.position.copy(Wd(194, yE, z * 1.2)); b.rotation.y = Math.PI / 4; ml.add(b);
});
K.part('mleads', ml, { explode: [0, -30, 0] });
// 6 ESC power leads (already soldered in guide 1) + 7 signal lead
const pw = group(wire([Wa(124, yE, -4), Wa(100, yE + 2, -5), Wa(70, 4, -9), Wa(64, 4, -9.6)], 1.4, M.wRed), wire([Wa(124, yE, 4), Wa(100, yE + 2, 5), Wa(70, 4, 9), Wa(64, 4, 9.6)], 1.4, M.wBlack));
K.part('power', pw, { explode: [0, -60, 0] });
const sg = new THREE.Group();
[[M.wBrown, -1.2], [M.wRed, 0], [M.wOrange, 1.2]].forEach(([m, z]) => sg.add(wire([Wa(124, yE + 2, z), Wa(95, yE + 5, z + 12), Wa(55, 12, z + 16), Wa(28, 14, z + 16)], 0.5, m)));
const plug = box(7.6, 2.6, 14, M.chip, 0.4); plug.position.copy(Wd(22, 14, 17.2)); plug.rotation.y = Math.PI / 4 + Math.PI / 2; sg.add(plug);
K.part('signal', sg, { explode: [0, -60, 0] });
// 8 prop adapter + 9 prop
const yTop = yPad + 26.7;
K.part('adapter', place(propAdapter(), R, yTop, 0), { explode: Wa(0, 80, 0) });
K.part('prop', place(prop1045(1, M.propK), R, yTop + 3, 0), { explode: Wa(0, 115, 0) });

K.label({ n: 1, part: 'motor', title: '2212 1000KV motor', sub: 'on the round pad at the arm\'s end', qty: 1, spec: 'Ø27.7 mm bell, 3.17 mm shaft', at: Wa(R + 14, yPad + 16, 0) });
K.label({ n: 2, part: 'mscr', title: 'M3 × 8 screws', sub: 'up through the pad into the motor base', qty: 4, spec: 'frame kit (16 total); max 3–4 mm into the motor', at: Wa(R + 8, yPad - 5, 0) });
K.label({ n: 3, part: 'esc', title: '30 A ESC', sub: 'under the arm, label side down', qty: 1, spec: '≈ 52 × 25 × 8 mm', at: Wa(150, yE - 4, -12) });
K.label({ n: 4, part: 'zips', title: 'Zip ties', sub: 'round arm + ESC, heads on the side', qty: 2, spec: '3 mm wide, ~150 mm long', at: Wa(166, F.topY0, 15) });
K.label({ n: 5, part: 'mleads', title: 'Motor wires → ESC bullets', sub: 'any order; swap two to reverse spin', qty: 3, spec: '3.5 mm bullet connectors', at: Wa(205, yE + 1, 6) });
K.label({ n: 6, part: 'power', title: 'ESC power leads', sub: 'already soldered to the corner pads (guide 1)', qty: 2, at: Wa(100, yE + 2, -5) });
K.label({ n: 7, part: 'signal', title: 'Signal lead (3-wire)', sub: 'to the centre → Pixhawk MAIN OUT 1', qty: 1, spec: 'red wire pulled out or taped off', at: Wa(28, 14, 17) });
K.label({ n: 8, part: 'adapter', title: 'Prop adapter (collet + cone nut)', sub: 'onto the motor shaft', qty: 1, spec: 'comes with the motor', at: Wa(R + 5, yTop + 12, 0) });
K.label({ n: 9, part: 'prop', title: '10 × 4.5 prop, CCW', sub: 'motor 1 spins counter-clockwise', qty: 1, spec: '254 mm; fit only for tethered tests', at: Wa(R + 90, yTop + 5, 0) });

K.steps([
  { title: 'Bolt the motor onto the arm', parts: ['motor', 'mscr'],
    do: ['Motor wires pointing along the arm towards the centre.', 'Four M3 × 8 screws from below, up through the round pad into the motor base. Blue thread-lock.', 'Spin the bell by hand: it must turn freely with no scraping.'],
    warn: 'Check the screw length first: put one screw through the pad and hold it against the motor. More than 3–4 mm into the base reaches the windings.' },
  { title: 'Zip-tie the ESC under the arm', parts: ['esc', 'zips'],
    do: ['ESC under the arm, motor end towards the motor.', 'Two zip ties round the arm and the ESC. Zip-tie heads on the side, not under the arm.'],
    check: 'The ESC can\'t slide along the arm when you push it.' },
  { title: 'Plug the motor wires into the ESC', parts: ['mleads'],
    do: ['Three bullets, any order. Push each one fully home.', 'Slide heat-shrink over each joint.'],
    note: 'Direction is set later in the motor test: swap two wires if it spins the wrong way.' },
  { title: 'Route the power and signal leads', parts: ['power', 'signal'],
    do: ['Power leads were soldered in guide 1; tidy them along the arm.', 'Signal lead to the centre. Pull the red pin out of the servo plug (or tape it back). Label the plug with the motor number.'],
    warn: 'Leave the red BEC wire connected on all four and the ESCs fight each other and the Pixhawk power module.' },
  { title: 'Prop adapter on, props stay off', parts: ['adapter'],
    do: ['Collet over the shaft, flat side down.', 'Keep the props OFF for all bench work: radio setup, motor test, ESC calibration.'] },
  { title: 'Props (only for the tethered test)', parts: ['prop'],
    do: ['M1 and M2 take CCW props; M3 and M4 take CW props.', 'Writing on the prop faces up. Tighten the cone nut firmly with a hex key through the hole.'],
    warn: 'Wrong prop direction = the drone flips at take-off. Check against the motor-number drawing below.',
    check: 'Motor test in QGC: spin direction matches the drawing.' },
]);
K.start();
