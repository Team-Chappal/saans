// film.js: SAANS launch film, Dark Tech Keynote style. Every frame is a pure function of t.
import * as E from './engine.js';
import { DUR, VO, S, K, TALLY, tallyT, WAVE_HZ, peaks, BEAT } from './timeline.js';
const { W, H, PAL, clamp, lerp, seg, ss, eo, ei, eio, back, mulberry, hash, TAU, rr, font, rgba, glow, panel } = E;

E.setAccent('#2EE6C5');
const ACC = '#2EE6C5', INK = '#04110E', RED = PAL.red;
export { DUR };

// ───────────────────────── text helpers (with readcheck reporting) ─────────────────────────
let COLLECT = null, OPEN = 1;
function rep(g, id, str, x0, y0, x1, y1, pass) {
  if (!COLLECT || !id || OPEN < 0.95) return;
  const m = g.getTransform(), P = (a, b) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f];
  const p0 = P(x0, y0), p1 = P(x1, y1);
  COLLECT.push({ id, text: str, x0: Math.min(p0[0], p1[0]), y0: Math.min(p0[1], p1[1]), x1: Math.max(p0[0], p1[0]), y1: Math.max(p0[1], p1[1]), pass: !!pass });
}
function text(g, str, x, y, o = {}) {
  const { px = 40, wt = 500, fam = 'ui', color = PAL.text, align = 'left', alpha = 1, track = 0, id = null, pass = false, dy = 0 } = o;
  if (alpha <= 0.004) return 0;
  g.save(); g.globalAlpha *= clamp(alpha); g.font = font(px, wt, fam); g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (track) g.letterSpacing = `${track * px}px`;
  const yy = y + dy;
  g.fillText(str, x, yy); const w = g.measureText(str).width;
  if (alpha > 0.6) { const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; rep(g, id, str, x0, yy - px * 0.78, x0 + w, yy + px * 0.22, pass); }
  g.restore(); return w;
}
function wrap(g, str, maxW, px, wt = 500, fam = 'ui') {
  g.save(); g.font = font(px, wt, fam);
  const words = str.split(' '), lines = []; let cur = '';
  for (const w of words) { const t2 = cur ? cur + ' ' + w : w; if (g.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; }
  if (cur) lines.push(cur); g.restore(); return lines;
}
function para(g, str, x, y, maxW, o = {}) {
  const { px = 32, lh = 1.32 } = o; const lines = wrap(g, str, maxW, px, o.wt, o.fam);
  lines.forEach((L, i) => text(g, L, x, y + i * px * lh, { ...o, id: o.id ? `${o.id}.${i}` : null }));
  return lines.length * px * lh;
}
/** Typed text: the full string wraps first, then characters appear. Reports the full lines from the first frame. */
function typed(g, str, x, y, maxW, p, o = {}) {
  const { px = 32, lh = 1.34, caretOn = true } = o; if (p <= 0) return 0;
  const lines = wrap(g, str, maxW, px, o.wt, o.fam); let n = Math.floor(p * str.length), endX = x, endY = y;
  lines.forEach((L, i) => {
    const vis = L.slice(0, Math.max(0, n)); n -= L.length + 1;
    const yy = y + i * px * lh;
    if (vis.length) { const w = text(g, vis, x, yy, { ...o, id: null }); endX = x + w; endY = yy; }
    rep(g, o.id ? `${o.id}.${i}` : null, L, x, yy - px * 0.78, x + maxW * 0.9, yy + px * 0.22, o.pass);
  });
  if (caretOn && p < 1) E.caret(g, endX + 6, endY - px * 0.32, px * 1.05, { wr: 1 / 14 });
  return lines.length * px * lh;
}
const ap = (t, a, d = 0.35) => eo(seg(t, a, a + d));          // appear 0..1
const rise = (t, a, d = 0.35) => (1 - eo(seg(t, a, a + d))) * 18; // rise offset

// ───────────────────────── stage and scene composite ─────────────────────────
function stage(g) { E.bg(g); E.grid(g, { ox: W / 2, oy: H / 2 }); }
/** UI expand / collapse grammar: a scene opens from a line and closes into a line. */
function openness(t, a, b, o = {}) {
  const { inD = 0.38, outD = 0.32, noIn = false, noOut = false } = o;
  let sy = 1, sx = 1, al = 1;
  if (!noIn && t < a + inD) { const p = seg(t, a, a + inD); sy = lerp(0.006, 1, back(seg(p, 0.25, 1), 1.2)); sx = lerp(0.35, 1, eo(seg(p, 0, 0.45))); al = seg(p, 0, 0.15); }
  if (!noOut && t > b - outD) { const p = seg(t, b - outD, b); sy = lerp(1, 0.004, ei(seg(p, 0, 0.6))); sx = lerp(1, 0.02, ei(seg(p, 0.5, 1))); al = 1 - seg(p, 0.85, 1); }
  return { sx, sy, al };
}
function composite(g, src, t, a, b, o = {}) {
  const { sx, sy, al } = openness(t, a, b, o); const op = Math.min(sx, sy);
  if (al <= 0) return;
  g.save(); g.globalAlpha = al; g.translate(W / 2, H / 2); g.scale(sx, sy); g.translate(-W / 2, -H / 2); g.drawImage(src, 0, 0); g.restore();
  if (op < 0.9 && op > 0.002) { g.save(); g.globalCompositeOperation = 'lighter'; const lh = Math.max(2, H * sy); glow(g, W / 2, H / 2, W * sx * 0.5, '#9FB4FF', 0.05 * (1 - op)); g.fillStyle = `rgba(220,230,255,${0.35 * (1 - op)})`; g.fillRect(W / 2 - W * sx / 2, H / 2 - lh / 2, W * sx, Math.min(lh, 3)); g.restore(); }
}
function sceneBuf() { const [c, g] = E.buf('scene'); g.clearRect(0, 0, W, H); return [c, g]; }
function camAt(g, cx, cy, z) { g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-cx, -cy); }

// ───────────────────────── brand ─────────────────────────
function wavePath(x, y, w, a, cycles = 1.5, ph = 0) {
  const p = new Path2D(); for (let i = 0; i <= 48; i++) { const u = i / 48; const X = x + u * w, Y = y - Math.sin(u * cycles * TAU + ph) * a; i ? p.lineTo(X, Y) : p.moveTo(X, Y); } return p;
}
function mark(g, x, y, s, o = {}) {
  const { alpha = 1, ph = 0 } = o; g.save(); g.globalAlpha *= alpha;
  panel(g, x - s / 2, y - s / 2, s, s, { r: s * 0.28, fill: PAL.surf3, shadow: 0.6 });
  g.strokeStyle = ACC; g.lineWidth = Math.max(2, s * 0.075); g.lineCap = 'round'; g.lineJoin = 'round'; g.shadowColor = rgba(ACC, 0.9); g.shadowBlur = s * 0.18;
  g.stroke(wavePath(x - s * 0.3, y, s * 0.6, s * 0.15, 1.5, ph)); g.restore();
}
function wordmark(g, x, y, px, o = {}) {
  const { alpha = 1, id = 'wordmark' } = o; g.save(); g.globalAlpha *= alpha;
  g.font = font(px, 600); if (g.letterSpacing !== undefined) g.letterSpacing = `${0.04 * px}px`;
  const w = g.measureText('SAANS').width, s = px * 0.92, gap = px * 0.34, total = s + gap + w, x0 = x - total / 2;
  mark(g, x0 + s / 2, y - px * 0.35, s, { ph: o.ph || 0 });
  g.fillStyle = PAL.text; g.textBaseline = 'alphabetic'; g.fillText('SAANS', x0 + s + gap, y);
  rep(g, id, 'SAANS', x0, y - px * 0.8, x0 + total, y + px * 0.2, false);
  g.restore(); return total;
}
function conceptLabel(g, t, a = 1) {
  text(g, 'CONCEPT INTERFACE', 96, 92, { px: 16, fam: 'mono', wt: 500, color: PAL.mute, track: 0.22, alpha: a, id: 'concept', pass: true });
  g.save(); g.globalAlpha = a; g.fillStyle = rgba(ACC, 0.9); g.beginPath(); g.arc(84, 86, 4, 0, TAU); g.fill(); g.restore();
}

