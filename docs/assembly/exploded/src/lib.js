// Pushpak Vimaan exploded views: shared 3D kit (three.js r160).
// World: millimetres, +Y up, +X = drone's right, -Z = drone's front. Bottom of the bottom plate is y = 0.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';

const D2R = Math.PI / 180;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ materials
const std = (color, metalness = 0, roughness = 0.5, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });
const M = {
  steel: std(0xb9bfc5, 1, 0.27),
  blackSteel: std(0x2b2d31, 0.75, 0.38),
  brass: std(0xcaa04a, 1, 0.3),
  nylonW: std(0xefebe1, 0, 0.55),
  nylonB: std(0x1d1e20, 0, 0.55),
  alu: std(0xd5d9de, 0.85, 0.33),
  aluDark: std(0x3b4047, 0.75, 0.38),
  black: std(0x1f2125, 0.05, 0.5),
  matte: std(0x2a2d31, 0, 0.75),
  white: std(0xeceeea, 0, 0.42),
  grey: std(0x9ba2a8, 0, 0.5),
  red: std(0xbf272e, 0, 0.42),
  pla: std(0xe2833a, 0, 0.62),
  plaDark: std(0xb9632a, 0, 0.62),
  pcbG: std(0x1c5b36, 0.05, 0.45),
  pcbK: std(0x1d2226, 0.05, 0.45),
  pcbFrame: std(0x262a2e, 0.1, 0.45),
  pcbBlue: std(0x1f3f63, 0.05, 0.45),
  gold: std(0xd7ab4f, 1, 0.3),
  copper: std(0xc07a45, 1, 0.32),
  chip: std(0x141516, 0.2, 0.35),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x0a1626, metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03 }),
  lensRing: std(0x0f1011, 0.4, 0.35),
  foam: std(0x8e9398, 0, 0.95),
  vhb: std(0x7b8590, 0, 0.9, { transparent: true, opacity: 0.85 }),
  rubber: std(0x2b2b2b, 0, 0.85),
  shrinkBlue: std(0x2e6ab0, 0, 0.38),
  shrinkClear: std(0xa9c3d6, 0.1, 0.25, { transparent: true, opacity: 0.8 }),
  shrinkBlack: std(0x222428, 0, 0.45),
  lipo: std(0x283440, 0, 0.42),
  velcro: std(0x18191b, 0, 0.9),
  xt60: std(0xe9c21a, 0, 0.45),
  wRed: std(0xc92a2a, 0, 0.45), wBlack: std(0x1c1c1e, 0, 0.45), wYellow: std(0xe3b81e, 0, 0.45),
  wWhite: std(0xf0f0ee, 0, 0.45), wBrown: std(0x6b3d1f, 0, 0.45), wOrange: std(0xe0742a, 0, 0.45),
  wBlue: std(0x2c5fd1, 0, 0.45), wGreen: std(0x2f9a4a, 0, 0.45),
  ffc: std(0xd9d2bb, 0, 0.5, { side: THREE.DoubleSide }), ffcBlue: std(0x2a5fc6, 0, 0.45),
  propK: std(0x222428, 0, 0.35), propO: std(0xe0782c, 0, 0.35),
  bell: std(0xb4232a, 0.55, 0.32), bellSilver: std(0xc4c8cc, 0.9, 0.3),
  copperWind: std(0xb3632e, 0.8, 0.35),
  tether: std(0x2e7d4f, 0, 0.7),
};
const GHOST = new THREE.MeshStandardMaterial({ color: 0x8d9aa6, transparent: true, opacity: 0.16, depthWrite: false, roughness: 0.6 });

