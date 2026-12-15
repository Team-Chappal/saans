// film.js: "One Breath at a Time", the SAANS story film in the Mid-century Cartoon style.
// Every frame is a pure function of t. Timing lives in the constants below; mix.py reads events.json.
import { PAL, shape, ink, plane, ellipse, spline, rrect, rect, move, xform, text, fit, measure, star, sparkle, rays, dashed, arrow,
  setClock, twos, clamp, lerp, seg, ss, eo, eio, back, TAU, hash, paperFinish, reg } from './engine/toon.js';
import { drawOwner, drawHand, armJoints } from './engine/chars.js';
import { icon } from './engine/icons.js';

const W = 1920, H = 1080, BEAT = 60 / 100;
export const DUR = 96;
export const VO = { v01: 1.2, v02: 2.9, v03: 8.6, v04: 12.0, v05: 18.4, v06: 24.4, v07: 26.9, v08: 29.8, v09: 35.4,
  v10: 40.6, v11: 46.0, v12: 49.6, p01: 54.6, v13: 62.6, p02: 66.8, v14: 73.0, v15: 80.8, v16: 89.4 };
const SEC = [
  ['village', 0, 11.6], ['count', 11.6, 24.0], ['split', 24.0, 34.6], ['title', 34.6, 40.0], ['step1', 40.0, 49.0],
  ['step2', 49.0, 62.0], ['step3', 62.0, 72.4], ['trust', 72.4, 80.4], ['walk', 80.4, 88.6], ['end', 88.6, DUR],
].map(([k, t0, t1]) => ({ k, t0, t1 }));
const K = { wave: 1.2, cough: 9.4, swA: 13.4, swB: 22.1, sent: 29.95, register: 31.4, silenceA: 33.4, silenceB: 34.6,
  place: 41.7, tick0: 42.2, rings: 46.0, num: 49.9, marker: 51.6, refer: 54.0, kickA: 63.4, kickB: 65.6, refuse: 65.8,
  m1: 73.0, m2: 74.85, m3: 76.55, walkA: 80.6, walkB: 88.0 };
const TALLY = 47;

// palette (style §3): warm paper, soft atomic-age complements; teal is SAANS and appears nowhere else
const C = { paper: PAL.paper, ink: PAL.ink, product: PAL.teal, productD: PAL.tealD, accent: PAL.coral,
  village: PAL.mustard, count: PAL.avocado, split1: PAL.pink, split2: PAL.blue, step1: PAL.blue, step2: PAL.avocado, step3: PAL.pink, trust: PAL.plum };
const MEERA = { top: PAL.coral, topD: PAL.coralD, skirt: PAL.coral, skirtD: PAL.coralD, border: PAL.mustard };
const MOTHERS = [{ top: PAL.blueD, topD: '#4A6487', skirt: PAL.blue, skirtD: PAL.blueD, border: PAL.white },
  { top: PAL.plum, topD: '#523650', skirt: '#8A5E86', skirtD: PAL.plum, border: PAL.mustardL },
  { top: PAL.avocadoD, topD: '#636A2A', skirt: PAL.avocado, skirtD: PAL.avocadoD, border: PAL.white }];
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2B2420', k);

// ---------------------------------------------------------------- readcheck reporting
let COLLECT = null;
function T(ctx, id, str, x, y, o = {}, pass = false) {
  text(ctx, str, x, y, o);
  if (!COLLECT || !id || (o.alpha ?? 1) < 0.9) return;
  const f = o.font || '64px Jost', w = measure(ctx, str, f), px = parseFloat(f.match(/(\d+)px/)?.[1] || 40);
  const x0 = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, m = ctx.getTransform();
  const P = (a, b) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f], p0 = P(x0, y - px * 0.8), p1 = P(x0 + Math.min(w, o.maxW || w), y + px * 0.2);
  COLLECT.push({ id, text: str, x0: Math.min(p0[0], p1[0]), y0: Math.min(p0[1], p1[1]), x1: Math.max(p0[0], p1[0]), y1: Math.max(p0[1], p1[1]), pass });
}

// ---------------------------------------------------------------- shared helpers (adapted from the style's demo)
function cam(ctx, cx, cy, z = 1) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 9920, 9080); }
const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);
function floor(ctx, col, y) { plane(ctx, rect(-2000, y, 6000, 2000), shade(col, 0.16), { grain: 0.3 }); ink(ctx, [[60, y], [1860, y + 2]], 4, { breaks: 0.3, seed: 801 }); }
function header(ctx, t, s, num, label) {
  const k = eo(seg(twos(t), s.t0 + 0.08, s.t0 + 0.45)); if (k <= 0) return;
  ctx.save(); ctx.translate(-(1 - k) * 560, 0);
  shape(ctx, ellipse(128, 132, 54, 54, 40), { fill: C.ink, line: 0, seed: 700, grain: 0.1, off: [0, 0] });
  text(ctx, String(num), 128, 154, { font: '62px Slab', fill: C.paper, align: 'center' });
  T(ctx, `h${num}k`, `STEP ${num} OF 3`, 206, 104, { font: '600 22px Jost', fill: C.ink, track: 6 });
  const f = fit(ctx, label, '{px}px Slab', 60, 1180, 1, 40);
  T(ctx, `h${num}`, f.lines[0], 204, 170, { font: f.font, fill: C.ink, plate: PAL.white, off: [4, 4] });
  ctx.restore();
}
function tag(ctx, t, t0, id, str, x, y, o = {}) {
  const k = pop(t, t0); if (k <= 0) return;
  const f = fit(ctx, str, '500 {px}px Jost', o.px || 36, o.maxW || 620, 2, 24);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 96, h = 30 + f.lines.length * f.px * 1.2;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: C.paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 17, { n: 8, inner: 0.42, fill: o.star || C.accent, off: [0, 0], rot: t * 0.6 });
  const save = COLLECT; if (k < 0.98) COLLECT = null;
  f.lines.forEach((l, i) => T(ctx, `${id}.${i}`, l, X + 66, y + 15 + f.px * 0.92 + i * f.px * 1.2, { font: f.font, fill: C.ink }));
  COLLECT = save; ctx.restore();
}
function callout(ctx, t, t0, cx, cy, r, inner, bgc, leader, t1 = 1e9) {
  const k = Math.min(back(seg(t, t0, t0 + 0.32), 1.5), 1 - ss(seg(t, t1 - 0.25, t1))); if (k <= 0) return;
  const R = r * k;
  if (leader) { const a = Math.atan2(leader[1] - cy, leader[0] - cx); dashed(ctx, [[cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14)], leader], 4, 14, 10, -t * 40, C.ink, clamp(k)); shape(ctx, ellipse(leader[0], leader[1], 9, 9, 12), { fill: C.ink, line: 0, off: [0, 0], grain: 0 }); }
  shape(ctx, ellipse(cx, cy, R + 16, R + 16, 72), { fill: C.paper, line: 4.5, seed: 720, grain: 0.15, breaks: 0.05 });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.fillStyle = bgc; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.translate(cx, cy); ctx.scale(k, k); const save = COLLECT; if (k < 0.98) COLLECT = null; inner(ctx); COLLECT = save; ctx.restore();
  ink(ctx, ellipse(cx, cy, R, R, 72), 4, { closed: true, seed: 721, breaks: 0.1 });
}
function medallion(ctx, t, tStamp, x, y, n, col, r = 104) {
  const k = pop(t, tStamp, 0.24); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.2, { n: 16, inner: 0.84, fill: PAL.white, off: [0, 0], rot: n * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: col, line: 5, seed: 730 + n, grain: 0.3 });
  text(ctx, String(n), 0, r * 0.38, { font: `${Math.round(r * 1.1)}px Slab`, fill: C.ink, plate: PAL.white, off: [5, 5], align: 'center' });
  ctx.restore();
}
function kneelPose(x, fy, s, handF, handB, face, sari = MEERA) {
  const pose = { x, y: fy, s, dir: 1, view: 'q', kneel: true, face, handF: 'flat', handB: 'grip', sari, bun: true, bindi: true };
  const ik = (which, target) => {
    const sh = armJoints({ ...pose, armF: { a1: 0, a2: 0 }, armB: { a1: 0, a2: 0 } }, which).sh;
    const sx = x + sh[0] * s, sy = fy + (sh[1] + 150) * s;
    const dx = (target[0] - sx) / s, dy = (target[1] - sy) / s, d = Math.max(30, Math.min(Math.hypot(dx, dy), 188)), base = Math.atan2(dy, dx);
    const a = Math.acos(clamp((100 * 100 + d * d - 92 * 92) / (2 * 100 * d), -1, 1));
    const a1 = base - a, el = [Math.cos(a1) * 100, Math.sin(a1) * 100];
    const L = Math.hypot(dx, dy) || 1, a2 = Math.atan2(dy * d / L - el[1], dx * d / L - el[0]);
    return { a1, a2 };
  };
  pose.armF = ik('F', handF); pose.armB = ik('B', handB);
  return pose;
}
const handScreen = (pose, which) => { const J = armJoints(pose, which), k = pose.kneel ? 150 : 0; return [pose.x + J.ha[0] * pose.s * (pose.dir ?? 1), pose.y + (J.ha[1] + k) * pose.s]; };
const blink = (t, ts) => ts.some(b => t > b && t < b + 0.13) ? 1 : 0;