// ───────────────────────── scene A: the number ─────────────────────────
function sceneNum(g, t) {
  const z = lerp(1, 1.06, eio(seg(t, 0, 10)));
  g.save(); camAt(g, W / 2, H / 2, z);
  text(g, 'EVERY YEAR  ·  CHILDREN UNDER FIVE', W / 2, 330, { px: 22, fam: 'mono', color: PAL.dim, track: 0.26, align: 'center', alpha: ap(t, 0.3, 0.5), dy: rise(t, 0.3, 0.5), id: 'a.over' });
  const str = '725,000', locks = [...str].map((c, i) => K.lock0 + (str.length - 1 - i) * BEAT / 4);
  E.scramble(g, str, W / 2, 610, t, locks, { px: 290, wt: 600, fam: 'disp', align: 'center', start: 0.6, tracking: -0.045 });
  if (t >= locks[0] + 0.1) rep(g, 'a.num', str, W / 2 - 560, 400, W / 2 + 560, 640, false);
  text(g, 'die from pneumonia', W / 2, 720, { px: 60, wt: 500, color: PAL.dim, align: 'center', alpha: ap(t, 3.4, 0.45), dy: rise(t, 3.4, 0.45), id: 'a.sub' });
  g.restore();
  text(g, 'SOURCE  ·  UNICEF, UNICEF.ORG/TOPICS/PNEUMONIA', 96, 92, { px: 16, fam: 'mono', color: PAL.mute, track: 0.18, alpha: ap(t, 4.6, 0.4), id: 'a.src', pass: true });
}

// ───────────────────────── scene B: one number decides ─────────────────────────
function sceneOne(g, t) {
  const bx = 1220, by = 588; // centre of the value box
  const z = lerp(1, 1.32, eio(seg(t, 14.6, 17.0)));
  g.save(); camAt(g, lerp(W / 2, bx - 120, eio(seg(t, 14.6, 17))), lerp(H / 2, by - 30, eio(seg(t, 14.6, 17))), z);
  text(g, 'One number decides.', W / 2, 230, { px: 64, wt: 600, align: 'center', alpha: ap(t, 10.9), dy: rise(t, 10.9), id: 'b.head' });
  const x = 420, y = 330, w = 1080, h = 420;
  panel(g, x, y, w, h, { r: 28, fill: PAL.surf });
  text(g, 'COMMUNITY HEALTH VISIT', x + 56, y + 76, { px: 18, fam: 'mono', color: PAL.mute, track: 0.22, id: 'b.k' });
  text(g, 'Child  ·  7 months  ·  cough', x + 56, y + 140, { px: 44, wt: 600, id: 'b.title' });
  g.fillStyle = PAL.line; g.fillRect(x + 56, y + 180, w - 112, 1);
  text(g, 'Breaths per minute', x + 56, y + 262, { px: 34, color: PAL.dim, id: 'b.label' });
  // the value box
  const vw = 300, vh = 150, vx = bx - vw / 2, vy = by - vh / 2, foc = ap(t, 13.0, 0.4);
  g.save(); g.shadowColor = `rgba(255,255,255,${0.25 * foc})`; g.shadowBlur = 30 * foc;
  rr(g, vx, vy, vw, vh, 22); g.fillStyle = PAL.surf3; g.fill(); g.restore();
  g.lineWidth = 2; g.strokeStyle = `rgba(255,255,255,${0.12 + 0.5 * foc * (0.75 + 0.25 * Math.sin(t * 6))})`; rr(g, vx + 1, vy + 1, vw - 2, vh - 2, 22); g.stroke();
  text(g, '?', bx, by + 40, { px: 120, wt: 600, fam: 'disp', color: PAL.dim, align: 'center', id: 'b.q', pass: true });
  text(g, 'IMCI RULE  ·  AGE 2 TO 12 MONTHS  ·  50 OR MORE: REFER TODAY', x + 56, y + h - 46, { px: 19, fam: 'mono', color: PAL.text, track: 0.12, alpha: ap(t, K.rule), id: 'b.rule' });
  g.restore();
}

