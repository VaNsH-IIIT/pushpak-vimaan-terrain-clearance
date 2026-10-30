// Page: camera mount (printed 60° wedge + 2× OV9281 + IR projector) under the front of the bottom plate.
const WZ = -67;                                   // wedge STL origin sits 67 mm ahead of the frame centre
const d = WEDGE.d.clone(), u = WEDGE.u.clone();   // optical axis (forward-down) and along-slope direction
const mid = WEDGE.mid.clone().add(V(0, 0, WZ));   // lens-plane centre between the two boards
const K = new Kit({
  eyebrow: 'Exploded view 5 of 7', title: 'Camera mount: wedge, stereo boards, IR projector',
  lede: 'The printed 60° wedge hangs under the front edge of the bottom plate. Both OV9281 boards sit in its pockets, 60 mm apart, looking 60° below horizontal. The IR dot projector sits on the strip between them. Sizes are in mm and match the real STL and datasheets; items marked "measure" are not published.',
  overview: 'All parts pulled apart along the dashed lines. Drone front is towards the bottom-left.',
  view: { pos: [430, -150, -560], target: [0, -40, -75] },
  topNote: '<b>Drone front</b> is the side the lenses face. "Left" and "right" are the drone\'s own left and right, as if you sat on it looking forward.',
  measure: [
    'OV9281 board mounting-hole spacing and where its 22-pin connector sits. The drawing uses a 34 mm square and the connector on the edge towards the frame; Arducam does not publish either.',
    'IR projector size, supply voltage and current (label or listing). The drawing is a generic 12 mm module.',
    'Lens-centre height above the bottom of the landing gear, after assembly. Put the real number into <code>config/drone.yaml</code> → <code>camera.height_above_gear_bottom_m</code> (planned 0.12 m).',
    'Lens-centre distance ahead of the frame centre (planned 0.10 m) and the tilt with a phone inclinometer (60° ± 1°).',
  ],
  sources: 'Wedge: the actual STL <code>camera_mount_arducam_ov9281_2x40mm.stl</code> (made by <code>make_camera_mount.py</code>: 60° tilt, 4 mm plates, 1 mm pockets, 2.5 mm rim). Boards 40 × 40 mm, M12 lens Φ14 × 15.6 mm (Arducam B0266 listing). Baseline 60 mm, tilt, offsets: <code>config/drone.yaml</code>.',
});

// context: bottom plate (ghost) and the two front arms
K.part('plate', bottomPlate(), { ghost: true });

// 1 wedge
const wedge = at(camWedge(WEDGE_STL), 0, 0, WZ);
K.part('wedge', wedge, { explode: [0, -55, 0] });
const EXW = V(0, -55, 0);

// 2 screws down through the plate into the wedge's rear slot, 3 nylock nuts under the tab
const scr = new THREE.Group(), nuts = new THREE.Group();
for (const x of [-30, 30]) {
  const s = screw(3, 10, M.blackSteel); s.position.set(x, F.t, -55); scr.add(s);
  const n = nut(3, M.steel, true); n.rotation.x = Math.PI; n.position.set(x, -4, -55); nuts.add(n);
}
K.part('screws', scr, { explode: [0, 38, 0], perChild: true });
K.part('nuts', nuts, { explode: [0, -55 - 70, 30], perChild: true });