// ---------------------------------------------------------------- props
function drawPhone(ctx, x, y, s, rot, screen) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, rrect(-150, -290, 300, 580, 40), { fill: C.product, line: 5, seed: 300, grain: 0.3, shade: [{ pts: [[60, -300], [170, -300], [170, 300], [80, 300]], color: C.productD, alpha: 0.55 }] });
  shape(ctx, rrect(-126, -250, 252, 490, 16), { fill: PAL.white, line: 3.5, seed: 301, grain: 0.1 });
  shape(ctx, ellipse(0, -270, 7, 7, 12), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
  if (screen) { ctx.save(); ctx.beginPath(); ctx.rect(-126, -250, 252, 490); ctx.clip(); screen(ctx); ctx.restore(); }
  ctx.restore();
}
function smallPhone(ctx, x, y, s, rot, glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, rrect(-26, -48, 52, 96, 10), { fill: C.product, line: 3.2, seed: 310, grain: 0.2 });
  shape(ctx, rrect(-19, -38, 38, 72, 4), { fill: PAL.white, line: 0, seed: 311, grain: 0 });
  ink(ctx, ellipse(0, -4, 11, 11, 20, -Math.PI / 2, -Math.PI / 2 + TAU * (0.3 + 0.7 * glow)), 3, { color: C.product, seed: 312, taper: false });
  ctx.restore();
}
function waveMark(ctx, x, y, w, a, ph, col = C.product, lw = 7) {
  const P = []; for (let i = 0; i <= 40; i++) { const u = i / 40; P.push([x + u * w, y - Math.sin(u * TAU * 1.5 + ph) * a]); }
  ink(ctx, P, lw, { color: col, taper: false, wob: 0.1, seed: 320 });
}
function stopwatch(ctx, x, y, r, p, o = {}) {
  shape(ctx, rrect(x - r * 0.16, y - r * 1.32, r * 0.32, r * 0.26, 4), { fill: PAL.chrome, line: 3, seed: 330 });
  shape(ctx, ellipse(x, y, r, r, 48), { fill: PAL.chrome, line: 4, seed: 331, grain: 0.2 });
  shape(ctx, ellipse(x, y, r * 0.84, r * 0.84, 48), { fill: PAL.white, line: 3, seed: 332, grain: 0.05 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2; ink(ctx, [[x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68], [x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78]], Math.max(2, r * 0.04), { seed: 333 + i, taper: false }); }
  if (o.arc && p > 0) ink(ctx, ellipse(x, y, r * 0.55, r * 0.55, 60, -Math.PI / 2, -Math.PI / 2 + p * TAU), r * 0.09, { color: PAL.coralL, taper: false, seed: 346 });
  const a = -Math.PI / 2 + p * TAU; ink(ctx, [[x, y], [x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7]], Math.max(3, r * 0.05), { seed: 347, taper: false, color: PAL.coralD });
  shape(ctx, ellipse(x, y, r * 0.07, r * 0.07, 12), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
}
// a baby lying on a mat, head to the left. o: breath (-1..1), wriggle (0..1), phone (0..1 placed), cough
function drawBaby(ctx, x, y, s, t, o = {}) {
  const br = o.breath ?? Math.sin(TAU * 0.87 * t), wr = o.wriggle || 0, tw = twos(t);
  const jx = wr * (hash(Math.floor(tw * 12), 1) - 0.5) * 16, jr = wr * (hash(Math.floor(tw * 12), 2) - 0.5) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rrect(-230, -18, 470, 40, 12), { fill: PAL.kraft, line: 3.4, seed: 400, grain: 0.35, shade: [{ pts: rect(-240, 6, 500, 30), color: PAL.kraftD, alpha: 0.7 }] });
  for (let i = 0; i < 6; i++) ink(ctx, [[-200 + i * 80, -14], [-180 + i * 80, 18]], 3, { color: PAL.kraftD, seed: 401 + i, taper: false });
  ctx.translate(jx, 0); ctx.rotate(jr);
  // kicking feet (only while wriggling)
  if (wr > 0) for (let i = 0; i < 2; i++) { const a = Math.sin(tw * 22 + i * 2.1) * 0.6 * wr; ctx.save(); ctx.translate(150, -46 + i * 18); ctx.rotate(a); shape(ctx, ellipse(34, 0, 26, 14, 16), { fill: PAL.skin, line: 3, seed: 410 + i, grain: 0.1 }); ctx.restore(); }
  const cy = -58, ch = 1 + 0.06 * br;
  shape(ctx, xform(spline([[-60, cy - 48 * ch], [60, cy - 52 * ch], [150, cy - 34], [168, cy], [150, cy + 34], [60, cy + 46], [-60, cy + 44], [-110, cy]], true, 6), 0, 0),
    { fill: PAL.pink, line: 4, seed: 420, grain: 0.3, shade: [{ pts: rect(-120, cy + 10, 300, 60), color: PAL.pinkD, alpha: 0.6 }] });
  for (let i = 0; i < 3; i++) ink(ctx, [[-20 + i * 50, cy - 44 * ch], [-10 + i * 50, cy + 40]], 3, { color: PAL.white, seed: 421 + i, taper: false, alpha: 0.8 });
  // head
  shape(ctx, ellipse(-150, cy - 6, 62, 58, 36), { fill: PAL.skin, line: 4, seed: 430, grain: 0.12 });
  ink(ctx, spline([[-196, cy - 34], [-178, cy - 58], [-150, cy - 66], [-136, cy - 52]], false, 6), 6, { color: PAL.hair, seed: 431 });
  const crying = o.fuss ? 1 : 0;
  [[-168, cy - 10], [-132, cy - 12]].forEach(([ex, ey], i) => ink(ctx, crying ? [[ex - 8, ey - 4], [ex + 8, ey + 4]] : [[ex - 9, ey + 2], [ex, ey - 4], [ex + 9, ey + 2]], 3.4, { seed: 432 + i, taper: false }));
  if (o.cough) shape(ctx, ellipse(-150, cy + 22, 9, 7, 12), { fill: PAL.coralD, line: 2.4, seed: 434, grain: 0 }); else ink(ctx, [[-158, cy + 22], [-142, cy + 22]], 3, { seed: 435 });
  shape(ctx, ellipse(-182, cy + 10, 10, 6, 10), { fill: PAL.pink, line: 0, grain: 0, alpha: 0.8 });
  // the phone on the chest, rising with the breath
  if (o.phone > 0) smallPhone(ctx, 30, cy - 52 * ch - 10 + (1 - o.phone) * -60, 0.95, Math.PI / 2 + (o.slide || 0), o.glow || 0);
  ctx.restore();
}
// a baby wrapped in a bundle, held in the arms (for standing mothers)
function bundle(ctx, x, y, s, t, coughK = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, ellipse(0, 0, 70, 38, 30, 0, TAU, -0.15), { fill: PAL.pink, line: 3.6, seed: 450, grain: 0.3 });
  shape(ctx, ellipse(-58, -18, 32, 30, 24), { fill: PAL.skin, line: 3.4, seed: 451, grain: 0.1 });
  ink(ctx, [[-70, -24], [-62, -28]], 3, { seed: 452, taper: false }); ink(ctx, [[-52, -26], [-44, -24]], 3, { seed: 453, taper: false });
  if (coughK > 0) for (let i = 0; i < 3; i++) ink(ctx, ellipse(-104, -8, 18 + i * 16, 18 + i * 16, 16, Math.PI * 0.75, Math.PI * 1.25), 4, { seed: 454 + i, alpha: coughK, taper: false });
  ctx.restore();
}
function mother(ctx, x, y, s, dir, sari, t, coughK = 0, o = {}) {
  const pose = { x, y, s, dir, view: 'q', sari, bun: true, face: o.face || 'neutral', blink: blink(t, [2.1, 6.4, 9.8]), handF: 'flat', handB: 'flat',
    armF: { a1: 1.05, a2: 0.15 }, armB: { a1: 1.25, a2: 0.05 } };
  drawOwner(ctx, pose, t);
  const [hxp, hyp] = handScreen(pose, 'F');
  bundle(ctx, hxp - 30 * s * dir, hyp - 26 * s, s * (dir < 0 ? -1 : 1) * 0.9, t, coughK);
}
function hut(ctx, x, y, s, wall, roof, seed) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rect(-110, -150, 220, 150), { fill: wall, line: 4, seed, grain: 0.3, shade: [{ pts: rect(40, -160, 80, 170), color: shade(wall, 0.15) }] });
  shape(ctx, [[-140, -146], [0, -250], [140, -146]], { fill: roof, line: 4, seed: seed + 1, grain: 0.3 });
  shape(ctx, rrect(-26, -92, 52, 92, 8), { fill: PAL.ink, line: 0, seed: seed + 2, off: [0, 0], grain: 0.1 });
  ctx.restore();
}
function tree(ctx, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rect(-12, -150, 24, 150), { fill: PAL.brown, line: 3.5, seed: 460 });
  shape(ctx, ellipse(0, -220, 100, 110, 30), { fill: PAL.avocado, line: 4, seed: 461, grain: 0.35, shade: [{ pts: ellipse(36, -190, 90, 100, 24), color: PAL.avocadoD, alpha: 0.5 }] });
  ctx.restore();
}
function sun(ctx, x, y, r, t) {
  rays(ctx, x, y, 30, r * 4.6, PAL.mustardL, { rot: twos(t) * 0.05, alpha: 0.42, r0: r * 1.1 });
  shape(ctx, ellipse(x, y, r, r, 48), { fill: PAL.white, line: 0, seed: 470, grain: 0.15, off: [0, 0] });
}