// ───────────────────────── scene C: counted by hand, then frozen ─────────────────────────
const jit = (t, k, amp) => { const tt = Math.min(t, K.freeze); const a = amp * clamp((tt - K.tremble) / (K.freeze - K.tremble)) ** 1.5; return [(hash(Math.floor(tt * 24) * 7.1 + k) - 0.5) * 2 * a, (hash(Math.floor(tt * 24) * 3.3 + k * 1.7) - 0.5) * 2 * a]; };
function chip(g, x, y, label, val, o = {}) {
  const { color = PAL.text, fill = PAL.surf3, alpha = 1, id } = o; if (alpha <= 0) return;
  g.save(); g.globalAlpha *= alpha; g.font = font(30, 600); const w = g.measureText(label + '  ' + val).width + 60;
  rr(g, x, y, w, 68, 34); g.fillStyle = fill; g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 1; g.stroke();
  const lw = text(g, label, x + 30, y + 45, { px: 26, color: PAL.dim, id: id + '.l' });
  text(g, val, x + 30 + lw + 14, y + 45, { px: 30, wt: 700, color, id: id + '.v' });
  g.restore(); return w;
}
function sceneCount(g, t) {
  const fz = clamp((t - K.freeze) / (K.zeroB - K.freeze)), z = lerp(1, 1.08, eio(fz));
  g.save(); camAt(g, W / 2, H / 2, z);
  // stopwatch
  const [jx, jy] = jit(t, 1, 4); const cx = 560 + jx, cy = 560 + jy, R = 250;
  text(g, 'TODAY  ·  COUNTED BY HAND', cx, 210, { px: 20, fam: 'mono', color: PAL.dim, track: 0.24, align: 'center', alpha: ap(t, 17.3), id: 'c.k' });
  const p = seg(t, K.countA, K.countB);
  g.save(); g.globalAlpha = ap(t, 17.2, 0.4);
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fillStyle = PAL.surf; g.fill(); g.strokeStyle = PAL.line; g.lineWidth = 1; g.stroke();
  for (let i = 0; i < 60; i++) { const a = -Math.PI / 2 + i / 60 * TAU, big = i % 5 === 0, r0 = R - (big ? 34 : 20), lit = i / 60 < p;
    g.strokeStyle = lit ? 'rgba(232,234,240,.85)' : 'rgba(255,255,255,.14)'; g.lineWidth = big ? 4 : 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (R - 10), cy + Math.sin(a) * (R - 10)); g.stroke(); }
  const ha = -Math.PI / 2 + p * TAU; g.strokeStyle = PAL.text; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ha) * (R - 52), cy + Math.sin(ha) * (R - 52)); g.stroke();
  g.fillStyle = PAL.text; g.beginPath(); g.arc(cx, cy, 10, 0, TAU); g.fill();
  g.restore();
  const sec = Math.floor(p * 60);
  text(g, `0:${String(sec).padStart(2, '0')}`.replace('0:60', '1:00'), cx, cy + 130, { px: 64, wt: 600, fam: 'disp', align: 'center', color: PAL.text, alpha: ap(t, 17.3), id: 'c.time', pass: true });
  // tally panel
  const [kx, ky] = jit(t, 2, 3); const px0 = 960 + kx, py0 = 250 + ky;
  g.save(); g.globalAlpha = ap(t, 17.4, 0.4); panel(g, px0, py0, 860, 580, { r: 26 }); g.restore();
  text(g, 'BREATHS COUNTED', px0 + 48, py0 + 66, { px: 18, fam: 'mono', color: PAL.mute, track: 0.22, alpha: ap(t, 17.4), id: 'c.tk' });
  const n = Array.from({ length: TALLY }, (_, i) => tallyT(i)).filter(tt => t >= tt).length;
  text(g, String(n), px0 + 860 - 48, py0 + 78, { px: 56, wt: 600, fam: 'disp', align: 'right', alpha: ap(t, 17.4), id: n === TALLY ? 'c.n' : null, pass: true });
  g.save(); g.strokeStyle = '#C9CED8'; g.lineCap = 'round'; g.lineWidth = 4;
  for (let i = 0; i < n; i++) {
    const grp = Math.floor(i / 5), k = i % 5, row = Math.floor(grp / 8), col = grp % 8, gx = px0 + 56 + col * 96, gy = py0 + 130 + row * 120, R2 = mulberry(i * 31 + 5);
    const [dx, dy] = jit(t, 10 + i, 2.5), a = eo(seg(t, tallyT(i), tallyT(i) + 0.08));
    g.globalAlpha = a; g.beginPath();
    if (k < 4) { const x = gx + k * 16 + (R2() - 0.5) * 4 + dx; g.moveTo(x, gy + dy); g.lineTo(x + (R2() - 0.5) * 6, gy + 74 + dy); }
    else { g.moveTo(gx - 8 + dx, gy + 62 + dy); g.lineTo(gx + 62 + dx, gy + 10 + dy); }
    g.stroke();
  }
  g.restore();
  // the miscount
  const cy2 = py0 + 400;
  let x = px0 + 48; x += chip(g, x, cy2, 'Counted', '47', { alpha: ap(t, K.chips), id: 'c.c1' }) + 16;
  x += chip(g, x, cy2, 'Actual', '52', { alpha: ap(t, K.chips + 0.4), id: 'c.c2', color: PAL.dim }) + 16;
  chip(g, x, cy2, 'Refer at', '50', { alpha: ap(t, K.chips + 0.8), id: 'c.c3', color: PAL.dim });
  text(g, 'ILLUSTRATIVE EXAMPLE', px0 + 48, cy2 - 22, { px: 14, fam: 'mono', color: PAL.mute, track: 0.2, alpha: ap(t, K.chips), id: 'c.ill', pass: true });
  // sent home
  const sa = ap(t, K.sent, 0.25), [sx, sy] = jit(t, 3, 5);
  if (sa > 0) { g.save(); g.translate(px0 + 48 + sx, py0 + 490 + sy); g.globalAlpha = sa; const sc = lerp(0.9, 1, back(seg(t, K.sent, K.sent + 0.3), 2));
    g.scale(sc, sc); rr(g, 0, 0, 340, 64, 32); g.fillStyle = rgba(RED, 0.16); g.fill(); g.strokeStyle = rgba(RED, 0.8); g.lineWidth = 2; g.stroke();
    g.fillStyle = RED; g.shadowColor = rgba(RED, 0.8); g.shadowBlur = 12; g.beginPath(); g.arc(34, 32, 8, 0, TAU); g.fill(); g.shadowColor = 'transparent';
    text(g, 'Decision: sent home', 58, 43, { px: 28, wt: 600, color: '#FFB3B5', id: 'c.sent' }); g.restore(); }
  // register row
  const ra = ap(t, K.register, 0.3), [rx, ryy] = jit(t, 4, 4);
  if (ra > 0) { const X = 960 + rx, Y = 860 + ryy; g.save(); g.globalAlpha = ra; panel(g, X, Y, 860, 96, { r: 20, fill: PAL.surf2 });
    text(g, 'VISIT REGISTER', X + 40, Y + 58, { px: 18, fam: 'mono', color: PAL.mute, track: 0.2, id: 'c.reg' });
    text(g, 'Breath count', X + 260, Y + 60, { px: 30, color: PAL.dim, id: 'c.reg2' });
    g.strokeStyle = 'rgba(255,255,255,.25)'; g.setLineDash([8, 8]); g.beginPath(); g.moveTo(X + 460, Y + 62); g.lineTo(X + 580, Y + 62); g.stroke(); g.setLineDash([]);
    if (t > K.register + 0.6) { const bw = 220; rr(g, X + 860 - bw - 30, Y + 26, bw, 44, 22); g.fillStyle = RED; g.shadowColor = rgba(RED, 0.6); g.shadowBlur = 14; g.fill(); g.shadowColor = 'transparent';
      text(g, 'NOT RECORDED', X + 860 - 30 - bw / 2, Y + 56, { px: 18, wt: 700, fam: 'mono', color: '#fff', align: 'center', track: 0.1, id: 'c.nr' }); }
    g.restore(); }
  g.restore();
  // freeze: everything dims and a frost line marks the stopped frame
  if (t >= K.freeze) { g.fillStyle = `rgba(4,5,8,${0.45 * eo(fz)})`; g.fillRect(0, 0, W, H); }
}

// ───────────────────────── scene E: reveal ─────────────────────────
function sceneReveal(g, t) {
  const [c, b] = E.buf('rev'); b.clearRect(0, 0, W, H); wordmark(b, W / 2, 560, 170, { id: null, ph: t * 2.2 });
  E.lightReveal(g, c, 0, 0, W, H, seg(t, K.sweep, K.sweep + 1.3), { base: 0.0, soft: 420, glint: 0.2 });
  if (t > K.sweep + 1.0) rep(g, 'e.word', 'SAANS', 560, 420, 1360, 600, false);
  text(g, 'A breath counter on the phone she already carries.', W / 2, 700, { px: 46, color: PAL.dim, align: 'center', alpha: ap(t, 35.0, 0.4), dy: rise(t, 35.0, 0.4), id: 'e.tag' });
  text(g, 'ON DEVICE  ·  OFFLINE  ·  REFUSES BAD READINGS', W / 2, 776, { px: 19, fam: 'mono', color: ACC, align: 'center', track: 0.26, alpha: ap(t, 35.6, 0.4), id: 'e.mono' });
}