// boards: back face sits on the pocket floor (1 mm under the face), lens along d
const basis = new THREE.Matrix4().makeBasis(V(1, 0, 0), d, u);
function onFace(obj, x, lift = 0) { obj.quaternion.setFromRotationMatrix(basis); obj.position.copy(mid).add(V(x, 0, 0)).addScaledVector(d, -1 + lift); return obj; }
const tapeL = new THREE.Group(), tapeR = new THREE.Group();
for (const [g, x] of [[tapeL, -30], [tapeR, 30]]) {
  const s = roundRectShape(41, 41, 1.5); s.holes.push(new THREE.Path(roundRectShape(34.5, 34.5, 1).getPoints(8)));
  const t = extrudeY(s, 0.8, M.vhb, 0); t.position.y = -0.8; const holder = group(t); onFace(holder, x, 0.01); g.add(holder);
}
K.part('tape', group(tapeL, tapeR), { explode: EXW.clone().addScaledVector(d, 30).toArray(), guides: [mid.clone().add(V(-30, 0, 0)).toArray(), mid.clone().add(V(30, 0, 0)).toArray()] });
const camL = onFace(ov9281('L'), -30), camR = onFace(ov9281('R'), 30);
K.part('camL', camL, { explode: EXW.clone().addScaledVector(d, 62).toArray() });
K.part('camR', camR, { explode: EXW.clone().addScaledVector(d, 62).toArray() });

// IR projector on the centre strip (between the pockets), same aim
const ir = onFace(irProjector(), 0, 1.2); ir.scale.setScalar(0.8);
K.part('ir', ir, { explode: EXW.clone().addScaledVector(d, 92).toArray() });

// ribbons: from each board's connector, back through the window, out of the wedge's open back, up past the plate edge
const ribs = new THREE.Group();
for (const x of [-30, 30]) {
  const sx = Math.sign(x), c0 = mid.clone().add(V(x, 0, 0)).addScaledVector(u, 15.5).addScaledVector(d, -3);
  const pts = [c0, c0.clone().addScaledVector(d, -7), V(x, -16, WZ - 8), V(x, -9, -62), V(x * 1.15, -7, -42), V(sx * 60, -7.5, -27), V(sx * 72, -2, -24), V(sx * 74, 14, -22), V(sx * 72, 30, -20)];
  ribs.add(ribbon(pts.map(p => p.toArray()), 16, M.ffc, [0, 1, 0]));
}
K.part('ribbons', ribs, { explode: [0, -55, 0], guides: [] });

// labels (world anchor points at the assembled position)
const camAnchor = x => mid.clone().add(V(x, 0, 0)).addScaledVector(d, 22).toArray();
K.label({ n: 1, part: 'wedge', title: 'Printed 60° wedge (PLA)', sub: 'flat top goes up against the plate', qty: 1, spec: '115 × 72 × 28.5 mm, ~60 g, STL in team files', at: [-50, -6, WZ + 20] });
K.label({ n: 2, part: 'screws', title: 'M3 × 10 screws', sub: 'down through the plate into the wedge\'s rear slot', qty: 2, spec: 'from the kit\'s M3 × 10 bag', at: [30, F.t + 3, -55] });
K.label({ n: 3, part: 'nuts', title: 'M3 nylock nuts', sub: 'under the wedge\'s rear tab', qty: 2, spec: 'nylon ring facing down', at: [-30, -7, -55] });
K.label({ n: 4, part: 'tape', title: 'VHB tape rings', sub: 'on the pocket rim, under each board\'s edge', qty: 2, spec: '0.8 mm 3M VHB, cut 41 × 41 with a 34 mm window', at: mid.clone().add(V(-48, 0, 0)).toArray() });
K.label({ n: 5, part: 'camL', title: 'Left camera board (OV9281)', sub: 'drone\'s left pocket → HAT port A', qty: 1, spec: '40 × 40 mm, M12 lens', at: camAnchor(-30) });
K.label({ n: 6, part: 'camR', title: 'Right camera board (OV9281)', sub: 'drone\'s right pocket → HAT port B', qty: 1, spec: '40 × 40 mm, lens centres 60 mm apart', at: camAnchor(30) });
K.label({ n: 7, part: 'ir', title: '850 nm IR dot projector', sub: 'VHB on the centre strip, aimed with the lenses', qty: 1, spec: 'size: check yours', at: mid.clone().addScaledVector(d, 14).toArray() });
K.label({ n: 8, part: 'ribbons', title: '22-pin ribbons, ~300 mm', sub: 'out the back of the wedge, round the plate\'s side edge, up to the HAT', qty: 2, spec: '22 → 22 pin, 0.5 mm pitch', at: [74, 14, -22] });
K.label({ n: 9, part: 'plate', title: 'Bottom plate (power board)', sub: 'shown see-through; the wedge hangs under its front edge', qty: '–', spec: 'from Guide 1', at: [55, F.t, -40] });