// ---------------------------------------------------------------- scenes
function sVillage(ctx, t, s) {
  bg(ctx, C.village);
  const z = lerp(1, 1.05, ss(seg(t, 0, 8.6))) + 0.18 * eio(seg(t, 8.6, 11.6));
  const cx = lerp(960, 1220, eio(seg(t, 8.6, 11.6))), cy = lerp(560, 600, eio(seg(t, 8.6, 11.6)));
  ctx.save(); cam(ctx, cx, cy, z);
  sun(ctx, 1500, 470, 130, t);
  floor(ctx, C.village, 790);
  hut(ctx, 230, 790, 0.95, PAL.white, PAL.coral, 480); hut(ctx, 470, 790, 0.7, PAL.kraftL, PAL.brownL, 484); tree(ctx, 1810, 790, 1.05);
  // the queue of mothers, facing Meera
  [1170, 1370, 1570].forEach((x, i) => mother(ctx, x, 812, 0.82, -1, MOTHERS[i], t, i === 0 ? ss(seg(t, K.cough, K.cough + 0.3)) * (1 - ss(seg(t, K.cough + 1.4, K.cough + 1.8))) : 0));
  // Meera waves
  const wave = seg(t, K.wave, K.wave + 1.6), wv = Math.sin(twos(t) * 18) * 0.25 * Math.sin(Math.PI * wave);
  drawOwner(ctx, { x: 700, y: 816, s: 1.0, dir: 1, view: 'q', sari: MEERA, bun: true, bindi: true, face: wave > 0 && wave < 1 ? 'happy' : 'neutral', blink: blink(t, [3.4, 7.1]),
    armF: wave > 0 && wave < 1 ? { a1: -0.9, a2: -1.9 + wv } : { a1: 1.3, a2: 1.52 }, handF: 'open', handB: 'grip', armB: { a1: 1.6, a2: 1.4 } }, t);
  shape(ctx, rrect(612, 470, 64, 84, 12), { fill: PAL.kraft, line: 3.4, seed: 490, grain: 0.3 }); // her bag
  ctx.restore();
  text(ctx, 'One breath at a time', 120, 150, { font: '700 58px Oleo', fill: C.ink, plate: PAL.white, off: [4, 4], alpha: ss(seg(t, 0.3, 1.0)) * (1 - ss(seg(t, 7.6, 8.2))) });
  if (t > 0.9 && t < 7.7) T(ctx, 'title', 'One breath at a time', 120, 150, { font: '700 58px Oleo', fill: C.ink, alpha: 0 }, false);
}
function sCount(ctx, t, s) {
  bg(ctx, C.count);
  ctx.save(); cam(ctx, 960, 560, lerp(1, 1.06, ss(seg(t, s.t0, s.t1))));
  floor(ctx, C.count, 840);
  // the baby (the mother has laid her down); breathing at about 52 a minute
  drawBaby(ctx, 1080, 840, 1.0, t, { cough: t > 19.0 && t < 19.5 });
  const look = seg(t, K.swA - 0.4, K.swA);
  const pose = kneelPose(560, 840, 1.0, [970, 790], [lerp(690, 720, look), lerp(700, 560, look)], t > K.swA && t < K.swB ? 'focus' : 'neutral');
  pose.blink = blink(t, [12.5, 17.0, 21.5]);
  drawOwner(ctx, pose, t);
  const [sx, sy] = handScreen(pose, 'B');
  const p = seg(t, K.swA, K.swB);
  stopwatch(ctx, sx + 12, sy - 40, 40, p);
  ctx.restore();
  callout(ctx, t, K.swA - 0.3, 1440, 330, 230, g => {
    stopwatch(g, 0, -10, 150, p, { arc: true });
    T(g, 'cw', p >= 1 ? '1:00' : `0:${String(Math.floor(p * 60)).padStart(2, '0')}`, 0, 210, { font: '40px Slab', fill: C.ink, align: 'center' }, true);
  }, tint(C.count, 0.55), [sx + 12, sy - 40].map((v, i) => i ? (v - 560) * 1.03 + 540 : (v - 960) * 1.03 + 960));
  // the tally card
  const n = Math.floor(TALLY * clamp((t - K.swA) / (K.swB - K.swA)));
  const ck = pop(t, K.swA + 0.3);
  if (ck > 0) { ctx.save(); ctx.translate(1440, 640); ctx.scale(ck, ck);
    shape(ctx, rrect(-240, -10, 480, 120, 16), { fill: C.paper, line: 3.6, seed: 740, grain: 0.15, off: [6, 5] });
    T(ctx, 'ck', 'BREATHS COUNTED', -210, 40, { font: '600 22px Jost', fill: C.ink, track: 4 });
    for (let i = 0; i < Math.min(n, 30); i++) { const g5 = Math.floor(i / 5), k5 = i % 5, x0 = -210 + g5 * 46; if (k5 < 4) ink(ctx, [[x0 + k5 * 8, 60], [x0 + k5 * 8, 94]], 3, { seed: 750 + i, taper: false }); else ink(ctx, [[x0 - 4, 88], [x0 + 32, 64]], 3, { seed: 750 + i, taper: false }); }
    T(ctx, 'cn', String(n), 210, 92, { font: '64px Slab', fill: C.ink, plate: PAL.white, off: [3, 3], align: 'right' }, n < TALLY);
    ctx.restore(); }
  tag(ctx, t, 12.5, 'tg1', 'Count the breaths for 1 minute', 110, 120);
  tag(ctx, t, 18.6, 'tg2', '50 or more: go to the clinic today', 110, 228);
}
function sSplit(ctx, t, s) {
  const kl = eo(seg(twos(t), s.t0, s.t0 + 0.35)), kr = eo(seg(twos(t), s.t0 + 0.15, s.t0 + 0.5));
  bg(ctx, C.count);
  plane(ctx, rect(0, H * (1 - kl), W / 2, H), C.split1, { grain: 0.25 });
  plane(ctx, rect(W / 2, H * (1 - kr), W / 2, H), C.split2, { grain: 0.25 });
  ink(ctx, [[W / 2, -10], [W / 2, H + 10]], 6, { seed: 760, breaks: 0.1 });
  const L = (cx, k0, kicker, num, val, id) => {
    const a = pop(t, k0);
    if (a <= 0) return;
    ctx.save(); ctx.translate(cx, 540); ctx.scale(a, a); ctx.translate(-cx, -540);
    T(ctx, id + 'k', kicker, cx, 230, { font: '700 64px Oleo', fill: C.ink, plate: PAL.white, off: [4, 4], align: 'center' });
    T(ctx, id + 'n', num, cx, 560, { font: '300px Slab', fill: C.ink, plate: val > 50 ? PAL.mustard : PAL.white, off: [8, 7], align: 'center' });
    // the clinic line
    const x0 = cx - 300, x1 = cx + 300, y = 650, X = v => lerp(x0, x1, (v - 30) / 40);
    ink(ctx, [[x0, y], [x1, y]], 7, { seed: 761, taper: false });
    shape(ctx, rect(X(50) - 5, y - 46, 10, 92), { fill: PAL.coral, line: 3, seed: 762, grain: 0 });
    T(ctx, id + 'l', '50  ·  clinic line', X(50), y + 80, { font: '500 30px Jost', fill: C.ink, align: 'center' });
    const mk = pop(t, k0 + 0.5);
    if (mk > 0) shape(ctx, ellipse(X(val), y, 22 * mk, 22 * mk, 24), { fill: PAL.white, line: 4.5, seed: 763, grain: 0.1 });
    ctx.restore();
  };
  L(480, VO.v06, 'Meera counted', '47', 47, 'sl');
  L(1440, VO.v07, 'The baby took', '52', 52, 'sr');
  // the stamp lands on the left block
  const st = pop(t, K.sent, 0.18);
  if (st > 0) { ctx.save(); ctx.translate(480, 420); ctx.rotate(-0.16); ctx.scale(2 - st, 2 - st); ctx.globalAlpha = clamp(st * 2);
    ink(ctx, rrect(-250, -62, 500, 124, 18), 9, { closed: true, color: PAL.coralD, breaks: 0.18, seed: 764 });
    shape(ctx, rrect(-244, -56, 488, 112, 16), { fill: PAL.white, line: 0, seed: 768, grain: 0.3, alpha: 0.82, off: [0, 0] });
    T(ctx, 'stamp', 'SENT HOME', 0, 26, { font: '72px Slab', fill: PAL.coralD, align: 'center' });
    ctx.restore(); }
  // the empty register
  const rk = eo(seg(twos(t), K.register, K.register + 0.4));
  if (rk > 0) { ctx.save(); ctx.translate(0, (1 - rk) * 260);
    shape(ctx, rrect(460, 780, 1000, 120, 16), { fill: PAL.white, line: 4, seed: 765, grain: 0.15, off: [6, 5] });
    for (let i = 0; i < 3; i++) ink(ctx, [[490, 826 + i * 30], [1430, 826 + i * 30]], 2, { color: PAL.blueL, seed: 766 + i, taper: false });
    T(ctx, 'rg1', 'VISIT REGISTER', 500, 820, { font: '600 22px Jost', fill: C.ink, track: 4 });
    T(ctx, 'rg2', 'Breath count:', 500, 878, { font: '500 40px Jost', fill: C.ink });
    dashed(ctx, [[760, 884], [1100, 884]], 4, 16, 12, 0, C.ink);
    ctx.restore(); }
}
function sTitle(ctx, t, s) {
  bg(ctx, C.village);
  rays(ctx, 640, 540, 32, 1500, PAL.mustardL, { rot: twos(t) * 0.04, alpha: 0.5 });
  sparkle(ctx, 420, 260, 40, { fill: PAL.white, rot: twos(t) }); sparkle(ctx, 880, 820, 30, { fill: PAL.white, rot: -twos(t) });
  const k = pop(t, s.t0 + 0.2, 0.4);
  ctx.save(); ctx.translate(640, 560); ctx.scale(k, k); ctx.translate(-640, -560);
  drawPhone(ctx, 640, 560, 0.78, -0.12, g => { waveMark(g, -90, -40, 180, 34, twos(t) * 3, C.product, 12); text(g, 'SAANS', 0, 120, { font: '44px Slab', fill: C.ink, align: 'center' }); });
  ctx.restore();
  const w = seg(t, VO.v09, VO.v09 + 0.6);
  if (w > 0) { ctx.save(); ctx.beginPath(); ctx.rect(1000, 250, 900 * w, 160); ctx.clip(); T(ctx, 'tk', 'Now, meet', 1010, 370, { font: '700 80px Oleo', fill: C.ink, plate: PAL.white, off: [4, 4] }); ctx.restore(); }
  const a = pop(t, VO.v09 + 0.8, 0.32);
  if (a > 0) { ctx.save(); ctx.translate(1010, 560); ctx.scale(a, a); ctx.translate(-1010, -560); T(ctx, 'tw', 'SAANS', 1000, 580, { font: '210px Slab', fill: C.ink, plate: C.product, off: [8, 7] }); ctx.restore(); }
  const f = fit(ctx, 'A breath counter on the phone she already carries.', '500 {px}px Jost', 40, 760, 2, 30);
  f.lines.forEach((l, i) => T(ctx, 'tl' + i, l, 1010, 680 + i * 52, { font: f.font, fill: C.ink, alpha: ss(seg(t, 35.9, 36.3)) }));
  if (t > 36.3) f.lines.forEach((l, i) => T(ctx, 'tl' + i, l, 1010, 680 + i * 52, { font: f.font, fill: C.ink, alpha: 0 }));
  medallion(ctx, t, 39.4, 640, 560, 1, C.step1);
}
function screenRing(g, t, t0, t1, chaos = 0) {
  const p = clamp((t - t0) / (t1 - t0));
  ink(g, ellipse(0, -60, 110, 110, 60), 14, { closed: true, color: tint(C.product, 0.7), seed: 500, taper: false });
  if (p > 0) ink(g, ellipse(0, -60, 110, 110, 60, -Math.PI / 2, -Math.PI / 2 + p * TAU), 14, { color: C.product, seed: 501, taper: false });
  T(g, 'ring', `0:${String(Math.max(0, Math.ceil(30 * (1 - p)))).padStart(2, '0')}`, 0, -44, { font: '58px Slab', fill: C.ink, align: 'center' }, true);
  const P = []; for (let i = 0; i <= 40; i++) { const u = i / 40, tt = twos(t) - (1 - u) * 2.4; let y = Math.sin(TAU * 0.9 * tt) * 22; if (chaos) y = lerp(y, (hash(Math.floor(tt * 24), 3) - 0.5) * 120, chaos); P.push([-100 + u * 200, 120 - y]); }
  ink(g, P, 6, { color: C.product, taper: false, wob: 0.1, seed: 502 });
}
function sStep1(ctx, t, s) {
  bg(ctx, C.step1);
  ctx.save(); cam(ctx, 960, 560, lerp(1, 1.06, ss(seg(t, s.t0, s.t1))));
  floor(ctx, C.step1, 840);
  const lift = ss(seg(t, 40.7, 41.2)), put = eo(seg(t, 41.25, K.place)), rel = ss(seg(t, 42.5, 43.0));
  const placed = t >= K.place;
  drawBaby(ctx, 1000, 840, 1.0, t, { phone: placed ? 1 : 0, glow: seg(t, K.tick0, 47.8) });
  const chest = [1030, 730];
  let hand = [lerp(820, 860, lift), lerp(700, 600, lift)];
  hand = [lerp(hand[0], chest[0] - 10, put), lerp(hand[1], chest[1] + 6, put)];
  hand = [lerp(hand[0], 760, rel), lerp(hand[1], 800, rel)];
  const pose = kneelPose(560, 840, 1.0, hand, [700, 800], placed ? 'happy' : 'focus');
  pose.handF = placed && rel > 0.3 ? 'flat' : 'grip'; pose.blink = blink(t, [44.0, 47.6]);
  drawOwner(ctx, pose, t);
  if (!placed) { const [hxp, hyp] = handScreen(pose, 'F'); smallPhone(ctx, hxp + 16, hyp - 22, 0.95, Math.PI / 2 - 0.3 * (1 - put), 0); }
  // breath rings from the phone
  if (t > K.rings) for (let i = 0; i < 3; i++) { const ph = (twos(t) * 0.9 + i / 3) % 1; ink(ctx, ellipse(1030, 708, 40 + ph * 120, 18 + ph * 54, 30, Math.PI * 1.05, Math.PI * 1.95), 4, { color: C.product, alpha: 1 - ph, seed: 510 + i, taper: false }); }
  ctx.restore();
  callout(ctx, t, 42.0, 1460, 390, 230, g => { shape(g, rrect(-170, -230, 340, 460, 24), { fill: PAL.white, line: 3.5, seed: 520, grain: 0.05, off: [0, 0] }); screenRing(g, t, K.tick0, 47.8); }, tint(C.step1, 0.55), [(1030 - 960) * 1.03 + 960 + 20, (708 - 560) * 1.03 + 540]);
  tag(ctx, t, 43.0, 's1a', '30 seconds. No tapping.', 1460, 660, { align: 'center' });
  tag(ctx, t, 45.7, 's1b', 'It feels each breath', 1460, 770, { align: 'center', maxW: 560 });
  header(ctx, t, s, 1, 'Rest the phone on the chest');
  medallion(ctx, t, 48.4, 1460, 390, 2, C.step2);
}
function resultScreen(g, t, t0, o = {}) {
  const n = Math.min(54, Math.floor(54 * eo(seg(twos(t), t0, t0 + 0.9))));
  T(g, 'r54', String(n), 0, -80, { font: '170px Slab', fill: C.ink, plate: tint(C.product, 0.4), off: [6, 5], align: 'center' }, n < 54);
  T(g, 'rbpm', 'breaths a minute', 0, -20, { font: '500 30px Jost', fill: C.ink, align: 'center' });
  const ma = pop(t, o.marker ?? K.marker), x0 = -100, x1 = 100, y = 50, X = v => lerp(x0, x1, (v - 30) / 40);
  if (ma > 0) { ink(g, [[x0, y], [x1, y]], 5, { seed: 530, taper: false }); shape(g, rect(X(50) - 3, y - 24, 6, 48), { fill: PAL.coral, line: 2, seed: 531, grain: 0 });
    T(g, 'r50', '50', X(50), y - 32, { font: '26px Slab', fill: C.ink, align: 'center' }); shape(g, ellipse(X(54), y, 13 * ma, 13 * ma, 16), { fill: C.product, line: 3, seed: 532, grain: 0 }); }
  const rk = pop(t, o.refer ?? K.refer, 0.24);
  if (rk > 0) { g.save(); g.translate(0, 140); g.scale(rk, rk); shape(g, rrect(-112, -36, 224, 72, 36), { fill: C.product, line: 3.5, seed: 533, grain: 0.15 });
    T(g, 'rref', 'REFER TODAY', 0, 12, { font: '600 30px Jost', fill: PAL.white, align: 'center', track: 2 }); g.restore(); }
  if (t > (o.refer ?? K.refer) + 0.4) T(g, 'rchest', 'Check for chest indrawing', 0, 206, { font: '500 22px Jost', fill: C.ink, align: 'center' });
}
function balloon(ctx, t, t0, dur, str, x, y, w, tail) {
  const k = pop(t, t0 - 0.3, 0.3) * (1 - ss(seg(t, t0 + dur + 0.6, t0 + dur + 0.9))); if (k <= 0) return;
  const f = fit(ctx, str, '500 {px}px Jost', 34, w - 110, 3, 26), h = 100 + f.lines.length * f.px * 1.25;
  ctx.save(); ctx.translate(x, y + h / 2); ctx.scale(k, k); ctx.translate(-x, -(y + h / 2));
  shape(ctx, [...rrect(x, y, w, h, 28)], { fill: PAL.white, line: 4, seed: 540, grain: 0.1, off: [6, 5] });
  if (tail) { shape(ctx, [[x + 40, y + h - 6], [tail[0], tail[1]], [x + 110, y + h - 6]], { fill: PAL.white, line: 0, seed: 541, grain: 0, off: [6, 5] });
  ink(ctx, [[x + 40, y + h - 2], tail, [x + 110, y + h - 2]], 4, { seed: 542 }); }
  // a little speaker
  const sx = x + 46, sy = y + 46; shape(ctx, [[sx - 14, sy - 8], [sx - 4, sy - 8], [sx + 8, sy - 18], [sx + 8, sy + 18], [sx - 4, sy + 8], [sx - 14, sy + 8]], { fill: C.product, line: 2.5, seed: 543, grain: 0 });
  for (let i = 1; i <= 2; i++) ink(ctx, ellipse(sx + 8, sy, 10 * i + 4, 10 * i + 4, 12, -0.8, 0.8), 3, { seed: 544 + i, color: C.product, taper: false, alpha: 0.5 + 0.5 * Math.sin(twos(t) * 10 - i) });
  text(ctx, 'THE PHONE SAYS', x + 78, y + 54, { font: '600 20px Jost', fill: C.ink, track: 4 });
  const chars = Math.floor(str.length * clamp((t - t0) / Math.max(0.5, dur - 0.3))); let left = chars;
  f.lines.forEach((l, i) => { const v = l.slice(0, Math.max(0, left)); left -= l.length + 1; if (v) text(ctx, v, x + 44, y + 108 + i * f.px * 1.25, { font: f.font, fill: C.ink }); });
  ctx.restore();
}
function sStep2(ctx, t, s) {
  bg(ctx, C.step2);
  rays(ctx, 640, 600, 28, 1400, tint(C.step2, 0.3), { rot: twos(t) * 0.03, alpha: 0.45 });
  const bob = Math.sin(twos(t) * 2) * 4;
  drawPhone(ctx, 640, 600 + bob, 1.1, -0.05, g => resultScreen(g, t, K.num));
  drawHand(ctx, 660, 1010 + bob, -Math.PI / 2, 'grip', 1, 3.0);
  tag(ctx, t, 51.4, 's2a', 'Age 7 months: refer at 50 or more', 1110, 300);
  balloon(ctx, t, VO.p01, 5.27, 'The rate is 54 breaths a minute. Refer today, and check for chest indrawing.', 1110, 470, 700, [930, 700]);
  header(ctx, t, s, 2, 'It counts, and checks the rule');
  medallion(ctx, t, 61.4, 640, 560, 3, C.step3);
}
function refusalScreen(g, t, t0) {
  const k = pop(t, t0, 0.3);
  if (k > 0) { g.save(); g.scale(k, k);
    ink(g, ellipse(0, -110, 70, 70, 50, -Math.PI / 2 + 0.6, Math.PI * 1.5 - 0.3), 12, { color: C.product, taper: false, seed: 550 });
    shape(g, [[-20, -196], [16, -180], [-14, -160]], { fill: C.product, line: 0, seed: 551, grain: 0 });
    g.restore(); }
  if (t > t0 + 0.2) {
    T(g, 'nf1', 'Not reliable', 0, 20, { font: '42px Slab', fill: C.ink, align: 'center' });
    T(g, 'nf2', 'Count by hand', 0, 76, { font: '500 28px Jost', fill: C.ink, align: 'center' });
    T(g, 'nf3', 'for one minute.', 0, 112, { font: '500 28px Jost', fill: C.ink, align: 'center' });
    ink(g, rrect(-100, 150, 200, 60, 30), 4, { closed: true, color: C.product, seed: 552 });
    T(g, 'nf4', 'Try again', 0, 190, { font: '600 26px Jost', fill: C.productD, align: 'center' });
  }
}
function sStep3(ctx, t, s) {
  bg(ctx, C.step3);
  ctx.save(); cam(ctx, 900, 560, lerp(1.02, 1.08, ss(seg(t, s.t0, s.t1))));
  floor(ctx, C.step3, 840);
  const wr = ss(seg(t, K.kickA, K.kickA + 0.3)) * (1 - ss(seg(t, K.kickB - 0.3, K.kickB)));
  drawBaby(ctx, 860, 840, 1.0, t, { phone: 1, wriggle: wr, fuss: wr > 0.3, slide: 0.35 * ss(seg(t, K.kickA, K.kickB)), glow: seg(t, 62.2, K.refuse) });
  if (wr > 0) for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6 + Math.sin(twos(t) * 9 + i) * 0.1; ink(ctx, [[760 + Math.cos(a - 1.57) * 120, 700 + Math.sin(a - 1.57) * 120], [760 + Math.cos(a - 1.57) * 150, 700 + Math.sin(a - 1.57) * 150]], 5, { seed: 560 + i }); }
  ctx.restore();
  callout(ctx, t, 63.0, 1440, 380, 240, g => { shape(g, rrect(-170, -230, 340, 460, 24), { fill: PAL.white, line: 3.5, seed: 570, grain: 0.05, off: [0, 0] });
    if (t < K.refuse) screenRing(g, t, 62.4, 72, ss(seg(t, K.kickA, K.kickA + 0.5))); else refusalScreen(g, t, K.refuse); }, tint(C.step3, 0.55), [880 + 18, 700]);
  balloon(ctx, t, VO.p02, 4.17, 'This reading is not reliable. Count the breaths by hand for one minute.', 1110, 690, 680, null);
  header(ctx, t, s, 3, 'A shaky reading? It will not guess');
}
function noIcon(ctx, x, y) { ink(ctx, [[x - 96, y - 96], [x + 96, y + 96]], 12, { color: PAL.coralD, taper: false, seed: 580 }); }
function sTrust(ctx, t, s) {
  bg(ctx, C.trust);
  T(ctx, 'trt', 'Built to be trusted', W / 2, 210, { font: '84px Slab', fill: PAL.white, plate: PAL.coral, off: [6, 5], align: 'center', alpha: ss(seg(t, s.t0 + 0.3, s.t0 + 0.6)) });
  const items = [[480, K.m1, 'Never names a disease', 'b'], [960, K.m2, 'Needs no internet', 'w'], [1440, K.m3, 'Nothing leaves the phone', 'p']];
  items.forEach(([x, t0, lab, kind], i) => {
    const k = pop(t, t0, 0.3); if (k <= 0) return;
    ctx.save(); ctx.translate(x, 520); ctx.scale(k, k);
    star(ctx, 0, 0, 170, { n: 18, inner: 0.86, fill: PAL.mustard, off: [0, 0], rot: i * 0.3 });
    shape(ctx, ellipse(0, 0, 140, 140, 60), { fill: PAL.white, line: 5, seed: 590 + i, grain: 0.2 });
    if (kind === 'b') { shape(ctx, [...rrect(-70, -60, 140, 96, 24)], { fill: tint(C.product, 0.5), line: 4, seed: 594, grain: 0.1 }); shape(ctx, [[-30, 34], [-50, 70], [0, 36]], { fill: tint(C.product, 0.5), line: 3, seed: 595, grain: 0 }); text(ctx, '?', 0, 6, { font: '72px Slab', fill: C.ink, align: 'center' }); noIcon(ctx, 0, 0); }
    else if (kind === 'w') { icon(ctx, 'wifi', 0, 0, 180, { main: C.product, light: PAL.white, dark: C.productD }); noIcon(ctx, 0, 0); }
    else { icon(ctx, 'phone', -10, 0, 200, { main: C.product, light: PAL.white, dark: C.productD }); icon(ctx, 'key', 60, 50, 90, { main: PAL.mustard, light: PAL.white, dark: PAL.mustardD }); }
    ctx.restore();
    if (k > 0.98) T(ctx, 'tr' + i, lab, x, 780, { font: '500 40px Jost', fill: PAL.white, align: 'center' });
  });
}
function sWalk(ctx, t, s) {
  bg(ctx, C.village);
  const u = eio(seg(t, K.walkA, K.walkB)), px = lerp(320, 1240, u);
  ctx.save(); cam(ctx, lerp(820, 1100, u), 560, 1.0);
  sun(ctx, 1080, 600, 110, t);
  floor(ctx, C.village, 800);
  // the clinic
  shape(ctx, rect(1380, 430, 440, 370), { fill: PAL.white, line: 4.5, seed: 600, grain: 0.25, shade: [{ pts: rect(1700, 420, 140, 390), color: PAL.paperD }] });
  shape(ctx, [[1350, 436], [1600, 330], [1850, 436]], { fill: PAL.coral, line: 4.5, seed: 601, grain: 0.3 });
  shape(ctx, rrect(1540, 640, 100, 160, 10), { fill: PAL.tealD, line: 4, seed: 602, grain: 0.2 });
  shape(ctx, rrect(1440, 470, 320, 92, 12), { fill: PAL.mustardL, line: 4, seed: 603, grain: 0.2 });
  T(ctx, 'clinic', 'CLINIC', 1600, 534, { font: '58px Slab', fill: C.ink, align: 'center' });
  // the path, drawn on as they walk
  dashed(ctx, [[260, 830], [800, 840], [1300, 826], [1590, 804]], 5, 22, 14, 0, C.ink, clamp(u * 1.1));
  const step = Math.abs(Math.sin(twos(t) * 7)) * 10 * (u > 0 && u < 1 ? 1 : 0);
  mother(ctx, px - 170, 812 - step, 0.86, 1, MOTHERS[0], t, 0, { face: 'happy' });
  drawOwner(ctx, { x: px + 40, y: 816 - Math.abs(Math.sin(twos(t) * 7 + 1.2)) * 10 * (u > 0 && u < 1 ? 1 : 0), s: 0.95, dir: 1, view: 'q', sari: MEERA, bun: true, bindi: true, face: 'happy', blink: blink(t, [82.5, 86.1]),
    armF: { a1: 0.9, a2: 0.4 }, handF: 'point', armB: { a1: 1.7, a2: 1.5 } }, t);
  ctx.restore();
  tag(ctx, t, 84.4, 'wt', 'Referred today, in time', W / 2, 170, { align: 'center', star: C.product });
}
function sEnd(ctx, t, s) {
  bg(ctx, C.paper);
  rays(ctx, W / 2, 470, 36, 1600, PAL.paperD, { rot: twos(t) * 0.03, alpha: 0.7 });
  const k = pop(t, s.t0 + 0.2, 0.4);
  ctx.save(); ctx.translate(W / 2, 470); ctx.scale(k, k);
  shape(ctx, ellipse(-330, -30, 96, 96, 48), { fill: C.product, line: 5, seed: 610, grain: 0.25 });
  waveMark(ctx, -386, -30, 112, 26, twos(t) * 3, PAL.white, 11);
  T(ctx, 'ew', 'SAANS', -200, 40, { font: '200px Slab', fill: C.ink, plate: C.product, off: [8, 7] });
  ctx.restore();
  T(ctx, 'et', 'It decides who is seen first.', W / 2, 700, { font: '700 64px Oleo', fill: C.ink, plate: PAL.white, off: [4, 4], align: 'center', alpha: ss(seg(t, VO.v16 + 1.0, VO.v16 + 1.4)) });
  T(ctx, 'ef', 'iQOO BUILDERS CUP  ·  HEALTHTECH TRACK  ·  CONCEPT FILM', W / 2, 820, { font: '600 22px Jost', fill: C.ink, track: 5, align: 'center', alpha: ss(seg(t, 90.4, 90.8)) });
}
const DRAW = { village: sVillage, count: sCount, split: sSplit, title: sTitle, step1: sStep1, step2: sStep2, step3: sStep3, trust: sTrust, walk: sWalk, end: sEnd };