// ───────────────────────── the phone ─────────────────────────
const SW = 412, SH = 872; // screen design units
function phoneBody(g, cx, cy, w, h, drawScreen, o = {}) {
  const { alpha = 1, rot = 0 } = o; const r = w * 0.15, inset = w * 0.032;
  g.save(); g.globalAlpha *= alpha; g.translate(cx, cy); g.rotate(rot); g.translate(-w / 2, -h / 2);
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 80; g.shadowOffsetY = 30; rr(g, 0, 0, w, h, r); g.fillStyle = '#0D0F15'; g.fill(); g.shadowColor = 'transparent';
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(0.5, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(255,255,255,.14)');
  g.lineWidth = 2; g.strokeStyle = gr; rr(g, 1, 1, w - 2, h - 2, r); g.stroke();
  const sx = inset, sy = inset, sw = w - inset * 2, sh = h - inset * 2;
  rr(g, sx, sy, sw, sh, r - inset); g.fillStyle = '#06070A'; g.fill();
  g.save(); rr(g, sx, sy, sw, sh, r - inset); g.clip(); g.translate(sx, sy); const k = sw / SW; g.scale(k, sh / SH);
  const sg = mulberry(1); void sg; drawScreen(g);
  g.restore();
  // camera dot
  g.fillStyle = '#000'; g.beginPath(); g.arc(w / 2, inset + sh * 0.022, w * 0.018, 0, TAU); g.fill();
  g.restore();
}
function ringArc(g, cx, cy, r, p, o = {}) {
  g.lineWidth = o.lw || 10; g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  if (p > 0) { g.save(); g.strokeStyle = ACC; g.lineCap = 'round'; g.shadowColor = rgba(ACC, 0.8); g.shadowBlur = 16; g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + p * TAU); g.stroke(); g.restore(); }
}
function screenHeader(g, status, a = 1) {
  g.save(); g.globalAlpha *= a; g.font = font(26, 600); g.fillStyle = PAL.text; if (g.letterSpacing !== undefined) g.letterSpacing = '1px'; g.fillText('SAANS', 34, 92); g.restore();
  text(g, status, SW - 34, 92, { px: 14, fam: 'mono', color: ACC, align: 'right', track: 0.18, alpha: a, id: 'ph.status', pass: true });
}
function captureScreen(g, t, a0, chaos) {
  screenHeader(g, chaos > 0.5 ? 'CAPTURING  ·  MOVING' : 'CAPTURING');
  const p = clamp((t - a0) / 5.8);
  ringArc(g, SW / 2, 290, 128, p);
  const rem = Math.max(0, Math.ceil(30 * (1 - p)));
  text(g, `0:${String(rem).padStart(2, '0')}`, SW / 2, 312, { px: 74, wt: 600, fam: 'disp', align: 'center', id: 'ph.rem', pass: true });
  text(g, 'HOLD STILL', SW / 2, 350, { px: 13, fam: 'mono', color: PAL.mute, align: 'center', track: 0.24, id: 'ph.hold', pass: true });
  // live trace
  const x0 = 30, x1 = SW - 30, yc = 560;
  g.save(); g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(x0, yc + i * 56); g.lineTo(x1, yc + i * 56); g.stroke(); } g.restore();
  text(g, 'CHEST MOTION', x0, yc - 92, { px: 13, fam: 'mono', color: PAL.mute, track: 0.22, id: 'ph.cm', pass: true });
  g.save(); g.beginPath(); g.rect(x0, yc - 110, x1 - x0, 220); g.clip();
  g.strokeStyle = ACC; g.lineWidth = 3.2; g.lineJoin = 'round'; g.shadowColor = rgba(ACC, 0.7); g.shadowBlur = 10; g.beginPath();
  for (let i = 0; i <= 160; i++) { const u = i / 160, X = lerp(x0, x1, u), tt = t - (1 - u) * 3.2;
    let y = Math.sin(TAU * WAVE_HZ * tt) * 44 * clamp((tt - a0 + 0.2) / 0.6);
    if (chaos > 0) y = lerp(y, (hash(Math.floor(tt * 30) * 1.3) - 0.5) * 190 + Math.sin(tt * 37) * 30, chaos * clamp((tt - K.shakeA + 0.1) / 0.3));
    const Y = yc - y; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
  g.stroke(); g.restore();
  const head = t; g.save(); g.fillStyle = ACC; g.shadowColor = rgba(ACC, 1); g.shadowBlur = 16; g.beginPath(); g.arc(x1, yc - Math.sin(TAU * WAVE_HZ * head) * 44 * (1 - chaos), 6, 0, TAU); g.fill(); g.restore();
  // signal quality
  const q = chaos > 0.5 ? 1 : 5;
  text(g, 'SIGNAL', x0, 742, { px: 13, fam: 'mono', color: PAL.mute, track: 0.22, id: 'ph.sig', pass: true });
  for (let i = 0; i < 5; i++) { g.fillStyle = i < q ? ACC : 'rgba(255,255,255,.12)'; rr(g, x0 + 90 + i * 26, 730, 18, 18, 5); g.fill(); }
  text(g, q > 3 ? 'Good' : 'Poor', x1, 746, { px: 22, wt: 600, color: q > 3 ? ACC : PAL.dim, align: 'right', id: 'ph.q', pass: true });
}
function speaker(g, x, y, s, on, t) {
  g.save(); g.fillStyle = on ? ACC : PAL.dim; g.strokeStyle = on ? ACC : PAL.dim; g.lineWidth = s * 0.1; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.2); g.lineTo(x - s * 0.25, y - s * 0.2); g.lineTo(x + s * 0.05, y - s * 0.48); g.lineTo(x + s * 0.05, y + s * 0.48); g.lineTo(x - s * 0.25, y + s * 0.2); g.lineTo(x - s * 0.5, y + s * 0.2); g.closePath(); g.fill();
  for (let i = 1; i <= 3; i++) { const a = on ? 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 9 - i * 1.3)) : 0.25; g.globalAlpha = a; g.beginPath(); g.arc(x + s * 0.05, y, s * 0.28 * i, -0.8, 0.8); g.stroke(); }
  g.restore();
}
function resultScreen(g, t, o = {}) {
  const { t0 = K.num, locked = 0, speaking = 0 } = o;
  screenHeader(g, 'RESULT');
  text(g, 'RESPIRATORY RATE', SW / 2, 160, { px: 14, fam: 'mono', color: PAL.mute, align: 'center', track: 0.24, id: 'ph.rr' });
  const locks = [t0 + BEAT / 2, t0 + BEAT / 4];
  E.scramble(g, '54', SW / 2, 345, t, locks, { px: 200, wt: 600, fam: 'disp', align: 'center', color: ACC, start: t0 - 0.05, tracking: -0.04 });
  if (t > locks[0]) rep(g, 'ph.54', '54', SW / 2 - 120, 190, SW / 2 + 120, 350, false);
  text(g, 'breaths per minute', SW / 2, 396, { px: 26, color: PAL.dim, align: 'center', id: 'ph.bpm' });
  text(g, 'RANGE 51 TO 57', SW / 2, 432, { px: 14, fam: 'mono', color: PAL.mute, align: 'center', track: 0.2, id: 'ph.range' });
  // threshold scale
  const ma = ap(t, K.marker, 0.4), x0 = 44, x1 = SW - 44, y = 540, X = v => lerp(x0, x1, (v - 30) / 40);
  g.save(); g.globalAlpha = ma; g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
  g.strokeStyle = rgba(ACC, 0.35); g.beginPath(); g.moveTo(X(50), y); g.lineTo(x1, y); g.stroke();
  g.strokeStyle = PAL.text; g.lineWidth = 3; g.beginPath(); g.moveTo(X(50), y - 26); g.lineTo(X(50), y + 26); g.stroke(); g.restore();
  text(g, '50', X(50), y - 38, { px: 20, wt: 600, align: 'center', alpha: ma, id: 'ph.50' });
  text(g, '30', x0, y + 44, { px: 13, fam: 'mono', color: PAL.mute, align: 'center', alpha: ma, id: 'ph.30', pass: true });
  text(g, '70', x1, y + 44, { px: 13, fam: 'mono', color: PAL.mute, align: 'center', alpha: ma, id: 'ph.70', pass: true });
  const mk = back(seg(t, K.marker + 0.2, K.marker + 0.6), 2);
  if (mk > 0) { g.save(); g.fillStyle = ACC; g.shadowColor = rgba(ACC, 1); g.shadowBlur = 18; g.beginPath(); g.arc(X(54), y, 11 * mk, 0, TAU); g.fill(); g.restore(); }
  text(g, 'WHO THRESHOLD  ·  AGE 2 TO 12 MONTHS', SW / 2, y + 78, { px: 13, fam: 'mono', color: PAL.dim, align: 'center', track: 0.16, alpha: ma, id: 'ph.who' });
  // decision
  const pa = seg(t, K.press - 0.05, K.press + 0.3);
  if (pa > 0) { g.save(); const sc = lerp(0.6, 1, back(pa, 1.6)); g.translate(SW / 2, 690); g.scale(sc, sc); g.globalAlpha = clamp(pa * 4);
    g.shadowColor = rgba(ACC, 0.7); g.shadowBlur = 36; rr(g, -172, -48, 344, 96, 48); g.fillStyle = ACC; g.fill(); g.shadowColor = 'transparent';
    text(g, 'REFER TODAY', 0, 12, { px: 34, wt: 700, color: INK, align: 'center', track: 0.06, id: 'ph.refer' });
    if (locked > 0) { g.globalAlpha = locked; g.fillStyle = '#0D0F15'; g.beginPath(); g.arc(160, -40, 24, 0, TAU); g.fill(); g.strokeStyle = ACC; g.lineWidth = 2; g.stroke();
      g.strokeStyle = ACC; g.lineWidth = 3; g.beginPath(); g.arc(160, -46, 7, Math.PI, 0); g.stroke(); g.fillStyle = ACC; rr(g, 150, -44, 20, 15, 3); g.fill(); }
    g.restore(); }
  text(g, 'Check for chest indrawing', SW / 2, 786, { px: 22, color: PAL.dim, align: 'center', alpha: ap(t, K.press + 0.5), id: 'ph.chest' });
  speaker(g, SW / 2, 836, 26, speaking > 0, t);
}
function refusalScreen(g, t) {
  screenHeader(g, 'NO RESULT');
  const a = ap(t, K.refuse, 0.4), cx = SW / 2, cy = 250;
  g.save(); g.globalAlpha = a; g.strokeStyle = ACC; g.lineWidth = 5; g.lineCap = 'round'; g.shadowColor = rgba(ACC, 0.7); g.shadowBlur = 18;
  const sp = eo(seg(t, K.refuse, K.refuse + 0.7)); g.beginPath(); g.arc(cx, cy, 70, -Math.PI / 2 + 0.6, -Math.PI / 2 + 0.6 + sp * (TAU - 1.2)); g.stroke();
  const ea = -Math.PI / 2 + 0.6 + sp * (TAU - 1.2), ex = cx + Math.cos(ea) * 70, ey = cy + Math.sin(ea) * 70;
  if (sp > 0.95) { g.beginPath(); g.moveTo(ex - 18, ey - 4); g.lineTo(ex, ey); g.lineTo(ex - 2, ey + 18); g.stroke(); }
  g.restore();
  text(g, 'Not reliable', cx, 420, { px: 46, wt: 600, align: 'center', alpha: a, id: 'rf.t' });
  text(g, 'REASON  ·  THE PHONE MOVED', cx, 466, { px: 14, fam: 'mono', color: PAL.dim, align: 'center', track: 0.2, alpha: a, id: 'rf.r' });
  text(g, 'Count the breaths by hand', cx, 560, { px: 26, color: PAL.dim, align: 'center', alpha: ap(t, K.refuse + 0.3), id: 'rf.b1' });
  text(g, 'for one minute.', cx, 596, { px: 26, color: PAL.dim, align: 'center', alpha: ap(t, K.refuse + 0.3), id: 'rf.b2' });
  const ba = ap(t, K.refuse + 0.6); g.save(); g.globalAlpha = ba; rr(g, 64, 670, SW - 128, 80, 40); g.strokeStyle = ACC; g.lineWidth = 2; g.stroke(); g.restore();
  text(g, 'Try again', cx, 721, { px: 28, wt: 600, color: ACC, align: 'center', alpha: ba, id: 'rf.btn' });
  speaker(g, SW / 2, 836, 26, t > VO.p02 && t < VO.p02 + 4.2, t);
}
/** Screen state machine with a squash between states. */
function screenAt(g, t) {
  const sw = (a, b) => { const p = seg(t, a, b); return p; };
  let draw, k = 1;
  if (t < K.ringB) { draw = () => captureScreen(g, t, K.ringA, 0); k = 1 - sw(K.ringB - 0.18, K.ringB); }
  else if (t < K.recap) { draw = () => resultScreen(g, t, { speaking: (t > VO.p01 && t < VO.p01 + 5.3) ? 1 : 0 }); k = Math.min(eo(sw(K.ringB, K.ringB + 0.25)), 1 - sw(K.recap - 0.18, K.recap)); }
  else if (t < K.refuse) { draw = () => captureScreen(g, t, K.recap, clamp((t - K.shakeA) / 0.25)); k = Math.min(eo(sw(K.recap, K.recap + 0.25)), 1 - sw(K.refuse - 0.16, K.refuse)); }
  else if (t < K.guard + 0.2) { draw = () => refusalScreen(g, t); k = Math.min(eo(sw(K.refuse, K.refuse + 0.25)), 1 - sw(K.guard, K.guard + 0.2)); }
  else { draw = () => resultScreen(g, t, { t0: K.guard + 0.2, locked: ap(t, 79.0, 0.4) }); k = eo(sw(K.guard + 0.2, K.guard + 0.45)); }
  const op = OPEN; OPEN = Math.min(OPEN, k);
  g.save(); g.translate(SW / 2, SH / 2); g.scale(lerp(0.4, 1, eo(k)), Math.max(0.004, k)); g.translate(-SW / 2, -SH / 2); g.globalAlpha *= clamp(k * 3); draw(); g.restore();
  OPEN = op;
}
// child torso outline (line art) for the placement shot
function torso(g, cx, cy, s, breath, a) {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(cx, cy); g.scale(s, s * (1 + 0.012 * breath));
  g.strokeStyle = 'rgba(232,234,240,.38)'; g.lineWidth = 3 / s; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.arc(0, -330, 78, 0, TAU); g.stroke();
  g.beginPath(); g.moveTo(-40, -258); g.lineTo(-40, -228); g.moveTo(40, -258); g.lineTo(40, -228); g.stroke();
  g.beginPath(); g.moveTo(-40, -228); g.bezierCurveTo(-150, -222, -210, -200, -220, -130); g.lineTo(-232, 120); g.moveTo(40, -228); g.bezierCurveTo(150, -222, 210, -200, 220, -130); g.lineTo(232, 120); g.stroke();
  g.beginPath(); g.moveTo(-200, -60); g.bezierCurveTo(-200, 160, -170, 280, -150, 340); g.moveTo(200, -60); g.bezierCurveTo(200, 160, 170, 280, 150, 340); g.stroke();
  g.setLineDash([6, 10]); g.strokeStyle = 'rgba(232,234,240,.16)'; g.beginPath(); g.moveTo(0, -210); g.lineTo(0, 60); g.stroke(); g.setLineDash([]);
  g.restore();
}
function callout(g, t, a, b, step, title, sub, o = {}) {
  const { x = 1120, y = 330, maxW = 660 } = o; const al = Math.min(ap(t, a, 0.4), 1 - seg(t, b - 0.25, b)); if (al <= 0) return;
  OPEN = al > 0.95 ? 1 : 0;
  text(g, step, x, y, { px: 18, fam: 'mono', color: ACC, track: 0.26, alpha: al, dy: rise(t, a), id: `co.${step}` });
  const hh = para(g, title, x, y + 74, maxW, { px: 52, wt: 600, alpha: al, dy: rise(t, a + 0.08), id: `co.${step}.t`, lh: 1.15 });
  if (sub) para(g, sub, x, y + 74 + hh + 20, maxW, { px: 30, color: PAL.dim, alpha: ap(t, a + 0.25, 0.4) * (1 - seg(t, b - 0.25, b)), dy: rise(t, a + 0.25), id: `co.${step}.s` });
  OPEN = 1;
}
function bubble(g, t, a, b, label, str, o = {}) {
  const { x = 1120, y = 600, w = 680 } = o; const al = Math.min(ap(t, a - 0.3, 0.35), 1 - seg(t, b - 0.25, b)); if (al <= 0) return;
  const lines = wrap(g, str, w - 80, 32); const h = 96 + lines.length * 44 + 24;
  g.save(); g.globalAlpha = al; panel(g, x, y, w, h, { r: 26, fill: PAL.surf2 }); speaker(g, x + 52, y + 50, 26, true, t); g.restore();
  text(g, label, x + 86, y + 57, { px: 15, fam: 'mono', color: ACC, track: 0.2, alpha: al, id: null });
  const save = COLLECT; COLLECT = null; // the bubble is the phone voice's subtitle: timed by the .srt, not readcheck
  g.save(); g.globalAlpha = al; typed(g, str, x + 40, y + 124, w - 80, seg(t, a, a + (b - a - 1.0)), { px: 32, caretOn: true }); g.restore();
  COLLECT = save;
}
function cloudIcon(g, x, y, s) { g.beginPath(); g.arc(x - s * 0.3, y + s * 0.05, s * 0.28, Math.PI * 0.5, Math.PI * 1.5); g.arc(x, y - s * 0.15, s * 0.36, Math.PI, 0); g.arc(x + s * 0.32, y + s * 0.05, s * 0.28, Math.PI * 1.5, Math.PI * 0.5); g.closePath(); g.stroke(); }
function serverIcon(g, x, y, s) { for (let i = 0; i < 3; i++) { rr(g, x - s * 0.45, y - s * 0.45 + i * s * 0.32, s * 0.9, s * 0.24, 6); g.stroke(); g.beginPath(); g.arc(x + s * 0.3, y - s * 0.33 + i * s * 0.32, 3, 0, TAU); g.fill(); } }
function uploadIcon(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s * 0.3); g.lineTo(x, y - s * 0.35); g.moveTo(x - s * 0.25, y - s * 0.1); g.lineTo(x, y - s * 0.35); g.lineTo(x + s * 0.25, y - s * 0.1); g.moveTo(x - s * 0.4, y + s * 0.45); g.lineTo(x + s * 0.4, y + s * 0.45); g.stroke(); }

