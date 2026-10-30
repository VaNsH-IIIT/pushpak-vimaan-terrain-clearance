// Page: underside: battery + strap, MTF-01, optional Sharp sensor, tether bridle.
const BZ = 20, BY = -2 - 12;                       // battery centre (z, y): 20 mm behind centre, 2 mm pad under the plate
const legPt = (sx, sz, t) => V(sx * 55, -4, sz * 48).lerp(V(sx * 88, -112, sz * 62), t);   // point on a gear leg, t 0 (top) .. 1 (skid)
const sharpAt = legPt(-1, -1, (-4 - (-50)) / 108);  // 70 mm above the gear bottom (y = -50)

const K = new Kit({
  eyebrow: 'Exploded view 6 of 7', title: 'Underside: battery, MTF-01, Sharp sensor, tether',
  lede: 'The battery hangs under the bottom plate between the gear halves. The MicoAir MTF-01 flow sensor sits under the rear-left corner of the plate, clear of the battery and the gear, so its camera sees open floor. The Sharp sensor (optional ground truth) clips onto the front-left gear leg, and the tether hangs from a bridle between the gear bars.',
  overview: 'Seen from below, front to the left. Plate, arms and gear shown see-through.',
  view: { pos: [-430, -330, -300], target: [0, -40, 10] },
  topNote: '<b>Why not the MTF-01 in the centre?</b> The battery covers the centre. Under the rear-left corner the sensor sees open floor, and it is as far as possible from the IR dot pattern ahead of the cameras: the projected dots move with the drone and would confuse optical flow. Set its offset from the centre in PX4 (<code>SENS_FLOW_POS_X/Y</code> ≈ −0.05 / −0.036 m).',
  measure: ['Balance: lift the drone by the top plate centre with the battery strapped. If the nose drops, slide the battery back (and vice versa) until it hangs level. The battery must not touch the camera wedge.', 'MTF-01 orientation arrow: pointing forward. Confirm with the "tilt by hand" flow check before flying.', 'Sharp sensor height: 60–80 mm above the gear bottom (its range is 4–30 cm).'],
  sources: 'Battery 3S 3300 mAh 25C ≈ 135 × 43 × 24 mm. MTF-01: 29.3 × 17 × 14.5 mm, 4.5 g, mounting 24.3 × 12 mm (MicoAir listings). Sharp GP2Y0A41SK0F: 4–30 cm. Wiring: <code>docs/wiring.md</code> §3, §6; PX4 notes: <code>px4/PARAMS_NOTES.md</code>.',
});

K.part('ctx', group(bottomPlate(), at(topPlate(), 0, F.topY0, 0), ...DIAG.map(([sx, sz]) => arm(sx, sz, M.white)), landingGear(-1), landingGear(1), at(camWedge(WEDGE_STL), 0, 0, -67)), { ghost: true });

// 1 anti-slip pad, 2 battery, 3 strap
K.part('pad', at(box(40, 2, 120, M.rubber, 0.5), 0, -1, BZ), { explode: [0, -30, 0] });
const bat = at(lipo(), 0, BY, BZ); K.part('bat', bat, { explode: [0, -90, 0] });
const strap = zipTie(46, 29, M.velcro, 20); strap.rotation.y = Math.PI / 2; strap.position.set(0, (F.t + BY - 12) / 2, 0);
K.part('strap', strap, { explode: [0, -130, 0] });
// 4 MTF-01 + VHB + 5 cable to TELEM1
const MX = -36, MZ = 50;
K.part('vhb', at(box(17, 1, 29, M.vhb, 0.3), MX, -0.5, MZ), { explode: [-20, -30, 0] });
K.part('mtf', at(mtf01(), MX, -1, MZ), { explode: [-60, -45, 25] });
const mc = group(...[[M.wRed, -1.5], [M.wBlack, -0.5], [M.wYellow, 0.5], [M.wGreen, 1.5]].map(([m, d]) => wire([[MX + d, -3, MZ + 15], [MX - 4 + d, -2, MZ + 22], [-60 + d, 6, 46], [-40 + d, 18, 20], [-26.5, F.topY1 + 11.5, -27 + d]], 0.45, m)));
K.part('mcab', mc, { assembledOnly: true });
// 6 Sharp sensor + 7 printed clip + zip ties + 8 its cable
const sh = sharpIR(); sh.position.copy(sharpAt).add(V(-14, 0, 0)); K.part('sharp', sh, { explode: [-40, -40, -30] });
const clip = new THREE.Group(); const cb = box(10, 22, 14, M.pla, 1.5); cb.position.copy(sharpAt).add(V(-6, 6, 0)); clip.add(cb);
for (const dy of [-2, 14]) { const z = zipTie(13, 11); z.rotation.x = Math.PI / 2; z.position.copy(sharpAt).add(V(-1, dy, 0)); clip.add(z); }
K.part('clip', clip, { explode: [-25, -10, -30] });
const sc = group(...[[M.wRed, -1], [M.wBlack, 0], [M.wYellow, 1]].map(([m, d]) => wire([[sharpAt.x - 14 + d, sharpAt.y + 1, sharpAt.z + 5], [-62 + d, -20, -30], [-50 + d, -3, -10], [-36, 10, 0], [26.5, F.topY1 + 11.5, 18 + d]], 0.45, m)));
K.part('scab', sc, { assembledOnly: true });
// 9 tether bridle + line
const teth = group(wire([[-55, -5, 0], [-30, -32, 2], [0, -40, 4], [30, -32, 2], [55, -5, 0]], 1.2, M.tether), wire([[0, -40, 4], [0, -80, 6], [0, -125, 8]], 1.2, M.tether));
const ring = mesh(new THREE.TorusGeometry(4, 1, 10, 24), M.steel); ring.position.set(0, -40, 4); teth.add(ring);
K.part('teth', teth, { explode: [0, -40, 0] });