// ---------------------------------------------------------------- transitions (style §6: circles, colour-block wipes, cuts)
const TR = {
  count: { kind: 'wipeR', d: 0.32 }, split: { kind: 'cut' }, title: { kind: 'iris', d: 0.55, from: [960, 560] },
  step1: { kind: 'iris', d: 0.5, from: [640, 560] }, step2: { kind: 'iris', d: 0.5, from: [1460, 390] }, step3: { kind: 'iris', d: 0.5, from: [640, 560] },
  trust: { kind: 'wipeU', d: 0.32 }, walk: { kind: 'wipeR', d: 0.32 }, end: { kind: 'iris', d: 0.6, from: [1240, 560] },
};
const sectionAt = t => SEC.find(s => t >= s.t0 && t < s.t1) || SEC[SEC.length - 1];
function drawSec(ctx, t, s) { ctx.save(); DRAW[s.k](ctx, t, s); ctx.restore(); }
export function renderFilm(ctx, t, o = {}) {
  setClock(t); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const s = sectionAt(t), i = SEC.indexOf(s), pv = SEC[i - 1], tr = TR[s.k];
  if (pv && tr && tr.kind !== 'cut' && t < s.t0 + tr.d) {
    const k = eio(seg(t, s.t0, s.t0 + tr.d)), save = COLLECT; COLLECT = null;
    drawSec(ctx, pv.t1 - 1e-3, pv);
    ctx.save(); ctx.beginPath();
    if (tr.kind === 'wipeR') ctx.rect(W * (1 - k), 0, W, H); else if (tr.kind === 'wipeU') ctx.rect(0, H * (1 - k), W, H);
    else { const cx = lerp(tr.from[0], W / 2, k), cy = lerp(tr.from[1], H / 2, k); ctx.arc(cx, cy, lerp(90, 1250, k * k), 0, TAU); }
    ctx.clip(); drawSec(ctx, t, s); ctx.restore();
    if (tr.kind === 'wipeR') ink(ctx, [[W * (1 - k), -10], [W * (1 - k), H + 10]], 6, { seed: 962 });
    else if (tr.kind === 'wipeU') ink(ctx, [[-10, H * (1 - k)], [W + 10, H * (1 - k)]], 6, { seed: 963 });
    else { const cx = lerp(tr.from[0], W / 2, k), cy = lerp(tr.from[1], H / 2, k); ink(ctx, ellipse(cx, cy, lerp(90, 1250, k * k), lerp(90, 1250, k * k), 90), 7, { closed: true, seed: 960 }); }
    COLLECT = save;
  } else drawSec(ctx, t, s);
  // the last circle: iris-out on the logo
  if (t > 94.6) { const k = eio(seg(t, 94.6, 95.6)), r = lerp(1300, 0.1, k); ctx.save(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2 - 330, 440, r, 0, TAU, true); ctx.fill(); ctx.restore(); if (r > 2) ink(ctx, ellipse(W / 2 - 330, 440, r, r, 90), 7, { closed: true, seed: 964 }); }
  paperFinish(ctx, W, H, 1);
  if (!o.nosub) subtitle(ctx, t);
}