function scenePhone(g, t) {
  conceptLabel(g, t, ap(t, 40.3, 0.4) * (1 - seg(t, 97.6, 98.0)));
  const breath = Math.sin(TAU * 1.1 * t);
  // placement: phone small on the chest, then the camera pushes into the phone
  const pm = eio(seg(t, K.push, K.push + 1.2));
  const tor = { x: 700, y: 560 }, small = { x: 700, y: 470 + breath * 4, w: 96, h: 196 };
  let pose = { x: 700, y: 500, w: 392, h: 820 }, rot = 0;
  if (t > K.shakeA && t < K.shakeB) { const k = Math.sin(seg(t, K.shakeA, K.shakeB) * Math.PI); rot = (hash(Math.floor(t * 24) * 1.7) - 0.5) * 0.09 * k; pose = { ...pose, x: pose.x + (hash(Math.floor(t * 24) * 2.9) - 0.5) * 34 * k, y: pose.y + (hash(Math.floor(t * 24) * 5.1) - 0.5) * 20 * k }; }
  const gm = eio(seg(t, K.guard, K.guard + 0.9)); if (gm > 0) pose = { x: lerp(pose.x, 470, gm), y: pose.y, w: lerp(392, 352, gm), h: lerp(820, 736, gm) };
  const om = eio(seg(t, K.off, K.off + 0.8)); if (om > 0) pose = { x: lerp(pose.x, W / 2, om), y: lerp(pose.y, 590, om), w: lerp(pose.w, 236, om), h: lerp(pose.h, 494, om) };
  if (t < K.push + 1.2) {
    const zt = lerp(1, 4.2, ei(pm)); g.save(); g.translate(small.x, small.y); g.scale(zt, zt); g.translate(-small.x, -small.y);
    torso(g, tor.x, tor.y, 0.95, breath, ap(t, 40.2, 0.5) * (1 - seg(pm, 0.2, 0.7)));
    for (let i = 0; i < 3; i++) { const ph = ((t * 0.9 + i / 3) % 1); g.strokeStyle = rgba(ACC, 0.35 * (1 - ph) * ap(t, K.place, 0.4) * (1 - pm)); g.lineWidth = 2 / zt; rr(g, small.x - 48 - ph * 70, small.y - 98 - ph * 70, 96 + ph * 140, 196 + ph * 140, 22 + ph * 30); g.stroke(); }
    g.restore();
    const ph2 = { x: lerp(small.x, pose.x, pm), y: lerp(small.y, pose.y, pm), w: lerp(small.w, pose.w, pm), h: lerp(small.h, pose.h, pm) };
    const placeY = lerp(-260, 0, eo(seg(t, 40.4, K.place)));
    phoneBody(g, ph2.x, ph2.y + placeY * (1 - pm), ph2.w, ph2.h, (sg) => { if (t > K.push + 0.6) { const op = OPEN; OPEN = 0; captureScreen(sg, t, K.ringA, 0); OPEN = op; } else { ringArc(sg, SW / 2, 290, 128, 0.15 + 0.1 * Math.sin(t * 3)); sg.save(); sg.globalAlpha = 0.6; screenHeader(sg, ''); sg.restore(); } }, { alpha: ap(t, 40.3, 0.3) });
  } else {
    phoneBody(g, pose.x, pose.y, pose.w, pose.h, (sg) => screenAt(sg, t), { rot });
  }
  // callouts, right side
  callout(g, t, 41.0, 45.0, 'STEP 1', 'Rest the phone on the chest', '30 seconds. No tap needed.');
  callout(g, t, 46.8, 52.0, 'STEP 2', 'The motion sensor follows every breath', 'Breathing moves the chest. The phone moves with it.');
  callout(g, t, 52.6, 66.8, 'STEP 3', 'A clear answer from the WHO rule', 'Rate 54, threshold 50: refer today.', { y: 240 });
  bubble(g, t, VO.p01, VO.p01 + 6.2, 'SPOKEN BY THE PHONE', 'The rate is 54 breaths a minute. Refer today, and check for chest indrawing.', { y: 560 });
  callout(g, t, 69.6, 77.2, 'THE CORE DESIGN', 'It refuses to guess', 'A wrong number is worse than no number.', { y: 240 });
  bubble(g, t, VO.p02, VO.p02 + 5.0, 'SPOKEN BY THE PHONE', 'This reading is not reliable. Count the breaths by hand for one minute.', { y: 560 });
  // guard panel
  const ga = Math.min(ap(t, K.guard + 0.4, 0.4), 1 - seg(t, K.off - 0.3, K.off));
  if (ga > 0) {
    const x = 760, y = 220, w = 1060;
    OPEN = ga > 0.95 ? 1 : 0;
    text(g, 'THE GUARD', x, y - 40, { px: 18, fam: 'mono', color: ACC, track: 0.26, alpha: ga, id: 'gd.k' });
    text(g, 'It can explain the decision. It can never change it.', x, y + 30, { px: 40, wt: 600, alpha: ga, id: 'gd.h' });
    g.save(); g.globalAlpha = ga; panel(g, x, y + 80, w, 600, { r: 28 }); g.restore();
    const r1 = y + 150;
    text(g, 'ON-DEVICE ASSISTANT  ·  DRAFT', x + 48, r1, { px: 15, fam: 'mono', color: PAL.mute, track: 0.2, alpha: ga, id: 'gd.d' });
    const st = eo(seg(t, K.strike, K.strike + 0.35)), dim = 1 - 0.55 * st;
    g.save(); g.globalAlpha = ga * dim; typed(g, 'The child has pneumonia.', x + 48, r1 + 62, w - 96, seg(t, K.draft, K.draft + 1.2), { px: 40, wt: 500, id: 'gd.draft' }); g.restore();
    // verifier scan band
    const sp = seg(t, K.scan, K.strike);
    if (sp > 0 && sp < 1) { g.save(); const bx = lerp(x, x + w, sp); const gr = g.createLinearGradient(bx - 120, 0, bx + 40, 0); gr.addColorStop(0, rgba(ACC, 0)); gr.addColorStop(1, rgba(ACC, 0.35)); g.fillStyle = gr; g.fillRect(bx - 120, r1 + 10, 160, 80); g.fillStyle = ACC; g.fillRect(bx, r1 + 10, 2, 80); g.restore(); }
    if (st > 0) { g.save(); g.strokeStyle = PAL.text; g.lineWidth = 3; g.globalAlpha = ga; g.beginPath(); g.moveTo(x + 44, r1 + 50); g.lineTo(x + 44 + 470 * st, r1 + 50); g.stroke(); g.restore(); }
    const ba = ap(t, K.strike + 0.15, 0.3);
    if (ba > 0) { g.save(); g.globalAlpha = ga * ba; const bw = 400; rr(g, x + w - bw - 48, r1 + 22, bw, 52, 26); g.fillStyle = PAL.surf3; g.fill(); g.strokeStyle = ACC; g.lineWidth = 2; g.stroke(); g.restore();
      text(g, 'BLOCKED  ·  NAMES A DISEASE', x + w - 48 - 200, r1 + 56, { px: 16, wt: 600, fam: 'mono', color: ACC, align: 'center', track: 0.14, alpha: ga * ba, id: 'gd.blk' }); }
    g.save(); g.globalAlpha = ga; g.fillStyle = PAL.line; g.fillRect(x + 48, r1 + 120, w - 96, 1); g.restore();
    const r2 = r1 + 190;
    text(g, 'SPOKEN INSTEAD  ·  APPROVED TEMPLATE', x + 48, r2, { px: 15, fam: 'mono', color: ACC, track: 0.2, alpha: ga * ap(t, K.swapA - 0.3), id: 'gd.s' });
    g.save(); g.globalAlpha = ga; typed(g, 'The rate is 54 breaths a minute, at or above the protocol threshold of 50. Refer today. Check for chest indrawing and other danger signs.', x + 48, r2 + 62, w - 96, seg(t, K.swapA, K.swapB), { px: 36, id: 'gd.tpl' }); g.restore();
    text(g, 'Decision locked: computed by the WHO rule, not by the model.', x + 48, y + 640, { px: 24, color: PAL.dim, alpha: ga * ap(t, 84.4, 0.4), id: 'gd.lock' });
    OPEN = 1;
  }
  // offline
  const oa = Math.min(ap(t, K.off + 0.3, 0.4), 1 - seg(t, 97.7, 98.1));
  if (oa > 0) {
    OPEN = oa > 0.95 ? 1 : 0;
    const items = [[520, 'Cloud', cloudIcon], [960, 'Server', serverIcon], [1400, 'Upload', uploadIcon]];
    items.forEach(([ix, lab, fn], i) => {
      const ia = oa * ap(t, K.off + 0.3 + i * 0.12, 0.35), iy = 220, cx2 = K.cross[i], cr = eo(seg(t, cx2, cx2 + 0.28));
      g.save(); g.globalAlpha = ia * (1 - 0.5 * cr); g.strokeStyle = PAL.dim; g.fillStyle = PAL.dim; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
      // connector from the phone
      g.setLineDash([6, 10]); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2, 340); g.lineTo(ix, iy + 70); g.stroke(); g.setLineDash([]);
      g.strokeStyle = PAL.dim; g.lineWidth = 4; fn(g, ix, iy, 96); g.restore();
      text(g, lab, ix, iy + 112, { px: 24, color: PAL.dim, align: 'center', alpha: ia, id: `of.${i}` });
      if (cr > 0) { g.save(); g.globalAlpha = ia; g.strokeStyle = ACC; g.lineWidth = 6; g.lineCap = 'round'; g.shadowColor = rgba(ACC, 0.8); g.shadowBlur = 14;
        g.beginPath(); g.moveTo(ix - 70, iy - 70); g.lineTo(lerp(ix - 70, ix + 70, cr), lerp(iy - 70, iy + 70, cr)); g.stroke(); g.restore(); }
    });
    const ra = ap(t, K.ring, 0.5);
    if (ra > 0) { g.save(); g.globalAlpha = oa * ra; g.strokeStyle = ACC; g.lineWidth = 3; g.shadowColor = rgba(ACC, 0.8); g.shadowBlur = 24; rr(g, W / 2 - 160, 590 - 290, 320, 580, 60); g.stroke(); g.restore();
      text(g, 'ON DEVICE', W / 2, 590 + 330, { px: 18, fam: 'mono', color: ACC, align: 'center', track: 0.3, alpha: oa * ra, id: 'of.od' }); }
    text(g, 'No network permission. Nothing leaves the phone.', W / 2, 990, { px: 40, wt: 600, align: 'center', alpha: oa * ap(t, K.offHead, 0.4), id: 'of.h' });
    OPEN = 1;
  }
}