// ------------------------------------------------------------------ geometry helpers
function mesh(geo, mat) { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; }
function at(o, x = 0, y = 0, z = 0) { o.position.set(x, y, z); return o; }
function group(...kids) { const g = new THREE.Group(); for (const k of kids) if (k) g.add(k); return g; }
function box(w, h, d, mat, r = 0.6) {
  const rr = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
  return mesh(rr > 0.05 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d), mat);
}
function cyl(r, h, mat, seg = 32, r2 = r) { return mesh(new THREE.CylinderGeometry(r2, r, h, seg), mat); }
function cylX(r, h, mat, seg = 32) { const m = cyl(r, h, mat, seg); m.rotation.z = Math.PI / 2; return m; }
function cylZ(r, h, mat, seg = 32) { const m = cyl(r, h, mat, seg); m.rotation.x = Math.PI / 2; return m; }
function roundRectShape(w, d, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2, d / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
// Plate in the XZ plane, bottom face at y=0, thickness t. holes: [{x, z, r}] or slots [{x, z, w, d}].
function plate(shape, t, holes, mat, bevel = 0.3) {
  for (const h of holes || []) {
    const p = new THREE.Path();
    if (h.w) { const s = roundRectShape(h.w, h.d, Math.min(h.w, h.d) / 2); p.setFromPoints(s.getPoints(16).map(q => new THREE.Vector2(q.x + h.x, q.y - h.z))); }
    else p.absarc(h.x, -h.z, h.r, 0, Math.PI * 2, true);
    shape.holes.push(p);
  }
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 28 });
  g.rotateX(-Math.PI / 2);
  return mesh(g, mat);
}
function hexShape(af, hole) {
  const s = new THREE.Shape(), rc = af / Math.sqrt(3);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; i ? s.lineTo(rc * Math.cos(a), rc * Math.sin(a)) : s.moveTo(rc * Math.cos(a), rc * Math.sin(a)); }
  s.closePath();
  if (hole) { const p = new THREE.Path(); p.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(p); }
  return s;
}
function extrudeY(shape, h, mat, bevel = 0.15) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, curveSegments: 24 });
  g.rotateX(-Math.PI / 2); return mesh(g, mat);
}
const SPEC = { 2: { af: 4, head: 3.8, sock: 1.5, p: 0.4 }, 2.5: { af: 5, head: 4.5, sock: 2, p: 0.45 }, 3: { af: 5.5, head: 5.5, sock: 2.5, p: 0.5 }, 4: { af: 7, head: 7, sock: 3, p: 0.7 } };
const _geoCache = new Map();
function cached(key, make) { if (!_geoCache.has(key)) _geoCache.set(key, make()); return _geoCache.get(key); }
function threadGeo(d, L, pitch) {
  return cached(`th${d}-${L}`, () => {
    const turns = L / pitch, pts = [], r = d / 2 * 0.93, n = Math.ceil(turns * 14);
    for (let i = 0; i <= n; i++) { const a = i / n * turns * Math.PI * 2; pts.push(V(r * Math.cos(a), -i / n * L, r * Math.sin(a))); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, d * 0.075, 5, false);
  });
}
// Screw: underside of the head at y=0, shank pointing down (-Y). head: 'socket' | 'button' | 'pan'
function screw(d, L, mat = M.steel, head = 'socket') {
  const s = SPEC[d], g = new THREE.Group();
  const core = mesh(cached(`core${d}-${L}`, () => new THREE.CylinderGeometry(d / 2 * 0.86, d / 2 * 0.86, L, 18)), mat); core.position.y = -L / 2; g.add(core);
  g.add(mesh(threadGeo(d, L - 0.3, s.p), mat));
  if (head === 'socket') {
    const hh = d;
    const outer = new THREE.Shape(); outer.absarc(0, 0, s.head / 2, 0, Math.PI * 2, false);
    const hx = new THREE.Path(), rc = s.sock / Math.sqrt(3);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; i ? hx.lineTo(rc * Math.cos(a), rc * Math.sin(a)) : hx.moveTo(rc * Math.cos(a), rc * Math.sin(a)); }
    hx.closePath(); outer.holes.push(hx);
    const top = extrudeY(outer, hh * 0.55, mat, 0.12); top.position.y = hh * 0.45; g.add(top);
    const base = cyl(s.head / 2, hh * 0.45, mat, 28); base.position.y = hh * 0.225; g.add(base);
    const bottom = cyl(s.sock / 2.2, 0.05, M.chip, 6); bottom.position.y = hh * 0.46; g.add(bottom);
  } else {
    const hd = head === 'button' ? s.head * 1.25 : s.head, hh = head === 'button' ? d * 0.55 : d * 0.7;
    const prof = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; prof.push(new THREE.Vector2(hd / 2 * Math.cos(a) * (i === 10 ? 0 : 1), hh * Math.sin(a))); }
    prof.unshift(new THREE.Vector2(0, 0)); prof.splice(1, 0, new THREE.Vector2(hd / 2, 0));
    g.add(mesh(new THREE.LatheGeometry(prof, 28), mat));
    if (head === 'pan') { for (const r of [0, Math.PI / 2]) { const sl = box(hd * 0.62, 0.5, d * 0.22, M.chip, 0); sl.position.y = hh - 0.12; sl.rotation.y = r; g.add(sl); } }
    else { const hx = extrudeY(hexShape(s.sock, 0), 0.4, M.chip, 0); hx.position.y = hh - 0.3; g.add(hx); }
  }
  g.userData.kind = 'screw'; return g;
}
function nut(d, mat = M.steel, nylock = false) {
  const s = SPEC[d], g = new THREE.Group(), h = nylock ? d * 0.8 : d * 0.8;
  g.add(extrudeY(hexShape(s.af, d / 2), h, mat, 0.2));
  if (nylock) { const ring = extrudeY(hexShape(s.af * 0.92, d / 2 * 0.95), d * 0.45, M.nylonW, 0.1); ring.position.y = h; g.add(ring); }
  return g;
}
function washer(d, mat = M.steel) { const s = new THREE.Shape(); s.absarc(0, 0, d * 1.05, 0, Math.PI * 2, false); const p = new THREE.Path(); p.absarc(0, 0, d / 2 + 0.15, 0, Math.PI * 2, true); s.holes.push(p); return extrudeY(s, d * 0.18, mat, 0.05); }
// Hex standoff, bottom at y=0. kind 'FF' (female both ends) or 'MF' (male thread pointing down).
function standoff(d, L, mat = M.nylonW, kind = 'FF') {
  const s = SPEC[d], g = new THREE.Group();
  g.add(extrudeY(hexShape(s.af, d / 2 * 0.8), L, mat, 0.15));
  if (kind === 'MF') { const t = mesh(threadGeo(d, 5.5, s.p), mat); g.add(t); const c = cyl(d / 2 * 0.86, 5.5, mat, 16); c.position.y = -2.75; g.add(c); }
  return g;
}
function pcb(w, d, t, mat, holes = [], r = 1) {
  const g = new THREE.Group();
  g.add(plate(roundRectShape(w, d, r), t, holes.map(h => ({ ...h, r: h.r || 1.35 })), mat, 0));
  for (const h of holes) { const ring = mesh(new THREE.RingGeometry((h.r || 1.35) + 0.05, (h.r || 1.35) + 1.0, 24), M.gold); ring.rotation.x = -Math.PI / 2; ring.position.set(h.x, t + 0.02, h.z); g.add(ring); }
  return g;
}
function pinHeader(nx, ny, pitch = 2.54, pinLen = 8.5) {
  const g = new THREE.Group();
  const base = box(nx * pitch, 2.5, ny * pitch, M.chip, 0.2); base.position.y = 1.25; g.add(base);
  const pin = new THREE.BoxGeometry(0.64, pinLen, 0.64);
  const im = new THREE.InstancedMesh(pin, M.gold, nx * ny); const m4 = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { m4.makeTranslation((i - (nx - 1) / 2) * pitch, pinLen / 2 - 1, (j - (ny - 1) / 2) * pitch); im.setMatrixAt(k++, m4); }
  im.castShadow = true; g.add(im); return g;
}
function fpcConn(w, mat = M.chip, latch = M.wBrown) {
  const g = new THREE.Group();
  const b = box(w, 2.2, 4.2, mat, 0.2); b.position.y = 1.1; g.add(b);
  const l = box(w - 0.4, 0.9, 1.4, latch, 0.15); l.position.set(0, 2.5, -1.2); g.add(l);
  return g;
}
// A curve through points (array of [x,y,z]).
function curve(pts) { return new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal'); }
function wire(pts, r, mat, seg) { const c = curve(pts); return mesh(new THREE.TubeGeometry(c, seg || Math.max(24, Math.round(c.getLength() / 3)), r, 8, false), mat); }
// Flat flexible cable along points. normals: one [x,y,z] hint for the cable's face normal (default up).
function ribbon(pts, width, mat = M.ffc, hint = [0, 1, 0], stiff = M.ffcBlue) {
  const c = curve(pts), n = Math.max(30, Math.round(c.getLength() / 2.5)), pos = [], idx = [], H = V(...hint).normalize();
  for (let i = 0; i <= n; i++) {
    const p = c.getPoint(i / n), T = c.getTangent(i / n);
    let S = V().crossVectors(T, H); if (S.lengthSq() < 1e-4) S = V().crossVectors(T, V(1, 0, 0)); S.normalize().multiplyScalar(width / 2);
    pos.push(p.x - S.x, p.y - S.y, p.z - S.z, p.x + S.x, p.y + S.y, p.z + S.z);
    if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; g.add(m);
  for (const u of [0, 1]) { // blue stiffeners at both ends
    const tt = u === 0 ? 0.004 : 0.996, p = c.getPoint(tt), T = c.getTangent(tt).normalize();
    let S = V().crossVectors(T, H); if (S.lengthSq() < 1e-4) S = V().crossVectors(T, V(1, 0, 0)); S.normalize();
    const N = V().crossVectors(T, S).normalize();
    const st = box(width, 0.5, 5, stiff, 0.1); st.position.copy(p); st.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(S, N, T)); g.add(st);
  }
  return g;
}
function dupont(mat = M.chip) { const b = box(2.5, 14, 2.5, mat, 0.25); return b; }
// Canvas-text decal on a plane (w x h mm). lines: [{t, size, weight, color, font}]; opts.bg
function decal(lines, w, h, opts = {}) {
  const k = 12, cv = document.createElement('canvas'); cv.width = Math.round(w * k); cv.height = Math.round(h * k);
  const c = cv.getContext('2d');
  if (opts.bg) { c.fillStyle = opts.bg; c.fillRect(0, 0, cv.width, cv.height); }
  c.textAlign = opts.align || 'center'; c.textBaseline = 'middle';
  const total = lines.reduce((s, l) => s + (l.size || 3) * 1.25, 0); let y = (h - total) / 2;
  for (const l of lines) {
    const sz = (l.size || 3); y += sz * 0.625;
    c.font = `${l.weight || 600} ${sz * k}px ${l.font || 'IBM Plex Sans, Arial, sans-serif'}`; c.fillStyle = l.color || '#ffffff';
    c.fillText(l.t, opts.align === 'left' ? 1.2 * k : cv.width / 2, y * k); y += sz * 0.625;
  }
  if (opts.draw) opts.draw(c, k);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, transparent: !opts.bg, roughness: 0.6, depthWrite: !!opts.bg, polygonOffset: true, polygonOffsetFactor: -2 }));
  return m;
}
// Arrow pointing to the plane's -Y edge in canvas (= toward the drone's front once laid flat with rotation.x = -PI/2).
function arrowDecal(w, h, color = '#ffffff', text = 'FRONT') {
  return decal([], w, h, {
    draw: (c, k) => {
      const W = w * k, H = h * k; c.fillStyle = color; c.beginPath();
      c.moveTo(W / 2, 0.06 * H); c.lineTo(W * 0.85, H * 0.42); c.lineTo(W * 0.62, H * 0.42); c.lineTo(W * 0.62, H * 0.95); c.lineTo(W * 0.38, H * 0.95); c.lineTo(W * 0.38, H * 0.42); c.lineTo(W * 0.15, H * 0.42); c.closePath(); c.fill();
      if (text) { c.save(); c.translate(W / 2, H * 0.7); c.rotate(-Math.PI / 2); c.fillStyle = '#111'; c.font = `700 ${W * 0.16}px IBM Plex Sans, Arial`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, 0, 0); c.restore(); }
    }
  });
}
function flat(m, y = 0) { m.rotation.x = -Math.PI / 2; m.position.y = y; return m; }
function zipTie(w, h, mat = M.black, t = 2.6) { // loop around a w x h rectangle in the YZ plane... around the X axis
  const s = roundRectShape(w + 1.2, h + 1.2, 1.5), inner = roundRectShape(w, h, 1);
  s.holes.push(new THREE.Path(inner.getPoints(12)));
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -t / 2);
  const m = mesh(g, mat); const head = box(4, 3.5, t + 1, mat, 0.3); head.position.set(w / 2 + 1.2, 0, 0);
  return group(m, head);
}