// ---------------------------------------------------------------- captions (style §4 caption card)
let LINES = [], DURS = {};
export function setLines(lines, durs) { LINES = lines; DURS = durs || {}; }
export function cues() { return LINES.filter(L => VO[L.id] != null).map(L => ({ id: L.id, t0: VO[L.id], t1: VO[L.id] + Math.max(1.8, (DURS[L.id] || 3) + 0.6, L.sub.length / 12 + 1), text: L.sub, phone: !!L.phone })); }
function subtitle(ctx, t) {
  const all = cues().filter(c => !c.phone && t >= c.t0 && t < c.t1); const cue = all[all.length - 1]; if (!cue) return;
  const nx = cues().find(c => c.t0 > cue.t0); const t1 = nx ? Math.min(cue.t1, nx.t0 - 0.05) : cue.t1;
  if (t >= t1) return;
  const a = Math.min(ss(seg(t, cue.t0, cue.t0 + 0.16)), 1 - ss(seg(t, t1 - 0.16, t1)));
  const f = fit(ctx, cue.text, '500 {px}px Jost', 40, 1300, 2, 30);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 130, h = 34 + f.lines.length * f.px * 1.25, x = W / 2 - w / 2, y = H - 50 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 14), { fill: C.paper, line: 3.2, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 34, y + h / 2, 14, { n: 8, inner: 0.4, fill: C.accent, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 34, y + h / 2, 14, { n: 8, inner: 0.4, fill: C.accent, off: [0, 0], rot: -t * 0.8 });
  f.lines.forEach((l, i) => text(ctx, l, W / 2, y + 17 + f.px * 0.95 + i * f.px * 1.25, { font: f.font, fill: C.ink, align: 'center' }));
  ctx.restore();
}
export function textsAt(ctx, t) { COLLECT = []; renderFilm(ctx, t, { nosub: true }); const out = COLLECT; COLLECT = null; return out; }