K.label({ n: 1, part: 'pad', title: 'Anti-slip pad', sub: 'rubber sheet between plate and battery', qty: 1, spec: '≈ 40 × 120 × 2 mm', at: [20, -2, BZ + 40] });
K.label({ n: 2, part: 'bat', title: '3S 3300 mAh LiPo', sub: 'under the plate, lead to the back', qty: 1, spec: '≈ 135 × 43 × 24 mm, ~270 g', at: [0, BY - 12, BZ - 30] });
K.label({ n: 3, part: 'strap', title: 'Battery strap (Velcro)', sub: 'through the plate\'s two strap slots', qty: 1, spec: '20 mm wide', at: [0, BY - 13, 0] });
K.label({ n: 4, part: 'vhb', title: 'VHB pad', sub: 'under the rear-left corner of the plate', qty: 1, at: [MX, -1, MZ - 12] });
K.label({ n: 5, part: 'mtf', title: 'MicoAir MTF-01', sub: 'lenses down, arrow forward', qty: 1, spec: '29.3 × 17 × 14.5 mm, 4.5 g', at: [MX, -15, MZ - 6] });
K.label({ n: 6, part: 'sharp', title: 'Sharp GP2Y0A41 (optional)', sub: 'on the front-left leg, 60–80 mm up, looking down', qty: 1, spec: '4–30 cm, analog out → ADC 6.6V', at: [sharpAt.x - 14, sharpAt.y - 12, sharpAt.z] });
K.label({ n: 7, part: 'clip', title: 'Printed clip + 2 zip ties', sub: 'holds the Sharp sensor on the leg', qty: 1, at: [sharpAt.x - 6, sharpAt.y + 14, sharpAt.z] });
K.label({ n: 8, part: 'teth', title: 'Tether bridle + line', sub: 'tied to both gear bars, ring in the middle', qty: 1, spec: 'line to a floor anchor; keep it slack at 20 cm', at: [0, -80, 6] });

K.steps([
  { title: 'Battery under the plate', parts: ['pad', 'bat', 'strap'],
    do: ['Anti-slip pad on the plate\'s underside, between the two gear bars.', 'Battery on the pad, XT60 lead to the back towards the power module.', 'Strap through the two slots in the plate and tight round the battery.', 'Balance: lift by the top-plate centre; slide the battery until the drone hangs level.'],
    warn: 'The battery\'s front end must stay behind the camera wedge (≥ 2 mm gap). Never plug the battery in until every check in the Pi deck guide is done.' },
  { title: 'MicoAir MTF-01 under the rear-left corner', parts: ['vhb', 'mtf', 'mcab'], view: { pos: [-260, -230, 230], target: [MX, -10, MZ] },
    do: ['Clean the plate\'s underside with isopropyl alcohol. VHB pad on, sensor on, lenses facing down, arrow forward.', 'Cable up through the gap at the rear-left, to Pixhawk TELEM1: 5 V → pin 1, its RX ← pin 2 (TX), its TX → pin 3 (RX), GND → pin 6.', 'PX4: MAV_0_CONFIG = TELEM1, SER_TEL1_BAUD 115200, flow on; SENS_FLOW_POS_X/Y for this corner.'],
    note: 'Its distance (ToF) is logged only and never used for height: see px4/PARAMS_NOTES.md. Option B wires it to a Pi UART instead (flight/mtf01.py).',
    check: 'Tilt the drone by hand: flow and gyro rates agree in QGC (flow orientation right).' },
  { title: 'Sharp sensor on the front-left leg (optional)', parts: ['sharp', 'clip', 'scab'], view: { pos: [-330, -40, -300], target: sharpAt.toArray() },
    do: ['Print the small clip, zip-tie it to the leg so the sensor sits 60–80 mm above the gear bottom, looking straight down.', 'Cable to Pixhawk ADC 6.6V (5 V / signal / GND). Logged only, for ground truth.'],
    warn: 'Only if the TA allows extra ground truth. It does not feed the controller.' },
  { title: 'Tether for the first flights', parts: ['teth'],
    do: ['Tie a bridle from the left gear bar to the right gear bar, a metal ring in the middle.', 'Tether line from the ring to a heavy floor anchor. Length: lets the drone reach 30 cm, no more.'],
    check: 'Pull the line sideways: the drone tilts but the bridle doesn\'t slip along the bars.' },
]);
K.start();
