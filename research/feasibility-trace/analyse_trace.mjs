#!/usr/bin/env node
// SAANS feasibility trace analyser.
//
// Reads a raw accelerometer CSV (for example a phyphox "Acceleration with g"
// export), estimates respiratory rate over a fixed window, computes the
// quality gate statistics from the signal processing specification, and
// writes a JSON summary plus an SVG plot of the breathing signal.
//
// This is a feasibility harness. It is not the deployed Android pipeline,
// and its output is a single-subject trace, not a validation result.
//
// Usage:
//   node analyse_trace.mjs <trace.csv> [--manual N] [--window 30] [--out DIR]
//   node analyse_trace.mjs --synthetic 18 [--out DIR]     (self test)
//
// No dependencies. Node 18 or later.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const FS = 100; // resample rate, Hz, matching FR-01

// ---------- argument parsing ----------
function parseArgs(argv) {
  const args = { window: 30, out: ".", manual: null, synthetic: null, file: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--manual") args.manual = Number(argv[++i]);
    else if (a === "--window") args.window = Number(argv[++i]);
    else if (a === "--out") args.out = argv[++i];
    else if (a === "--synthetic") args.synthetic = Number(argv[++i]);
    else if (!a.startsWith("--")) args.file = a;
  }
  return args;
}

// ---------- input ----------
function readCsv(file) {
  const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const header = lines[0];
  // phyphox offers comma, tab, or semicolon with decimal comma
  const delim = header.includes("\t") ? "\t" : header.includes(";") ? ";" : ",";
  const decimalComma = delim === ";";
  const t = [], x = [], y = [], z = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(delim).map((c) => {
      let s = c.trim().replace(/^"|"$/g, "");
      if (decimalComma) s = s.replace(",", ".");
      return Number(s);
    });
    if (cells.length < 4 || cells.slice(0, 4).some((v) => !Number.isFinite(v))) continue;
    t.push(cells[0]); x.push(cells[1]); y.push(cells[2]); z.push(cells[3]);
  }
  if (t.length < 10) throw new Error("Fewer than 10 numeric rows found. Expected columns: time, x, y, z.");
  return { t, x, y, z, header };
}

export function synthetic(bpm, seconds = 30) {
  // Phone lying on a supine chest: gravity mostly on z, breathing tilts the
  // phone so the gravity projection on x and z oscillates. Heartbeat and
  // sensor noise are added so the filters have something to reject.
  const n = Math.round(seconds * FS);
  const t = [], x = [], y = [], z = [];
  let seed = 42;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 - 0.5; };
  const f = bpm / 60;
  for (let i = 0; i < n; i++) {
    const s = i / FS;
    const breath = 0.02 * Math.sin(2 * Math.PI * f * s + 0.3 * Math.sin(2 * Math.PI * 0.05 * s));
    const heart = 0.004 * Math.sin(2 * Math.PI * 1.2 * s);
    t.push(s);
    x.push(0.3 + breath + heart + 0.003 * rand());
    y.push(0.1 + 0.2 * breath + 0.003 * rand());
    z.push(9.80 - 0.5 * breath + heart + 0.003 * rand());
  }
  return { t, x, y, z, header: `synthetic ${bpm} breaths per minute` };
}

// ---------- signal processing ----------
function resample(src, seconds) {
  const t0 = src.t[0];
  const n = Math.floor(Math.min(seconds, src.t[src.t.length - 1] - t0) * FS);
  const out = { x: new Float64Array(n), y: new Float64Array(n), z: new Float64Array(n) };
  let j = 0;
  for (let i = 0; i < n; i++) {
    const ti = t0 + i / FS;
    while (j < src.t.length - 2 && src.t[j + 1] < ti) j++;
    const span = src.t[j + 1] - src.t[j] || 1;
    const w = Math.min(Math.max((ti - src.t[j]) / span, 0), 1);
    out.x[i] = src.x[j] * (1 - w) + src.x[j + 1] * w;
    out.y[i] = src.y[j] * (1 - w) + src.y[j + 1] * w;
    out.z[i] = src.z[j] * (1 - w) + src.z[j + 1] * w;
  }
  // gaps: count source intervals more than three nominal sample periods long
  const dts = [];
  for (let k = 1; k < src.t.length; k++) dts.push(src.t[k] - src.t[k - 1]);
  const nominal = median(dts);
  const gaps = dts.filter((d) => d > 3 * nominal).length;
  return { ...out, n, sourceRateHz: 1 / nominal, gapFraction: gaps / dts.length };
}