// ---------------------------------------------------------------- sound events
export function events() {
  const E = []; const P = (t, type, x = {}) => E.push({ t: +t.toFixed(3), type, ...x });
  for (const id in VO) P(VO[id], 'vo', { id });
  P(0.3, 'pen', { dur: 0.7 }); P(K.wave + 0.2, 'swish'); P(K.cough, 'cough'); P(9.9, 'cough', { soft: 1 });
  SEC.forEach(s => { const tr = TR[s.k]; if (!tr) return; P(s.t0, tr.kind === 'iris' ? 'iris' : tr.kind === 'cut' ? 'cut' : 'wipe'); });
  P(12.5, 'pop'); P(18.6, 'pop'); P(K.swA - 0.3, 'pop'); P(K.swA, 'click');
  for (let i = 0; i < 60; i++) P(K.swA + i * (K.swB - K.swA) / 60, 'tick', { soft: i % 5 ? 1 : 0 });
  for (let i = 0; i < TALLY; i++) P(K.swA + (i + 0.5) * (K.swB - K.swA) / TALLY, 'pencil');
  P(K.swB, 'click'); P(19.0, 'cough', { soft: 1 });
  P(VO.v06, 'pop'); P(VO.v06 + 0.5, 'knock'); P(VO.v07, 'pop'); P(VO.v07 + 0.5, 'knock'); P(K.sent, 'stamp'); P(K.register, 'paper');
  P(VO.v09, 'pen', { dur: 0.6 }); P(VO.v09 + 0.8, 'pop'); P(36.4, 'sparkle'); P(39.4, 'stamp', { soft: 1 }); P(48.4, 'stamp', { soft: 1 }); P(61.4, 'stamp', { soft: 1 });
  P(40.7, 'swish'); P(K.place, 'place'); P(42.0, 'pop'); P(43.0, 'pop'); P(K.rings, 'rings'); P(45.7, 'pop');
  P(K.num, 'count'); P(K.marker, 'pip'); P(51.4, 'pop'); P(K.refer, 'stamp'); P(K.refer + 0.05, 'chime'); P(VO.p01 - 0.3, 'pop');
  P(63.0, 'pop'); P(K.kickA, 'fuss'); P(K.refuse, 'refuse'); P(VO.p02 - 0.3, 'pop');
  P(72.7, 'pop'); P(K.m1, 'medal', { i: 0 }); P(K.m2, 'medal', { i: 1 }); P(K.m3, 'medal', { i: 2 });
  for (let tt = K.walkA; tt < K.walkB; tt += 0.45) P(tt, 'step'); P(84.4, 'pop');
  P(88.8, 'pop'); P(VO.v16 + 1.0, 'pen', { dur: 0.7 }); P(94.6, 'irisout');
  return E.sort((a, b) => a.t - b.t);
}
