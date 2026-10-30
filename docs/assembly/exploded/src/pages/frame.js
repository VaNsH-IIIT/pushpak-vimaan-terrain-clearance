// Page: 450 frame + power-board leads + printed landing gear.
const K = new Kit({
  eyebrow: 'Exploded view 1 of 7', title: 'Frame: plates, arms, power leads, landing gear',
  lede: 'The 450 frame is two plates with the four arms clamped between them. The bottom plate is also the power board: the battery current reaches the ESCs through its copper pads. The tall printed landing gear bolts under the bottom plate and sets the camera height, so build it to 120 mm.',
  overview: 'All parts pulled apart. Drone front (red arms) is towards the bottom-right.',
  view: { pos: [720, 560, -820], target: [0, -10, 0] },
  topNote: '<b>Front</b> = the two red arms. Every guide uses this: "left" and "right" are the drone\'s own sides when you look forward from behind it.',
  measure: [
    'Hole pattern of your bottom plate. The landing-gear and camera-wedge holes are drawn where a 450 clone usually has free holes; use real holes, don\'t drill the power board.',
    'Height from the gear bottom to the plate underside after printing: it must be 120 mm (the vision geometry uses it).',
    'The kit\'s screw bag: the usual 450 clone has 24 × M2.5 × 6 for the arms (count may differ; fill every hole that lines up).',
  ],
  sources: 'Frame: 450 mm motor-to-motor, M2.5 × 6 arm screws and M3 × 8 motor screws (typical F450 kit contents). Plate outlines and arm profile are drawn approximately (no official drawing). Landing gear: 120 mm, rounded skids, M3 × 25 (component list; <code>docs/assembly_guide.md</code>).',
});

// 1 bottom plate
K.part('bottom', bottomPlate());
// 2 leads soldered on the pads
const leads = new THREE.Group();
leads.add(wire([[-7, 2.4, 30], [-7, 6, 42], [-7, 10, 62]], 2.2, M.wRed), wire([[7, 2.4, 30], [7, 6, 42], [7, 10, 62]], 2.2, M.wBlack));
const xt = box(16, 8, 8, M.xt60, 1.2); xt.position.set(0, 10, 68); leads.add(xt);
const escLeads = new THREE.Group();
for (const [sx, sz] of DIAG) {
  for (const [q, m] of [[-6, M.wRed], [6, M.wBlack]]) {
    const a = diagPt(sx, sz, 36, q), b = diagPt(sx, sz, 50, q * 1.4), c = diagPt(sx, sz, 64, q * 1.6);
    escLeads.add(wire([[a.x, 2.2, a.z], [b.x, 5, b.z], [c.x, 4, c.z]], 1.4, m));
  }
}
const ubecLead = group(wire([[-14, 2.2, 32], [-16, 6, 10], [-6, 6, -20], [-4, 4, -30]], 0.9, M.wRed), wire([[14, 2.2, 32], [12, 6, 10], [4, 6, -20], [2, 4, -30]], 0.9, M.wBlack));
K.part('leads', leads, { explode: [0, 30, 40] });
K.part('escLeads', escLeads, { explode: [0, 34, 0] });
K.part('ubecLead', ubecLead, { explode: [0, 42, -10] });

// 3 arms + bottom screws
const armObjs = {};
for (const [sx, sz, nm] of DIAG) {
  const a = arm(sx, sz, sz < 0 ? M.red : M.white); const out = diagPt(sx, sz, 50);
  K.part('arm' + nm, a, { explode: [out.x, 0, out.z], guides: [diagPt(sx, sz, 100).toArray().map((v, i) => i === 1 ? 14 : v)] });
}
const bScr = new THREE.Group();
for (const [sx, sz] of DIAG) for (const r of [58, 82]) for (const q of [-9, 9]) { const p = diagPt(sx, sz, r, q); const s = screw(2.5, 6, M.blackSteel); s.rotation.x = Math.PI; s.position.set(p.x, 0, p.z); bScr.add(s); }
K.part('bScr', bScr, { explode: [0, -60, 0], perChild: true });
// 4 top plate + its screws
K.part('top', at(topPlate(), 0, F.topY0, 0), { explode: [0, 90, 0] });
const tScr = new THREE.Group();
for (const [sx, sz] of DIAG) for (const q of [-9, 9]) { const p = diagPt(sx, sz, 70, q); const s = screw(2.5, 6, M.blackSteel); s.position.set(p.x, F.topY1, p.z); tScr.add(s); }
K.part('tScr', tScr, { explode: [0, 140, 0], perChild: true });
// 5 landing gear + M3 x 25 + nylock
K.part('gearL', landingGear(-1), { explode: [-40, -80, 0] });
K.part('gearR', landingGear(1), { explode: [40, -80, 0] });
const gScr = new THREE.Group(), gNut = new THREE.Group();
for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
  const s = screw(3, 25, M.steel); s.rotation.x = Math.PI; s.position.set(sx * 55, -14, sz * 12); gScr.add(s);
  const n = nut(3, M.steel, true); n.position.set(sx * 55, F.t, sz * 12); gNut.add(n);
}
K.part('gScr', gScr, { explode: [0, -150, 0], perChild: true });
K.part('gNut', gNut, { explode: [0, 50, 0], perChild: true });