// ------------------------------------------------------------------ components (each returns a Group, origin documented)
// 450 frame bottom plate / power board. Origin: centre, bottom face y=0. Top face y = 1.6.
const F = { plateB: 138, plateT: 122, t: 1.6, gap: 26, armR: 225, rootR0: 46, rootR1: 97 };
F.topY0 = F.t + F.gap; F.topY1 = F.topY0 + F.t;
const DIAG = [[1, -1, 'FR'], [-1, 1, 'RL'], [-1, -1, 'FL'], [1, 1, 'RR']]; // motor 1..4 directions (x, z sign)
function diagPt(sx, sz, r, perp = 0) { const u = V(sx, 0, sz).normalize(), p = V(-u.z, 0, u.x); return u.multiplyScalar(r).add(p.multiplyScalar(perp)); }
function bottomPlate() {
  const holes = [];
  for (const [sx, sz] of DIAG) for (const r of [58, 82]) for (const q of [-9, 9]) { const p = diagPt(sx, sz, r, q); holes.push({ x: p.x, z: p.z, r: 1.35 }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) holes.push({ x: sx * 55, z: sz * 12, r: 1.7 }); // gear holes
  for (const sx of [-1, 1]) holes.push({ x: sx * 30, z: 0, w: 4, d: 14 }); // strap slots
  for (const sx of [-1, 1]) holes.push({ x: sx * 30, z: -55, r: 1.7 }); // camera-wedge screws
  const g = group(plate(roundRectShape(F.plateB, F.plateB, 22), F.t, holes, M.pcbFrame, 0));
  const pads = [];
  for (const [sx, sz] of DIAG) for (const q of [-6, 6]) { const p = diagPt(sx, sz, 36, q); pads.push([p.x, p.z, 7, 5]); }
  pads.push([-7, 30, 9, 7], [7, 30, 9, 7]);
  for (const [x, z, w, d] of pads) { const pd = box(w, 0.25, d, M.gold, 0.1); pd.position.set(x, F.t + 0.12, z); g.add(pd); }
  const sign = decal([{ t: '+', size: 5, color: '#e8c56a' }, { t: '−', size: 5, color: '#e8c56a' }], 6, 14);
  g.add(flat(at(sign, 18, 0, 30), F.t + 0.3));
  return g;
}
function topPlate() {
  const holes = [];
  for (const [sx, sz] of DIAG) for (const q of [-9, 9]) { const p = diagPt(sx, sz, 70, q); holes.push({ x: p.x, z: p.z, r: 1.35 }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) holes.push({ x: sx * 52, z: sz * 14, r: 1.7 }); // deck posts
  for (const sz of [-1, 1]) holes.push({ x: 0, z: sz * 48, w: 30, d: 6 });
  const g = group(plate(roundRectShape(F.plateT, F.plateT, 18), F.t, holes, M.pcbFrame, 0));
  return g;
}
// One arm, built along +X then rotated onto its diagonal. Origin: frame centre, y=0 = bottom of bottom plate.
function arm(sx, sz, mat) {
  const g = new THREE.Group(), L = F.armR;
  const root = box(F.rootR1 - F.rootR0, F.gap, 40, mat, 2); root.position.set((F.rootR0 + F.rootR1) / 2, F.t + F.gap / 2, 0); g.add(root);
  const bg = new THREE.BoxGeometry(1, 1, 1, 10, 1, 1), pa = bg.attributes.position, b0 = F.rootR1, b1 = L - 16;
  for (let i = 0; i < pa.count; i++) {
    const t = pa.getX(i) + 0.5, h = 26 - 12 * t, w = 30 - 8 * t;
    pa.setXYZ(i, b0 + t * (b1 - b0), F.topY0 - h / 2 + pa.getY(i) * h, pa.getZ(i) * w);
  }
  bg.computeVertexNormals(); g.add(mesh(bg, mat));
  const pad = cyl(19, 5, mat, 40); pad.position.set(L, F.topY0 - 2.5, 0); g.add(pad);
  for (const [hx, hz] of [[8, 0], [-8, 0], [0, 9.5], [0, -9.5]]) { const h = cyl(1.6, 0.2, M.chip, 16); h.position.set(L + hx, F.topY0 + 0.05, hz); g.add(h); }
  const c = cyl(4.5, 0.2, M.chip, 24); c.position.set(L, F.topY0 + 0.05, 0); g.add(c);
  g.rotation.y = -Math.atan2(sz, sx);
  return g;
}
// Printed landing gear, one side (sx = -1 left, +1 right). Top of its bosses touches the plate at y=0. Gear bottom at y=-120.
function landingGear(sx) {
  const g = new THREE.Group(), x = sx * 55;
  const bar = box(16, 5, 110, M.pla, 1.5); bar.position.set(x, -2.5, 0); g.add(bar);
  for (const sz of [-1, 1]) {
    const boss = cyl(5.5, 14, M.pla, 28); boss.position.set(x, -9.5 + 2.5, sz * 12); boss.position.y = -7; g.add(boss);
    const top = V(x, -4, sz * 48), bot = V(sx * 88, -112, sz * 62);
    const len = top.distanceTo(bot), leg = box(12, len, 9, M.pla, 2);
    leg.position.copy(top.clone().add(bot).multiplyScalar(0.5)); leg.quaternion.setFromUnitVectors(V(0, 1, 0), top.clone().sub(bot).normalize()); g.add(leg);
  }
  const skid = cylZ(6, 170, M.pla, 24); skid.position.set(sx * 88, -114, 10); g.add(skid);
  for (const z of [-75, 95]) { const e = mesh(new THREE.SphereGeometry(6, 20, 14), M.pla); e.position.set(sx * 88, -114, z); g.add(e); }
  return g;
}
// Brushless 2212 1000KV outrunner. Origin: centre of the motor's base face (sits on the arm pad).
function motor2212(bellMat = M.bell) {
  const g = new THREE.Group();
  const base = cyl(13.9, 4, M.aluDark, 40); base.position.y = 2; g.add(base);
  const stator = cyl(11, 4, M.copperWind, 24); stator.position.y = 6; g.add(stator);
  const bell = cyl(13.85, 20, bellMat, 48); bell.position.y = 15.5; g.add(bell);
  for (let i = 0; i < 6; i++) { const s = box(5, 6, 0.8, M.chip, 0.2); const a = i * Math.PI / 3; s.position.set(13.9 * Math.cos(a), 9, 13.9 * Math.sin(a)); s.rotation.y = -a + Math.PI / 2; g.add(s); }
  const cap = cyl(13.85, 1.2, M.bellSilver, 48); cap.position.y = 26.1; g.add(cap);
  const shaft = cyl(1.6, 12, M.steel, 16); shaft.position.y = 32; g.add(shaft);
  for (const c of [M.wBlack, M.wRed, M.wYellow]) { /* leads added by the ESC builder */ }
  g.userData.top = 26.7; return g;
}
function propAdapter() { // collet + cone nut, origin at its base
  const g = new THREE.Group();
  const col = cyl(4, 9, M.alu, 24); col.position.y = 4.5; g.add(col);
  const nutc = cyl(5, 6, M.alu, 6); nutc.position.y = 12; g.add(nutc);
  const cone = cyl(0.8, 5, M.alu, 24, 4.5); cone.position.y = 17.5; g.add(cone);
  return g;
}
// 10x4.5 prop. dir: +1 CCW (seen from above), -1 CW. Origin: hub centre bottom.
function prop1045(dir = 1, mat = M.propK) {
  const g = new THREE.Group(), R = 127;
  const hub = cyl(6.5, 8, mat, 28); hub.position.y = 4; g.add(hub);
  const bs = new THREE.Shape(); bs.moveTo(6, -6); bs.bezierCurveTo(40, -13, 95, -11, R, -3); bs.lineTo(R, 3); bs.bezierCurveTo(90, 8, 45, 9, 6, 6); bs.closePath();
  for (const s of [1, -1]) {
    const geo = new THREE.ExtrudeGeometry(bs, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.4, bevelSize: 0.4, bevelSegments: 1, curveSegments: 16 });
    geo.translate(0, 0, -0.8); geo.rotateX(Math.PI / 2 + dir * 14 * D2R);
    const b = mesh(geo, mat); b.position.y = 4; b.rotation.y = s > 0 ? 0 : Math.PI; g.add(b);
  }
  return g;
}
// 30 A ESC. Origin: centre. Long axis along X.
function esc30() {
  const g = new THREE.Group();
  g.add(box(52, 8, 25, M.shrinkBlue, 3));
  const lab = decal([{ t: '30A ESC', size: 4.5, color: '#ffffff' }], 30, 8); flat(lab, 4.05); g.add(lab);
  for (const [i, m] of [[0, M.wBlack], [1, M.wRed], [2, M.wYellow]]) { const w = wire([[26, 0, (i - 1) * 6], [36, 0, (i - 1) * 6]], 1.1, m); g.add(w); const b = cylX(1.9, 7, M.gold, 16); b.position.set(39, 0, (i - 1) * 6); g.add(b); }
  return g;
}
// Pixhawk 2.4.8 (81.5 x 50 x 15.5). Origin: centre of its base. Long axis along Z, arrow to -Z (front).
function pixhawk() {
  const g = new THREE.Group(), L = 81.5, W = 50, H = 15.5;
  const base = box(W, 4, L, M.grey, 1.5); base.position.y = 2; g.add(base);
  const shell = box(W - 0.6, H - 4, L - 0.6, M.white, 3); shell.position.y = 4 + (H - 4) / 2; g.add(shell);
  const top = decal([{ t: 'PIXHAWK', size: 6, weight: 700, color: '#2b2f33' }, { t: '2.4.8', size: 4, color: '#5a6168' }], 30, 16); top.rotation.x = -Math.PI / 2; top.rotation.z = Math.PI / 2; top.position.set(8, H + 0.05, 6); g.add(top);
  const arr = arrowDecal(14, 26, '#2350c4', ''); arr.rotation.x = -Math.PI / 2; arr.position.set(-11, H + 0.06, -12); g.add(arr);
  const led = cyl(2.2, 0.4, M.glass, 20); led.position.set(-12, H + 0.1, 20); g.add(led);
  // side ports (left = -X, right = +X)
  const left = ['DSM', 'TELEM1', 'TELEM2', 'USB', 'SPI', 'POWER', 'SWITCH', 'BUZZER'], right = ['SERIAL 4/5', 'GPS', 'CAN', 'I2C', 'ADC 6.6V', 'ADC 3.3V'];
  const side = (names, sx) => {
    const n = names.length, pitch = (L - 12) / n;
    names.forEach((nm, i) => {
      const z = -L / 2 + 6 + pitch * (i + 0.5); const p = box(1.6, 4.5, pitch - 1.5, nm === 'USB' ? M.steel : M.chip, 0.3); p.position.set(sx * (W / 2 + 0.3), 8.5, z); g.add(p);
      const t = decal([{ t: nm, size: 2.2, weight: 600, color: '#2b2f33' }], pitch - 0.6, 3.2); t.position.set(sx * (W / 2 - 0.05), 12.6, z); t.rotation.y = sx * Math.PI / 2; g.add(t);
    });
  };
  side(left, -1); side(right, 1);
  // servo rail at the back (+Z): 3 rows x 16 (RC IN, SB, MAIN 1-8, AUX 1-6)
  const rail = pinHeader(16, 3, 2.54, 6); rail.rotation.x = Math.PI / 2; rail.position.set(0, 8, L / 2 + 1); g.add(rail);
  const rl = decal([{ t: 'RC IN · SB · MAIN OUT 1–8 · AUX 1–6', size: 2.2, color: '#2b2f33' }], 44, 3.5); rl.position.set(0, 13.2, L / 2 - 0.25); g.add(rl);
  return g;
}
function foamPad(w = 16, d = 16, t = 3) { return box(w, t, d, M.foam, 0.6); }
// FlySky FS-iA6B receiver: 47 x 26 x 15. Origin: centre of base. Long axis X, pins toward +X.
function fsia6b() {
  const g = new THREE.Group();
  const b = box(47, 15, 26, M.black, 2); b.position.y = 7.5; g.add(b);
  const t = decal([{ t: 'FS-iA6B', size: 4.2, color: '#d9dde0' }], 26, 8); flat(t, 15.05); t.position.x = -6; g.add(t);
  const h = pinHeader(3, 7, 2.54, 6); h.rotation.z = -Math.PI / 2; h.position.set(23.5, 7.5, 0); g.add(h);
  for (const s of [-1, 1]) g.add(wire([[-20, 13, s * 8], [-30, 14, s * 22], [-38, 15, s * 50]], 0.7, M.wBlack));
  for (const s of [-1, 1]) { const tip = cyl(0.9, 26, M.wWhite, 10); tip.position.set(-39, 15, s * 62); tip.rotation.x = Math.PI / 2; g.add(tip); }
  return g;
}
// Pixhawk kit power module (XT60 in/out). Origin: centre. Current flows along X.
function powerModule() {
  const g = new THREE.Group(); g.add(box(25, 9, 21, M.shrinkBlack, 2));
  for (const s of [-1, 1]) { g.add(wire([[s * 12, 0, -3], [s * 30, 0, -3]], 2, M.wRed)); g.add(wire([[s * 12, 0, 3], [s * 30, 0, 3]], 2, M.wBlack)); const x = box(8, 8, 16, M.xt60, 1.2); x.position.set(s * 34, 0, 0); g.add(x); }
  return g;
}
function lipo() { // 3S 3300 mAh 25C, 135 x 43 x 24. Origin: centre. Long axis Z.
  const g = new THREE.Group(); g.add(box(43, 24, 135, M.lipo, 3));
  const lab = decal([{ t: '3S 3300 mAh', size: 7, weight: 700, color: '#f4f6f8' }, { t: '11.1 V · 25C LiPo', size: 4.5, color: '#9fb4c6' }], 30, 110); lab.rotation.x = -Math.PI / 2; lab.rotation.z = Math.PI / 2; lab.position.y = 12.05;
  const lab2 = lab.clone(); lab2.rotation.x = Math.PI / 2; lab2.position.y = -12.05; g.add(lab, lab2);
  g.add(wire([[-12, 4, 67], [-12, 4, 80], [-8, 0, 92]], 2.4, M.wRed), wire([[-6, 4, 67], [-6, 4, 80], [-4, 0, 92]], 2.4, M.wBlack));
  const x = box(16, 8, 8, M.xt60, 1.2); x.position.set(-6, 0, 98); g.add(x);
  g.add(wire([[12, 6, 67], [14, 6, 76], [16, 4, 84]], 0.8, M.wWhite)); const bl = box(11, 3.2, 5, M.wWhite, 0.4); bl.position.set(16, 4, 87); g.add(bl);
  return g;
}
// Raspberry Pi 5. Origin: board centre, bottom face y=0. Board 85 (X) x 56 (Z), USB/Ethernet at +X end,
// USB-C + micro-HDMI on the +Z edge, GPIO header along the -Z edge.
function pi5(cooler = true) {
  const g = new THREE.Group(), W = 85, D = 56, t = 1.6, hx = [-W / 2 + 3.5, -W / 2 + 61.5], hz = [-D / 2 + 3.5, D / 2 - 3.5];
  const holes = []; for (const x of hx) for (const z of hz) holes.push({ x, z, r: 1.35 });
  g.add(pcb(W, D, t, M.pcbG, holes, 3));
  const eth = box(16, 13.5, 21, M.steel, 0.6); eth.position.set(W / 2 - 8 + 3, t + 6.75, -D / 2 + 45.75 - 0.5); g.add(eth);
  for (const [z, inner] of [[-D / 2 + 9, M.wBlue], [-D / 2 + 27, M.chip]]) { const u = box(17.5, 15.5, 13.5, M.steel, 0.6); u.position.set(W / 2 - 8.75 + 3, t + 7.75, z); g.add(u); for (const yy of [4, 11]) { const s = box(0.4, 1.8, 11.5, inner, 0); s.position.set(W / 2 + 3.05, t + yy, z); g.add(s); } }
  const usbc = box(9, 3.2, 7.5, M.steel, 1.2); usbc.position.set(-W / 2 + 11.2, t + 1.6, D / 2 - 3.5); g.add(usbc);
  for (const x of [-W / 2 + 25.8, -W / 2 + 39.2]) { const h = box(6.5, 3, 7.5, M.steel, 0.8); h.position.set(x, t + 1.5, D / 2 - 3.5); g.add(h); }
  const gpio = pinHeader(20, 2); gpio.position.set(-W / 2 + 32.5, t, -D / 2 + 3.5); g.add(gpio);
  const p1 = decal([{ t: '1', size: 3, color: '#ffffff' }], 3, 3); flat(p1, t + 0.05); p1.position.x = -W / 2 + 5.6; p1.position.z = -D / 2 + 7.6; g.add(p1);
  for (const [x, nm] of [[W / 2 - 29, 'CAM/DISP 0'], [W / 2 - 23, 'CAM/DISP 1']]) {
    const c = fpcConn(14); c.rotation.y = Math.PI / 2; c.position.set(x, t, D / 2 - 15); g.add(c);
    const l = decal([{ t: nm, size: 2.1, color: '#ffffff' }], 14, 3); l.rotation.x = -Math.PI / 2; l.rotation.z = Math.PI / 2; l.position.set(x + 3.2, t + 0.05, D / 2 - 15); g.add(l);
  }
  const fan = box(4, 3, 2.6, M.wWhite, 0.3); fan.position.set(W / 2 - 22, t + 1.5, -D / 2 + 9); g.add(fan);
  const rp1 = box(9, 1, 9, M.chip, 0.3); rp1.position.set(10, t + 0.5, 12); g.add(rp1);
  if (cooler) g.add(activeCooler());
  else { const soc = box(14, 1.4, 14, M.alu, 0.4); soc.position.set(-14, t + 0.7, -2); g.add(soc); }
  const sd = box(11, 1.2, 15, M.chip, 0.3); sd.position.set(-W / 2 + 4, -0.8, 0); g.add(sd);
  return g;
}
function activeCooler() { // official Pi 5 active cooler (≈ 70 x 46 footprint, ~9 mm tall), 2 spring pins
  const g = new THREE.Group(), y0 = 1.6 + 2.2;
  const plateB = box(54, 2, 44, M.alu, 1); plateB.position.set(-12, y0 + 1, -1); g.add(plateB);
  for (let i = 0; i < 12; i++) { const f = box(1.1, 5, 30, M.alu, 0.2); f.position.set(-36 + i * 2.2, y0 + 4.5, -6); g.add(f); }
  const housing = box(30, 7, 30, M.black, 3); housing.position.set(7, y0 + 3.5, 3); g.add(housing);
  const blade = cyl(11, 0.8, M.chip, 7); blade.position.set(7, y0 + 7.1, 3); g.add(blade);
  const hub = cyl(4.5, 1, M.matte, 24); hub.position.set(7, y0 + 7.5, 3); g.add(hub);
  for (const [x, z] of [[-35, -18], [12, 19]]) { const p = cyl(2, 3, M.nylonW, 16); p.position.set(x, y0 + 2.5, z); g.add(p); }
  g.add(wire([[20, y0 + 4, 0], [26, y0 + 5, -10], [20.5, 4, -19]], 0.5, M.wBlack));
  return g;
}
// Arducam CamArray HAT (65 x 56). Origin: centre, bottom y=0. Two camera inputs on the -Z edge, output on +Z edge.
function camArrayHat() {
  const g = new THREE.Group(), W = 65, D = 56, hx = [-29, 29], hz = [-24.5, 24.5];
  const holes = []; for (const x of hx) for (const z of hz) holes.push({ x, z });
  g.add(pcb(W, D, 1.6, M.pcbK, holes, 3));
  for (const [x, nm] of [[-14, 'CAM A'], [14, 'CAM B']]) { const c = fpcConn(16); c.position.set(x, 1.6, -D / 2 + 4); g.add(c); const l = decal([{ t: nm, size: 2.6, color: '#ffffff' }], 16, 4); flat(l, 1.65); l.position.set(x, 1.65, -D / 2 + 10); g.add(l); }
  const o = fpcConn(16); o.rotation.y = Math.PI; o.position.set(0, 1.6, D / 2 - 4); g.add(o);
  const ol = decal([{ t: 'TO PI', size: 2.6, color: '#ffffff' }], 16, 4); flat(ol, 1.65); ol.position.set(0, 1.65, D / 2 - 10); g.add(ol);
  for (const [x, z, w, d] of [[0, -2, 12, 12], [-18, 8, 6, 5], [18, 8, 5, 4]]) { const c = box(w, 1.2, d, M.chip, 0.2); c.position.set(x, 2.2, z); g.add(c); }
  const lab = decal([{ t: 'ARDUCAM CamArray', size: 3, color: '#cfd6dc' }], 34, 5); flat(lab, 1.65); lab.position.set(0, 1.65, 14); g.add(lab);
  return g;
}
// Arducam OV9281 board (40 x 40) with M12 lens. Origin: board centre, back face y=0, lens pointing +Y.
// Hole positions are a guess (34 mm square) until measured.
function ov9281(label = '') {
  const g = new THREE.Group(), holes = [];
  for (const x of [-17, 17]) for (const z of [-17, 17]) holes.push({ x, z, r: 1.1 });
  g.add(pcb(40, 40, 1.6, M.pcbK, holes, 1.5));
  const hold = box(17, 9, 17, M.matte, 1); hold.position.y = 1.6 + 4.5; g.add(hold);
  const barrel = cyl(7, 15.6 - 3, M.lensRing, 40); barrel.position.y = 1.6 + 9 + 6.3 - 3; g.add(barrel);
  for (let k = 0; k < 7; k++) { const r = mesh(new THREE.TorusGeometry(7.02, 0.22, 6, 40), M.lensRing); r.rotation.x = Math.PI / 2; r.position.y = 1.6 + 9 + k * 1.2; g.add(r); }
  const glass = cyl(5, 0.4, M.glass, 40); glass.position.y = 1.6 + 9 + 12.6 - 3 + 0.2; g.add(glass);
  for (const [x, z, w, d] of [[-12, 13, 5, 3], [12, 13, 4, 4], [-13, -12, 3, 2]]) { const c = box(w, 1, d, M.chip, 0.2); c.position.set(x, 2.1, z); g.add(c); }
  const conn = fpcConn(15, M.chip, M.wBrown); conn.rotation.x = Math.PI; conn.position.set(0, 0, 15.5); g.add(conn);
  if (label) { const l = decal([{ t: label, size: 3, weight: 700, color: '#ffffff' }], 10, 5); flat(l, 1.65); l.position.set(12, 1.65, -14); g.add(l); }
  return g;
}
// Generic 850 nm IR dot projector module (exact size depends on the unit you received). Origin: back face, emits +Y.
function irProjector() {
  const g = new THREE.Group();
  g.add(at(box(16, 1.6, 16, M.pcbG, 0.8), 0, 0.8, 0));
  const body = cyl(6, 11, M.aluDark, 32); body.position.y = 1.6 + 5.5; g.add(body);
  const lens = cyl(4.2, 0.6, M.glass, 32); lens.position.y = 1.6 + 11.2; g.add(lens);
  g.add(wire([[0, -0.2, 6], [0, -3, 14], [0, -6, 26]], 0.6, M.wRed), wire([[2, -0.2, 6], [2, -3, 14], [2, -6, 26]], 0.6, M.wBlack));
  return g;
}
// MicoAir MTF-01: 29.3 x 17 x 14.5, mount holes 24.3 x 12. Origin: top face centre (stuck to the frame), lenses face -Y.
function mtf01() {
  const g = new THREE.Group();
  g.add(at(box(17, 14.5, 29.3, M.black, 1.5), 0, -7.25, 0));
  const ring = cyl(4.2, 1.6, M.lensRing, 28); ring.position.set(0, -15, -6); g.add(ring);
  const lens = cyl(3, 0.4, M.glass, 28); lens.position.set(0, -15.85, -6); g.add(lens);
  const tof = box(6, 0.6, 4, M.glass, 0.3); tof.position.set(0, -14.8, 7); g.add(tof);
  const lab = decal([{ t: 'MTF-01', size: 3, color: '#d9dde0' }], 14, 5); lab.rotation.x = Math.PI / 2; lab.position.set(0, -14.55, 1); g.add(lab);
  return g;
}
// Sharp GP2Y0A41SK0F (≈ 29.5 x 13 x 13.5 body, ears with 2 holes). Origin: centre of back face, looks -Y.
function sharpIR() {
  const g = new THREE.Group();
  const s = roundRectShape(44, 13, 6.5); for (const x of [-18.5, 18.5]) { const p = new THREE.Path(); p.absarc(x, 0, 1.6, 0, Math.PI * 2, true); s.holes.push(p); }
  const ears = extrudeY(s, 2, M.matte, 0.2); ears.rotation.x = Math.PI / 2; ears.position.y = 0; g.add(ears);
  const body = box(29.5, 12, 13, M.matte, 1.5); body.position.y = -7; g.add(body);
  for (const x of [-7, 7]) { const w = box(9, 0.6, 7, M.glass, 0.5); w.position.set(x, -13.1, 0); g.add(w); }
  return g;
}
function ubec() { // 5 V 5 A UBEC, ≈ 45 x 26 x 10. Origin: centre. Input +X side, output -X side.
  const g = new THREE.Group(); g.add(box(45, 10, 26, M.shrinkClear, 3));
  const inner = box(38, 6, 20, M.pcbG, 1); g.add(inner);
  const l = decal([{ t: 'UBEC 5V 5A', size: 4, weight: 700, color: '#1b1f22' }], 32, 7); flat(l, 5.05); g.add(l);
  return g;
}
function buzzer() { const g = new THREE.Group(); const b = cyl(6, 9, M.black, 28); b.position.y = 4.5; g.add(b); const h = cyl(1, 0.3, M.chip, 12); h.position.y = 9.1; g.add(h); return g; }
function safetySwitch() { const g = new THREE.Group(); g.add(at(box(16, 6, 16, M.black, 1.5), 0, 3, 0)); const b = cyl(4.5, 2.5, std(0xd13030, 0, 0.3, { emissive: 0x551010 }), 24); b.position.y = 7; g.add(b); return g; }
// Printed electronics deck: 190 x 66 x 3 mm plate on 4 legs (20 mm) over the Pixhawk. Origin: frame centre, legs stand on y=0.
// Pi 5 holes at x -89 / -31, HAT holes at x 29 / 87 (z ±24.5), clear of the Pixhawk underneath.
const DECK = { legs: [[-52, -14], [52, -14], [-52, 14], [52, 14]], pi: [-50, 0], hat: [58, 0], h: 20, t: 3 };
function deck() {
  const g = new THREE.Group(), s = roundRectShape(190, 66, 6), holes = [];
  for (const [x, z] of DECK.legs) holes.push([x, z, 1.7]);
  for (const x of [DECK.pi[0] - 39, DECK.pi[0] + 19, DECK.hat[0] - 29, DECK.hat[0] + 29]) for (const z of [-24.5, 24.5]) holes.push([x, z, 1.4]);
  for (const [x, z, r] of holes) { const p = new THREE.Path(); p.absarc(x, -z, r, 0, Math.PI * 2, true); s.holes.push(p); }
  const sl = roundRectShape(5, 20, 2.5); s.holes.push(new THREE.Path(sl.getPoints(10).map(q => new THREE.Vector2(q.x + 8, q.y))));
  const top = plate(s, DECK.t, [], M.pla, 0.4); top.position.y = DECK.h; g.add(top);
  for (const [x, z] of DECK.legs) { const l = cyl(5, DECK.h, M.pla, 28); l.position.set(x, DECK.h / 2, z); g.add(l); const pk = extrudeY(hexShape(5.8, 1.7), 0.3, M.plaDark, 0); pk.position.set(x, DECK.h + DECK.t + 0.02, z); g.add(pk); }
  return g;
}
function camWedge(stlB64) { // the real STL (camera_mount_arducam_ov9281_2x40mm.stl). Origin: STL origin; STL +Y = forward -> three -Z; STL +Z = up.
  const bin = Uint8Array.from(atob(stlB64), c => c.charCodeAt(0));
  const geo = new STLLoader().parse(bin.buffer); geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
  return group(mesh(geo, M.pla));
}
// Wedge frame (STL coords): optical axis d = (0, cos60, -sin60), along-plate u = (0, sin60, cos60).
const WEDGE = (() => {
  const T = 60 * D2R, u = [0, Math.sin(T), Math.cos(T)], d = [0, Math.cos(T), -Math.sin(T)];
  const Lc = 40 + 2 * (0.5 + 4), L = Lc * u[1] + 12, P1 = [0, L, -4], P0 = [0, L - Lc * u[1], -4 - Lc * u[2]];
  const mid = [0, P0[1] + Lc / 2 * u[1], P0[2] + Lc / 2 * u[2]];
  const toThree = p => V(p[0], p[2], -p[1]);
  return { u: toThree(u), d: toThree(d), mid: toThree(mid), L, Lc, P0: toThree(P0), P1: toThree(P1) };
})();

// ------------------------------------------------------------------ Kit: scene + steps + labels + panel
class Kit {
  constructor(o) {
    this.o = o; this.parts = new Map(); this.labels = []; this.stepList = []; this.ghosts = [];
    this.state = { step: -1, spread: o.spread ?? 1, target: o.spread ?? 1, labels: true };
    const vp = this.vp = document.getElementById('vp');
    document.getElementById('h1').textContent = o.title; document.getElementById('eyebrow').textContent = o.eyebrow || '';
    let ok = true;
    try { this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); } catch (e) { ok = false; }
    if (!ok || !this.renderer.getContext()) { vp.insertAdjacentHTML('beforeend', '<div class="nogl">This view needs WebGL. Open the page in Chrome, Edge or Firefox with hardware acceleration on. The steps and the hardware table on this page still work.</div>'); this.noGL = true; return; }
    const r = this.renderer; r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; vp.prepend(r.domElement);
    const scene = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.cam = new THREE.PerspectiveCamera(30, 1, 1, 8000);
    this.controls = new OrbitControls(this.cam, r.domElement); this.controls.enableDamping = true; this.controls.dampingFactor = 0.09;
    this.controls.addEventListener('change', () => this.dirty = true);
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f94, 0.35));
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.ShadowMaterial({ opacity: 0.15 })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; scene.add(this.ground);
    this.guideMat = new THREE.LineDashedMaterial({ color: 0x2350c4, dashSize: 3, gapSize: 2.5, transparent: true, opacity: 0.8 });
    this.guides = new THREE.LineSegments(new THREE.BufferGeometry(), this.guideMat); this.guides.frustumCulled = false; scene.add(this.guides);
  }
  part(id, obj, opt = {}) {
    if (this.noGL) { this.parts.set(id, { id, obj, home: V(), explode: V(), step: null, guidePts: [] }); return obj; }
    if (opt.ghost) obj.traverse(m => { if (m.isMesh) { m.material = GHOST; m.castShadow = false; } });
    this.scene.add(obj); obj.updateMatrixWorld(true);
    const mats = new Map();
    obj.traverse(m => { if (!opt.ghost && m.isMesh && m.material && m.material.emissive) { if (!mats.has(m.material)) { const c = m.material.clone(); mats.set(m.material, c); } m.material = mats.get(m.material); } });
    let guidePts = opt.guides;
    if (!guidePts) guidePts = opt.perChild ? obj.children.map(c => c.getWorldPosition(V())) : [obj.getWorldPosition(V())];
    else guidePts = guidePts.map(p => V(...p));
    const p = { id, obj, home: obj.position.clone(), explode: V(...(opt.explode || [0, 0, 0])), step: null, mats: [...mats.values()], guidePts, cur: 0, assembledOnly: !!opt.assembledOnly };
    this.parts.set(id, p); return obj;
  }
  ghost(obj) { if (this.noGL) return; obj.traverse(m => { if (m.isMesh) { m.material = GHOST; m.castShadow = false; } }); this.scene.add(obj); this.ghosts.push(obj); }
  label(l) { this.labels.push(l); return l; }
  steps(list) { this.stepList = list; list.forEach((s, i) => s.parts.forEach(id => { const p = this.parts.get(id); if (p) p.step = i; else console.warn('no part', id); })); }
  // ---- per-part offset factor for the current state
  factor(p) {
    const s = this.state;
    if (s.step < 0) return s.spread;
    if (p.step === s.step) return s.spread;
    return 0;
  }
  visible(p) { const s = this.state; return s.step < 0 || p.step === null || p.step <= s.step; }
  apply() {
    const pos = [];
    for (const p of this.parts.values()) {
      const f = this.factor(p); p.cur = f; p.obj.visible = this.visible(p) && !(p.assembledOnly && this.state.step < 0 && f > 0.3);
      p.obj.position.copy(p.home).addScaledVector(p.explode, f);
      if (p.obj.visible && f > 0.02 && p.explode.lengthSq() > 0) for (const g of p.guidePts) { const a = g.clone().addScaledVector(p.explode, f); pos.push(g.x, g.y, g.z, a.x, a.y, a.z); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    this.guides.geometry.dispose(); this.guides.geometry = geo; this.guides.computeLineDistances();
  }
  highlight(t) {
    const cur = this.state.step, col = new THREE.Color(0x2f62e6);
    for (const p of this.parts.values()) { const on = cur >= 0 && p.step === cur; const k = on ? (this.reduce ? 0.12 : 0.09 + 0.06 * Math.sin(t * 3.2)) : 0; for (const m of p.mats) m.emissive.copy(col).multiplyScalar(k); }
  }
  frame(view) {
    const [px, py, pz] = view.pos, [tx, ty, tz] = view.target;
    this.cam.position.set(px, py, pz); this.controls.target.set(tx, ty, tz); this.controls.update();
  }
  tweenView(view, ms = 700) {
    if (!view || this.reduce) { if (view) this.frame(view); return; }
    const p0 = this.cam.position.clone(), t0 = this.controls.target.clone(), p1 = V(...view.pos), t1 = V(...view.target), start = performance.now();
    this.tw = () => { let k = Math.max(0, Math.min(1, (performance.now() - start) / ms)); k = k * k * (3 - 2 * k); this.cam.position.lerpVectors(p0, p1, k); this.controls.target.lerpVectors(t0, t1, k); this.controls.update(); if (k >= 1) this.tw = null; };
  }
  // ---- panel
  buildPanel() {
    const o = this.o, panel = document.getElementById('panel'), byN = new Map(this.labels.map(l => [l.part, l]));
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let h = `<h2>About this assembly</h2><p class="lede">${o.lede}</p>`;
    if (o.topNote) h += `<div class="note">${o.topNote}</div>`;
    h += `<h2>Steps</h2><ol class="steps">`;
    this.stepList.forEach((s, i) => {
      const uses = s.parts.map(id => byN.get(id)).filter(Boolean).map(l => `<b>${l.n}</b> ${esc(l.title)}`).join(' · ');
      h += `<li class="st" data-i="${i}"><button type="button" aria-expanded="false"><span class="k">${String(i + 1).padStart(2, '0')}</span><span class="h">${esc(s.title)}</span></button><div class="body">`;
      if (uses) h += `<p class="uses">Parts: ${uses}</p>`;
      h += `<ol>${s.do.map(d => `<li>${d}</li>`).join('')}</ol>`;
      if (s.warn) h += `<div class="warn"><b>Careful:</b> ${s.warn}</div>`;
      if (s.note) h += `<div class="note">${s.note}</div>`;
      if (s.check) h += `<div class="check"><b>Check:</b> ${s.check}</div>`;
      h += `</div></li>`;
    });
    h += `</ol><h2>Parts and hardware</h2><div class="tbl-wrap"><table class="bom"><thead><tr><th>#</th><th>Part</th><th>Qty</th><th>Goes where</th></tr></thead><tbody>`;
    for (const l of [...this.labels].sort((a, b) => a.n - b.n)) h += `<tr data-n="${l.n}"><td class="num">${l.n}</td><td>${esc(l.title)}${l.spec ? `<span class="sp">${esc(l.spec)}</span>` : ''}</td><td class="qty">${l.qty ?? 1}</td><td>${esc(l.sub || '')}</td></tr>`;
    h += `</tbody></table></div>`;
    if (o.extra) h += o.extra;
    if (o.measure?.length) h += `<h2>Measure when the parts arrive</h2><ul class="measure">${o.measure.map(m => `<li>${m}</li>`).join('')}</ul>`;
    if (o.sources) h += `<h2>Where the sizes come from</h2><p class="lede" style="font-size:12.5px">${o.sources}</p>`;
    panel.innerHTML = h;
    panel.querySelectorAll('.st>button').forEach(b => b.addEventListener('click', () => { const i = +b.parentElement.dataset.i; this.go(this.state.step === i ? -1 : i); }));
  }
  // ---- callouts
  buildCallouts() {
    const box = document.getElementById('callouts');
    for (const l of this.labels) {
      const d = document.createElement('div'); d.className = 'co'; d.innerHTML = `<span class="n">${l.n}</span><span class="t">${l.title}</span>${l.sub ? `<span class="s">${l.sub}</span>` : ''}`;
      const pin = document.createElement('div'); pin.className = 'pin'; pin.textContent = l.n;
      box.append(d, pin); l.el = d; l.pin = pin; l.h = 0;
    }
  }
  layoutCallouts() {
    const W = this.vp.clientWidth, H = this.vp.clientHeight, svg = document.getElementById('leaders');
    if (!W || !H) return;
    const pinMode = W < 760, topM = W < 600 ? 96 : 104, botM = 30, gap = 6, cw = 212;
    const vis = [];
    for (const l of this.labels) {
      const p = this.parts.get(l.part); let show = this.state.labels && p && p.obj.visible;
      if (show && this.state.step >= 0) show = p.step === this.state.step;
      l.el.style.display = 'none'; l.pin.style.display = 'none'; if (!show) continue;
      const a = V(...l.at).addScaledVector(p.explode, p.cur).project(this.cam);
      if (a.z > 1) continue;
      l.ax = (a.x + 1) / 2 * W; l.ay = (1 - a.y) / 2 * H; vis.push(l);
    }
    let lines = '';
    const cur = this.state.step;
    if (pinMode) {
      for (const l of vis) { l.pin.style.display = 'block'; l.pin.style.left = l.ax + 'px'; l.pin.style.top = l.ay + 'px'; l.pin.classList.toggle('cur', cur >= 0); }
      svg.innerHTML = ''; return;
    }
    for (const l of vis) { l.el.style.display = 'block'; l.el.classList.toggle('cur', cur >= 0); if (!l.h) l.h = l.el.offsetHeight || 44; }
    const sides = { L: [], R: [] };
    for (const l of vis) (l.side || (l.ax < W / 2 ? 'L' : 'R')) === 'L' ? sides.L.push(l) : sides.R.push(l);
    const cap = Math.floor((H - topM - botM) / 50);
    while (sides.L.length > cap && sides.R.length < cap) { sides.L.sort((a, b) => b.ax - a.ax); sides.R.push(sides.L.shift()); }
    while (sides.R.length > cap && sides.L.length < cap) { sides.R.sort((a, b) => a.ax - b.ax); sides.L.push(sides.R.shift()); }
    for (const [k, list] of Object.entries(sides)) {
      list.sort((a, b) => a.ay - b.ay);
      const full = list.reduce((t, l) => t + l.h + gap, 0) > H - topM - botM;
      for (const l of list) { l.el.classList.toggle('compact', full); l.hh = full ? 31 : l.h; }
      let y = topM; for (const l of list) { l.y = Math.max(l.ay - l.hh / 2, y); y = l.y + l.hh + gap; }
      let lim = H - botM; for (let i = list.length - 1; i >= 0; i--) { const l = list[i]; if (l.y + l.hh > lim) l.y = lim - l.hh; lim = l.y - gap; }
      for (const l of list) {
        const x = k === 'L' ? 12 : W - cw - 12; l.el.style.left = x + 'px'; l.el.style.top = l.y + 'px';
        const lx = k === 'L' ? x + cw : x, ly = l.y + Math.min(14, l.hh / 2);
        lines += `<path d="M${lx} ${ly} L${(lx + l.ax) / 2 + (k === 'L' ? -10 : 10)} ${ly} L${l.ax} ${l.ay}" fill="none" stroke="var(--ink)" stroke-opacity=".75" stroke-width="1.2"/><circle cx="${l.ax}" cy="${l.ay}" r="3.4" fill="var(--ink)" stroke="var(--stage)" stroke-width="1.5"/>`;
      }
    }
    svg.innerHTML = lines;
  }
  // ---- state
  go(i) {
    const n = this.stepList.length; i = Math.max(-1, Math.min(n - 1, i)); this.state.step = i;
    this.state.spread = this.state.target = 1; document.getElementById('spread').value = 100;
    document.querySelectorAll('.st').forEach(e => { const on = +e.dataset.i === i; e.classList.toggle('cur', on); e.querySelector('button').setAttribute('aria-expanded', on); });
    document.getElementById('stepnum').textContent = i < 0 ? `${n} steps` : `Step ${i + 1} / ${n}`;
    document.getElementById('bAll').classList.toggle('on', i < 0);
    document.getElementById('bPrev').disabled = i < 0;
    document.getElementById('bNext').textContent = i < 0 ? 'Start step 1 ▶' : (i === n - 1 ? 'Finish ▶' : 'Next step ▶');
    document.getElementById('bPlay').textContent = 'Assemble';
    const s = this.stepList[i];
    document.getElementById('curstep').textContent = i < 0 ? (this.o.overview || 'All parts, pulled apart along the dashed lines.') : `Step ${i + 1}: ${s.title}`;
    const ids = new Set(i < 0 ? [] : s.parts.map(id => this.labels.find(l => l.part === id)?.n));
    document.querySelectorAll('table.bom tr[data-n]').forEach(tr => tr.classList.toggle('cur', ids.has(+tr.dataset.n)));
    if (!this.noGL && this.ready) { this.tweenView(i < 0 ? this.o.view : (s.view || null)); this.dirty = true; }
  }
  start() {
    this.buildPanel();
    const $ = id => document.getElementById(id);
    $('bAll').onclick = () => this.go(-1);
    $('bPrev').onclick = () => this.go(this.state.step - 1);
    $('bNext').onclick = () => { const n = this.stepList.length; this.go(this.state.step >= n - 1 ? -1 : this.state.step + 1); };
    $('spread').oninput = e => { this.state.spread = this.state.target = e.target.value / 100; this.dirty = true; $('bPlay').textContent = this.state.spread < 0.5 ? 'Explode' : 'Assemble'; };
    $('bPlay').onclick = () => { this.state.target = this.state.spread < 0.5 ? 1 : 0; $('bPlay').textContent = this.state.target < 0.5 ? 'Explode' : 'Assemble'; };
    $('bLabels').onclick = () => { this.state.labels = !this.state.labels; $('bLabels').classList.toggle('on', !this.state.labels); $('bLabels').textContent = this.state.labels ? 'Labels' : 'Labels off'; this.dirty = true; };
    $('bReset').onclick = () => this.tweenView(this.state.step >= 0 && this.stepList[this.state.step].view || this.o.view);
    window.addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') $('bNext').click(); if (e.key === 'ArrowLeft' && this.state.step >= 0) $('bPrev').click(); });
    const nav = document.getElementById('pnav'); nav.innerHTML = (globalThis.NAV || []).map(p => `<a href="${p.href}"${p.cur ? ' aria-current="page" style="border-color:var(--accent)"' : ''}>${p.text}</a>`).join('');
    this.go(-1);
    if (this.noGL) return;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // fit shadows / ground
    const bb = new THREE.Box3(); for (const p of this.parts.values()) bb.expandByObject(p.obj); for (const g of this.ghosts) bb.expandByObject(g);
    const c = bb.getCenter(V()), size = bb.getSize(V()).length();
    this.ground.position.y = this.o.groundY ?? bb.min.y - 1;
    this.sun.position.set(c.x + size * 0.45, c.y + size * 1.1, c.z + size * 0.6); this.sun.target.position.copy(c);
    Object.assign(this.sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: size * 4 }); this.sun.shadow.camera.updateProjectionMatrix();
    this.frame(this.o.view); this.ready = true;
    const hs = /^#step-(\d+)$/.exec(location.hash); if (hs) { const k = +hs[1] - 1; this.go(k); const v = this.stepList[k]?.view; if (v) this.frame(v); }
    const dv = /^#dbg=([-\d.,]+)$/.exec(location.hash); if (dv) { const a = dv[1].split(',').map(Number); this.frame({ pos: a.slice(0, 3), target: a.slice(3, 6) }); if (a.length > 6) { this.state.spread = this.state.target = a[6]; } }
    this.buildCallouts();
    const resize = () => { const w = this.vp.clientWidth, h = this.vp.clientHeight; if (!w || !h) return; this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.dirty = true; };
    new ResizeObserver(resize).observe(this.vp); resize();
    const loop = (now) => {
      requestAnimationFrame(loop);
      if (this.tw) this.tw(now);
      const s = this.state; let moving = false;
      if (Math.abs(s.target - s.spread) > 0.001) { s.spread += (s.target - s.spread) * (this.reduce ? 1 : 0.075); if (Math.abs(s.target - s.spread) < 0.002) s.spread = s.target; $('spread').value = Math.round(s.spread * 100); moving = true; }
      const ch = this.controls.update();
      if (moving || ch || this.dirty || this.tw || s.step >= 0) {
        this.apply(); this.highlight(now / 1000); this.renderer.render(this.scene, this.cam); this.layoutCallouts(); this.dirty = false;
        if (location.search.includes('debug')) document.title = `cam ${this.cam.position.toArray().map(v => v.toFixed(1))} tgt ${this.controls.target.toArray().map(v => v.toFixed(1))} calls ${this.renderer.info.render.calls} tris ${this.renderer.info.render.triangles}`;
      }
    };
    requestAnimationFrame(loop);
  }
}