// ───────────────────────── end card ─────────────────────────
function sceneEnd(g, t) {
  const [c, b] = E.buf('endw'); b.clearRect(0, 0, W, H); wordmark(b, W / 2, 520, 150, { id: null, ph: t * 2.2 });
  E.lightReveal(g, c, 0, 0, W, H, seg(t, K.word, K.word + 1.2), { base: 0, soft: 420, glint: 0.2 });
  if (t > K.word + 1.0) rep(g, 'g.word', 'SAANS', 600, 400, 1320, 560, false);
  text(g, 'It decides who is seen first.', W / 2, 650, { px: 52, wt: 500, color: PAL.text, align: 'center', alpha: ap(t, K.tag, 0.45), dy: rise(t, K.tag, 0.45), id: 'g.tag' });
  text(g, 'iQOO BUILDERS CUP  ·  HEALTHTECH TRACK', W / 2, 860, { px: 18, fam: 'mono', color: PAL.dim, align: 'center', track: 0.26, alpha: ap(t, K.foot), id: 'g.f1' });
  text(g, 'Concept interface. Reference code in the repository.', W / 2, 906, { px: 20, color: PAL.mute, align: 'center', alpha: ap(t, K.foot + 0.3), id: 'g.f2' });
}

// ───────────────────────── subtitles (toast) ─────────────────────────
let LINES = [], VDUR = {};
export function setLines(lines, dur) { LINES = lines || []; VDUR = dur || {}; }
export function subs() {
  return LINES.filter(L => VO[L.id] != null).map(L => { const t0 = VO[L.id], d = VDUR[L.id] || 3; return { id: L.id, t0, t1: t0 + Math.max(1.8, d + 0.6), text: L.sub || L.text, phone: !!L.phone }; });
}
function toast(g, t) {
  for (const s of subs()) {
    if (s.phone || t < s.t0 - 0.05 || t > s.t1) continue;
    const a = Math.min(seg(t, s.t0 - 0.05, s.t0 + 0.11), 1 - seg(t, s.t1 - 0.15, s.t1));
    const lines = wrap(g, s.text, 1380, 36), px = 36, lh = 48, h = 34 + lines.length * lh, maxw = Math.max(...lines.map(L => { g.font = font(px, 500); return g.measureText(L).width; }));
    const w = maxw + 110, x = W / 2 - w / 2, y = H - 40 - h + (1 - eo(a)) * 12;
    g.save(); g.globalAlpha = eo(a); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 40; g.shadowOffsetY = 10;
    g.fillStyle = 'rgba(12,14,19,.80)'; rr(g, x, y, w, h, Math.min(h / 2, 36)); g.fill(); g.shadowColor = 'transparent';
    g.strokeStyle = 'rgba(255,255,255,.09)'; g.lineWidth = 1; rr(g, x + 0.5, y + 0.5, w - 1, h - 1, Math.min(h / 2, 36)); g.stroke();
    g.fillStyle = ACC; g.shadowColor = rgba(ACC, 0.8); g.shadowBlur = 10; g.beginPath(); g.arc(x + 40, y + 17 + lh / 2, 5, 0, TAU); g.fill(); g.shadowColor = 'transparent';
    g.fillStyle = PAL.text; g.font = font(px, 500); g.textBaseline = 'middle'; lines.forEach((L, i) => g.fillText(L, x + 66, y + 17 + lh / 2 + i * lh + 1));
    g.restore();
  }
}