const pFR = diagPt(1, -1, 150), pRL = diagPt(-1, 1, 150), pB = diagPt(1, 1, 82, 9), pT = diagPt(-1, -1, 70, 9);
K.label({ n: 1, part: 'bottom', title: 'Bottom plate = power board', sub: 'copper pads face up', qty: 1, spec: '≈ 138 × 138 mm, from the 450 frame kit', at: [-60, F.t, -10] });
K.label({ n: 2, part: 'leads', title: 'Power-module output lead (XT60)', sub: 'soldered to the big centre pads, + and −', qty: 1, spec: '12–14 AWG, female XT60', at: [0, 10, 72] });
K.label({ n: 3, part: 'escLeads', title: 'ESC power leads', sub: 'one red/black pair on each corner pad set', qty: 4, spec: 'come with the 30 A ESCs', at: diagPt(1, 1, 60, 8).toArray().map((v, i) => i === 1 ? 4 : v) });
K.label({ n: 4, part: 'ubecLead', title: 'UBEC input lead', sub: 'second wire pair on the centre pads', qty: 1, spec: '18–20 AWG', at: [-6, 6, -20] });
K.label({ n: 5, part: 'armFR', title: 'Front arms (red)', sub: 'front-left and front-right', qty: 2, spec: 'motor centres 225 mm from the frame centre', at: [pFR.x, 22, pFR.z] });
K.label({ n: 6, part: 'armRL', title: 'Rear arms (white)', sub: 'rear-left and rear-right', qty: 2, at: [pRL.x, 22, pRL.z] });
K.label({ n: 7, part: 'bScr', title: 'M2.5 × 6 screws, bottom', sub: 'up through the bottom plate into each arm', qty: 16, spec: 'frame kit, blue thread-lock', at: [pB.x, -6, pB.z] });
K.label({ n: 8, part: 'top', title: 'Top plate', sub: 'closes the arms from above', qty: 1, spec: '≈ 122 × 122 mm', at: [0, F.topY1, -50] });
K.label({ n: 9, part: 'tScr', title: 'M2.5 × 6 screws, top', sub: 'down through the top plate into each arm', qty: 8, spec: 'frame kit', at: [pT.x, F.topY1 + 5, pT.z] });
K.label({ n: 10, part: 'gearL', title: 'Printed landing gear (PLA)', sub: 'skids run front to back; 120 mm tall', qty: 2, spec: 'one left, one right', at: [-88, -114, -40] });
K.label({ n: 11, part: 'gScr', title: 'M3 × 25 screws', sub: 'up through the gear bosses and the plate', qty: 4, spec: 'component list M3 × 25', at: [55, -14, 12] });
K.label({ n: 12, part: 'gNut', title: 'M3 nylock nuts', sub: 'on top of the bottom plate, inside the frame', qty: 4, at: [55, F.t + 4, -12] });

const STEPS = [
  { title: 'Lay out the bottom plate', parts: ['bottom'], view: { pos: [300, 330, -360], target: [0, 0, 0] },
    do: ['Copper pads facing up. Decide the front now: the red arms will go on the two front corners.', 'Sort the screws: M2.5 × 6 (arms), M3 × 25 (landing gear), M3 × 10 (camera wedge).'] },
  { title: 'Solder the power leads', parts: ['leads', 'escLeads', 'ubecLead'], view: { pos: [220, 300, -260], target: [0, 0, 10] },
    do: ['Tin every pad and every wire end first (iron ~350 °C, 60/40 solder).', 'Big centre pads: the power-module output lead (XT60), red on +, black on −.', 'Each corner: one ESC\'s red/black pair. Add the thin UBEC input pair on the centre pads too.', 'Heat-shrink nothing yet; check before closing the frame.'],
    warn: 'Red to + and black to − on every pad. A swapped ESC pair destroys the ESC the first time the battery goes in.',
    check: 'Multimeter on beep: + to − must NOT beep on any pad pair.' },
  { title: 'Fit the four arms', parts: ['armFR', 'armRL', 'armFL', 'armRR', 'bScr'],
    do: ['Red arms on the two front corners, white arms at the back. ESC leads pass under the arm roots towards the motors.', 'Screws from below, up through the bottom plate into each arm. A drop of blue thread-lock; snug, then a quarter turn more.'],
    warn: 'The screws cut their own thread in the plastic arm. Overtightening strips it.' },
  { title: 'Close the frame with the top plate', parts: ['top', 'tScr'],
    do: ['Top plate on the arms, same orientation as the bottom one.', 'M2.5 × 6 screws down into each arm.'],
    check: 'Twist the frame gently by two arms: no creak, no gap at the arm roots.' },
  { title: 'Print and bolt on the tall landing gear', parts: ['gearL', 'gearR', 'gScr', 'gNut'], view: { pos: [520, 60, -520], target: [0, -60, 0] },
    do: ['Print both gear halves in PLA: 4 walls, 30 % infill, skids flat on the bed.', 'M3 × 25 from below through each boss and the plate; nylock nut on top, inside the frame.', 'Skids run front to back. Keep the skid front ends behind the camera wedge so the cameras never see them.'],
    warn: 'The 120 mm height is part of the vision geometry (camera 12 cm above the gear bottom). Don\'t swap in shorter gear.',
    check: 'On a flat table all four skid ends touch. Gear bottom to plate underside = 120 mm.' },
];
K.steps(STEPS);
K.start();