// RBJ biquad, applied forward and backward for zero phase
function biquad(type, fc, q) {
  const w0 = (2 * Math.PI * fc) / FS, c = Math.cos(w0), al = Math.sin(w0) / (2 * q);
  let b0, b1, b2;
  if (type === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
  else { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
  const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}
function runBiquad(x, k) {
  const [b0, b1, b2, a1, a2] = k;
  const y = new Float64Array(x.length);
  let x1 = x[0], x2 = x[0], y1 = 0, y2 = 0;
  // initialise at steady state for a constant input to limit edge transients
  const dcGain = (b0 + b1 + b2) / (1 + a1 + a2);
  y1 = y2 = x[0] * dcGain;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
function filtfilt(x, sections) {
  let y = Float64Array.from(x);
  for (const k of sections) y = runBiquad(y, k);
  y.reverse();
  for (const k of sections) y = runBiquad(y, k);
  y.reverse();
  return y;
}
// fourth-order Butterworth as two second-order sections
const BW4_Q = [0.5412, 1.3066];
const hp = (fc) => BW4_Q.map((q) => biquad("hp", fc, q));
const lp = (fc) => BW4_Q.map((q) => biquad("lp", fc, q));

function projectMaxVariance(ax, ay, az) {
  const n = ax.length, m = [mean(ax), mean(ay), mean(az)];
  const d = [ax, ay, az].map((v, i) => v.map((s) => s - m[i]));
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    let s = 0; for (let k = 0; k < n; k++) s += d[i][k] * d[j][k]; C[i][j] = s / n;
  }
  let v = [1, 1, 1];
  for (let it = 0; it < 100; it++) {
    const w = C.map((row) => row[0] * v[0] + row[1] * v[1] + row[2] * v[2]);
    const norm = Math.hypot(...w) || 1; v = w.map((e) => e / norm);
  }
  const p = new Float64Array(n);
  for (let k = 0; k < n; k++) p[k] = v[0] * d[0][k] + v[1] * d[1][k] + v[2] * d[2][k];
  return { p, axis: v };
}

// Cycle detection: upward zero crossings with hysteresis and a refractory period.
// Peak detection on a rectified envelope would count every half cycle twice.
function cycles(sig, refractoryS = 0.4) {
  const sd = Math.sqrt(mean(sig.map((s) => s * s)));
  const hi = 0.3 * sd, lo = -0.3 * sd;
  const idx = [];
  let armed = sig[0] < lo;
  for (let i = 1; i < sig.length; i++) {
    if (sig[i] < lo) armed = true;
    if (armed && sig[i] > hi) {
      if (idx.length === 0 || (i - idx[idx.length - 1]) / FS >= refractoryS) idx.push(i);
      armed = false;
    }
  }
  return idx;
}

function energy(v) { let s = 0; for (const e of v) s += e * e; return s / v.length; }
function mean(v) { let s = 0; for (const e of v) s += e; return s / v.length; }
function median(v) { const s = [...v].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function quantile(v, q) { const s = [...v].sort((a, b) => a - b); const p = (s.length - 1) * q; const lo = Math.floor(p); return s[lo] + (s[Math.ceil(p)] - s[lo]) * (p - lo); }

// ---------- analysis ----------
export function analyse(src, windowS) {
  const r = resample(src, windowS);
  const g = (v) => filtfilt(v, hp(0.05)); // gravity and posture drift removal
  const gx = g(r.x), gy = g(r.y), gz = g(r.z);
  const band = (v) => filtfilt(filtfilt(v, hp(0.1)), lp(1.0));
  const { p: proj, axis } = projectMaxVariance(band(gx), band(gy), band(gz));
  const raw = projectMaxVariance(gx, gy, gz).p; // same idea, unfiltered, for the ratio checks
  const cardiac = filtfilt(filtfilt(raw, hp(1.0)), lp(10.0));
  const motion = filtfilt(raw, hp(2.0));

  // ignore the first and last second, where filter edge effects live
  const trim = (v) => v.slice(FS, v.length - FS);
  const sig = trim(proj);
  const idx = cycles(sig);
  const intervals = idx.slice(1).map((v, i) => (v - idx[i]) / FS);

  const bandE = energy(trim(proj)), totalE = energy(trim(raw));
  const result = {
    input: src.header,
    window_s: r.n / FS,
    source_rate_hz: Number(r.sourceRateHz.toFixed(1)),
    gap_fraction: Number(r.gapFraction.toFixed(4)),
    projection_axis: axis.map((e) => Number(e.toFixed(3))),
    cycles_detected: idx.length,
    rate_bpm: null,
    band_bpm: null,
    gate: {
      duration_ok: r.n / FS >= windowS - 0.5,
      gaps_ok: r.gapFraction < 0.01,
      periodicity_ratio: Number((bandE / (totalE || 1)).toFixed(3)),
      cardiac_leak_ratio: Number((energy(trim(cardiac)) / (bandE || 1)).toFixed(3)),
      motion_rms: Number(Math.sqrt(energy(trim(motion))).toExponential(2)),
      band_rms: Number(Math.sqrt(bandE).toExponential(2)),
    },
    note: "Feasibility harness on one trace. Not a validation result. Gate thresholds are not yet tuned.",
  };
  if (intervals.length >= 3) {
    const med = median(intervals);
    const iqr = quantile(intervals, 0.75) - quantile(intervals, 0.25);
    const sdT = iqr / 1.349;
    const rate = 60 / med;
    // delta-method band on the rate, widened when few cycles were captured
    const half = 1.96 * (60 * sdT) / (med * med) / Math.sqrt(intervals.length);
    result.rate_bpm = Number(rate.toFixed(1));
    result.band_bpm = [Number((rate - half).toFixed(1)), Number((rate + half).toFixed(1))];
  }
  return { result, sig, idx };
}

// ---------- plot ----------
function svgPlot(sig, idx, title) {
  const W = 1000, H = 300, pad = 40;
  const maxA = Math.max(...sig.map(Math.abs)) || 1;
  const X = (i) => pad + (i / (sig.length - 1)) * (W - 2 * pad);
  const Y = (v) => H / 2 - (v / maxA) * (H / 2 - pad);
  const step = Math.max(1, Math.floor(sig.length / 1500));
  let d = "";
  for (let i = 0; i < sig.length; i += step) d += `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(sig[i]).toFixed(1)}`;
  const marks = idx.map((i) => `<line x1="${X(i).toFixed(1)}" y1="${pad}" x2="${X(i).toFixed(1)}" y2="${H - pad}" stroke="#c33" stroke-width="1" stroke-dasharray="3,3"/>`).join("");
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="sans-serif" font-size="13">
<rect width="100%" height="100%" fill="#fff"/>
<text x="${pad}" y="22">${esc(title)}</text>
<line x1="${pad}" y1="${H / 2}" x2="${W - pad}" y2="${H / 2}" stroke="#ccc"/>
${marks}
<path d="${d}" fill="none" stroke="#1a5fb4" stroke-width="1.5"/>
<text x="${pad}" y="${H - 10}">Chest motion, 0.1 to 1 Hz, projected on the axis of maximum variance. Dashed lines: detected breath cycles.</text>
</svg>\n`;
}

// ---------- main ----------
function main() {
  const args = parseArgs(process.argv.slice(2));
  let src;
  if (args.synthetic) src = synthetic(args.synthetic, args.window + 2);
  else if (args.file) src = readCsv(args.file);
  else {
    console.error("Usage: node analyse_trace.mjs <trace.csv> [--manual N] [--window 30] [--out DIR]\n       node analyse_trace.mjs --synthetic 18");
    process.exit(2);
  }
  const { result, sig, idx } = analyse(src, args.window);
  if (args.synthetic) result.synthetic_truth_bpm = args.synthetic;
  if (Number.isFinite(args.manual)) {
    result.manual_count_breaths = args.manual;
    result.manual_rate_bpm = Number(((args.manual * 60) / result.window_s).toFixed(1));
  }
  fs.mkdirSync(args.out, { recursive: true });
  const base = args.synthetic ? `synthetic-${args.synthetic}` : path.basename(args.file).replace(/\.[^.]+$/, "");
  const title = `SAANS feasibility trace: ${result.cycles_detected} cycles, ${result.rate_bpm ?? "no"} breaths per minute` +
    (result.manual_rate_bpm != null ? `, manual ${result.manual_rate_bpm}` : "");
  fs.writeFileSync(path.join(args.out, `${base}.json`), JSON.stringify(result, null, 2) + "\n");
  fs.writeFileSync(path.join(args.out, `${base}.svg`), svgPlot(sig, idx, title));
  console.log(JSON.stringify(result, null, 2));
  if (args.synthetic) {
    // fewer than four intervals in the analysed window must produce a refusal, not a number
    const expectRefusal = (args.synthetic * (result.window_s - 2)) / 60 < 4.5;
    const ok = expectRefusal ? result.rate_bpm == null : result.rate_bpm != null && Math.abs(result.rate_bpm - args.synthetic) <= 1;
    console.error(ok ? `SELF TEST PASSED (${expectRefusal ? "refused, too few cycles" : "within 1 breath per minute"})`
                     : `SELF TEST FAILED: expected ${expectRefusal ? "refusal" : args.synthetic}, got ${result.rate_bpm}`);
    if (!ok) process.exit(1);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