// ───────────────────────── film ─────────────────────────
export function renderFilm(g, t, o = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; OPEN = 1;
  stage(g);
  const run = (a, b, fn, co = {}) => { if (t < a || t > b) return; const q = openness(t, a, b, co); OPEN = q.al > 0.99 ? Math.min(q.sx, q.sy) : 0; const [c, sg] = sceneBuf(); fn(sg, t); composite(g, c, t, a, b, co); OPEN = 1; };
  run(...S.num, sceneNum, { noIn: true });
  run(...S.one, sceneOne);
  run(...S.count, sceneCount, { outD: 0.3 });
  run(...S.reveal, sceneReveal, { noIn: true });
  run(...S.phone, scenePhone, { noIn: true, outD: 0.4 });
  run(...S.end, sceneEnd, { noIn: true, outD: 0.8 });
  OPEN = 1;
  E.vignette(g, 0.5);
  if (!o.nosub) toast(g, t);
}
export function textsAt(g, t) { COLLECT = []; renderFilm(g, t, { nosub: true }); const out = COLLECT; COLLECT = null; return out; }

// ───────────────────────── events for the mix ─────────────────────────
export function buildEvents() {
  const ev = []; const P = (t, type, x = {}) => ev.push({ t: +t.toFixed(3), type, ...x });
  for (const id in VO) P(VO[id], 'vo', { id });
  P(0.6, 'grains'); [...'725,000'].forEach((ch, i) => { if (/\d/.test(ch)) P(K.lock0 + (6 - i) * BEAT / 4, 'lock', { i }); });
  P(3.4, 'rise'); P(9.68, 'collapse'); P(10.0, 'expand'); P(K.rule, 'tick'); P(13.0, 'focus'); P(14.6, 'push'); P(16.7, 'collapse');
  P(17.0, 'expand'); for (let i = 0; i < 12; i++) P(K.countA + i * (K.countB - K.countA) / 12, 'clock');
  for (let i = 0; i < TALLY; i++) P(tallyT(i), 'tally', { i });
  P(K.chips, 'chip'); P(K.chips + 0.4, 'chip'); P(K.chips + 0.8, 'chip'); P(K.sent, 'bad');
  P(K.register, 'whoosh'); P(K.register + 0.6, 'bad'); P(K.tremble, 'tremble'); P(K.freeze, 'freeze');
  P(K.sweep, 'sweep'); P(35.0, 'soft'); P(35.6, 'soft'); P(39.6, 'collapse');
  P(40.4, 'whoosh'); P(K.place, 'place'); for (let tt = 41.2; tt < 45; tt += 1 / 1.1) P(tt, 'breathe');
  P(K.push, 'push'); P(K.ringA, 'ring'); peaks(K.ringA + 0.3, K.ringB).forEach(tt => P(tt, 'peak'));
  P(K.ringB, 'done'); P(K.num + BEAT / 4, 'lockd', { i: 0 }); P(K.num + BEAT / 2, 'lockd', { i: 1 }); P(K.marker + 0.2, 'marker'); P(K.press, 'press');
  [41.0, 46.8, 52.6, 69.6].forEach(tt => P(tt, 'callout'));
  P(K.recap, 'ring'); P(K.shakeA, 'shake'); P(K.refuse, 'refuse');
  P(K.guard, 'whoosh'); P(K.guard + 0.2, 'done'); P(79.0, 'lockb');
  for (let i = 0; i < 24; i++) P(K.draft + i * 1.2 / 24, 'key');
  P(K.scan, 'scan'); P(K.strike, 'strike'); P(K.strike + 0.15, 'block');
  for (let i = 0; i < 46; i++) P(K.swapA + i * (K.swapB - K.swapA) / 46, 'key', { soft: 1 });
  P(K.off, 'whoosh'); K.cross.forEach((tt, i) => P(tt, 'cross', { i })); P(K.ring, 'ringon');
  P(97.7, 'collapse'); P(K.word, 'sweep'); P(K.tag, 'soft'); P(K.foot, 'soft'); P(K.out, 'crtoff');
  return ev.sort((a, b) => a.t - b.t);
}