const STEPS = [
  { title: 'Print the wedge', parts: ['wedge'], view: { pos: [230, -120, -300], target: [0, -14, -80] },
    do: ['Print <code>camera_mount_arducam_ov9281_2x40mm.stl</code> in PLA: 0.2 mm layers, 4 walls, 30 % infill, no supports.', 'Put the flat top face on the bed so the sloped camera face is up.', 'Clean the two pockets: a board must drop in flat with a little play.'],
    check: 'A board sits in each pocket without rocking. The window behind it is clear.' },
  { title: 'Bolt the wedge under the front of the bottom plate', parts: ['screws', 'nuts'], view: { pos: [200, 160, -260], target: [0, 0, -60] },
    do: ['Flat top of the wedge against the underside of the plate, sloped face looking forward and down.', 'Two M3 × 10 screws from above, through the plate and the wedge\'s rear slot. Nylock nuts under the tab.', 'Slide the wedge in its slot until the lens line is about 100 mm ahead of the frame centre, then tighten.'],
    warn: 'Use the plate\'s existing front holes. If none line up with the slot, zip-tie through the two rear slots instead. Don\'t drill the power board.',
    check: 'The wedge does not wiggle when you push the front edge. The sloped face is square to the frame.' },
  { title: 'Stick the VHB rings on the pocket rims', parts: ['tape'],
    do: ['Cut two rings from 0.8 mm VHB: 41 × 41 mm outside, 34 mm window inside.', 'Wipe each rim with isopropyl alcohol, let it dry, press the ring on.'],
    warn: 'The rim is only 2.5 mm wide. Keep the tape off the window so the board\'s back parts and the connector stay clear.' },
  { title: 'Fit the two camera boards', parts: ['camL', 'camR'],
    do: ['Plug a 22-pin ribbon into each board <b>before</b> fitting it (much easier on the bench).', 'Left board into the drone\'s left pocket, right board into the right one. The connector side faces into the window.', 'Press each board onto the tape for 30 s. Both boards the same way round, so the images are not rotated against each other.'],
    check: 'Lens centres are 60 mm apart (ruler). Both boards sit flat in their pockets.' },
  { title: 'IR dot projector on the centre strip', parts: ['ir'],
    do: ['VHB pad on the strip between the two pockets, projector aimed along the lenses.', 'Its two wires go back with the ribbons to 5 V (UBEC output, see the Pi deck guide).'],
    warn: 'Check the projector\'s voltage before connecting it. Many 850 nm modules want 3.3 V or a driver.' },
  { title: 'Route the ribbons up to the HAT', parts: ['ribbons'], view: { pos: [300, 120, -200], target: [0, 0, -50] },
    do: ['Ribbons go through the window, out the open back of the wedge, then up past the front edge of the plates.', 'Blue stiffener (contacts on the other side) as the HAT connector shows. Left ribbon → port A, right → port B.', 'Tape the ribbons flat to the plate edge. Keep them away from the propellers and the battery wires.'],
    check: 'No sharp fold. Both connector latches pushed home.' },
  { title: 'Focus both lenses at 30 cm, then lock them', parts: [], view: { pos: [60, -40, -420], target: [0, -18, -100] },
    do: ['Power the Pi, open both camera views (<code>rpicam-hello</code> or the calibration preview).', 'Hold a printed target 30 cm in front of the lenses. Turn each M12 lens until the target is sharpest.', 'Lock each lens with a dot of thread-lock or a strip of tape across lens and holder, and mark the position with a pen.'],
    warn: 'Do this before stereo calibration. Turning a lens afterwards invalidates the calibration.',
    check: 'Measure the lens-centre height above the gear bottom and write it into config/drone.yaml.' },
];
K.steps(STEPS);
K.start();
