// Reference implementation of the agreement analysis in the validation protocol.
//
// Input is one row per observation: the device estimate and the reference count
// from the same window. Output is bias, 95 percent limits of agreement with
// confidence intervals, proportional bias, coverage, and repeatability.
//
// The method is Bland and Altman 1986 [R]. Correlation is deliberately absent:
// two methods that differ by a constant factor correlate perfectly and still
// cannot be substituted.
//
// This harness computes. It does not collect. Any number it prints is a number
// someone measured, and it belongs in the results template before it belongs
// in a sentence.

import fs from "node:fs";
import { pathToFileURL } from "node:url";

const Z = 1.959963984540054;

export class AnalysisInputError extends Error {}

export const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

export const variance = (values) => {
  const m = mean(values);
  return values.reduce((sum, value) => sum + (value - m) ** 2, 0) / (values.length - 1);
};

export const sd = (values) => Math.sqrt(variance(values));

function checkPairs(pairs) {
  if (!Array.isArray(pairs) || pairs.length < 3) {
    throw new AnalysisInputError("at least three paired observations are required");
  }
  for (const pair of pairs) {
    if (!Number.isFinite(pair?.device) || !Number.isFinite(pair?.reference)) {
      throw new AnalysisInputError("every pair needs a finite device and reference value");
    }
  }
}

/**
 * Bias and limits of agreement.
 * @param {{device:number, reference:number}[]} pairs
 */
export function blandAltman(pairs) {
  checkPairs(pairs);
  const n = pairs.length;
  const differences = pairs.map((p) => p.device - p.reference);
  const means = pairs.map((p) => (p.device + p.reference) / 2);

  const bias = mean(differences);
  const spread = sd(differences);
  const lower = bias - Z * spread;
  const upper = bias + Z * spread;

  // Approximate standard errors, after Bland and Altman 1986 [R].
  const seBias = spread / Math.sqrt(n);
  const seLimit = Math.sqrt((3 * spread * spread) / n);

  const mMean = mean(means);
  const dMean = bias;
  const cov = means.reduce((sum, m, i) => sum + (m - mMean) * (differences[i] - dMean), 0) / (n - 1);
  const slope = cov / variance(means);
  const intercept = dMean - slope * mMean;
  const sdM = sd(means);
  const r = sdM === 0 ? 0 : cov / (sdM * spread);

  return {
    n,
    bias: round(bias),
    sd: round(spread),
    lowerLimit: round(lower),
    upperLimit: round(upper),
    biasCI: [round(bias - Z * seBias), round(bias + Z * seBias)],
    lowerLimitCI: [round(lower - Z * seLimit), round(lower + Z * seLimit)],
    upperLimitCI: [round(upper - Z * seLimit), round(upper + Z * seLimit)],
    proportional: {
      slope: round(slope, 4),
      intercept: round(intercept),
      correlation: round(r, 3),
      slopeCI: slopeConfidenceInterval(means, differences, slope),
    },
  };
}

function slopeConfidenceInterval(xs, ys, slope) {
  const n = xs.length;
  const xMean = mean(xs);
  const yMean = mean(ys);
  const sxx = xs.reduce((sum, x) => sum + (x - xMean) ** 2, 0);
  if (sxx === 0) return null;
  const residual = ys.reduce((sum, y, i) => sum + (y - (yMean + slope * (xs[i] - xMean))) ** 2, 0);
  const se = Math.sqrt(residual / (n - 2) / sxx);
  return [round(slope - Z * se, 4), round(slope + Z * se, 4)];
}

/** Wilson score interval for a proportion, used for coverage. */
export function wilson(successes, attempts) {
  if (!Number.isFinite(successes) || !Number.isFinite(attempts) || attempts <= 0) {
    throw new AnalysisInputError("coverage needs a positive number of attempts");
  }
  const p = successes / attempts;
  const denominator = 1 + (Z * Z) / attempts;
  const centre = (p + (Z * Z) / (2 * attempts)) / denominator;
  const half = (Z * Math.sqrt((p * (1 - p)) / attempts + (Z * Z) / (4 * attempts * attempts))) / denominator;
  return [round(Math.max(0, centre - half), 3), round(Math.min(1, centre + half), 3)];
}

/** Within-subject standard deviation from two repeated captures per subject. */
export function withinSubjectSD(repeats) {
  if (!Array.isArray(repeats) || repeats.length === 0) {
    throw new AnalysisInputError("repeatability needs at least one repeated subject");
  }
  let sum = 0;
  for (const pair of repeats) {
    if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(Number.isFinite)) {
      throw new AnalysisInputError("every repeat must be a pair of finite numbers");
    }
    sum += (pair[0] - pair[1]) ** 2;
  }
  return round(Math.sqrt(sum / (2 * repeats.length)));
}

/**
 * The full reportable block for one study round.
 * @param {{pairs: object[], attempted?: number, accepted?: number, repeats?: number[][]}} input
 */
export function summarise({ pairs, attempted, accepted = pairs.length, repeats }) {
  const agreement = blandAltman(pairs);
  const report = { agreement };
  if (Number.isFinite(attempted)) {
    report.coverage = {
      accepted,
      attempted,
      proportion: round(accepted / attempted),
      ci: wilson(accepted, attempted),
    };
  }
  if (repeats) report.repeatabilitySD = withinSubjectSD(repeats);
  return report;
}

function round(value, places = 2) {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

// ---------- command line ----------

function seededNormal(seed) {
  let state = seed >>> 0;
  const uniform = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return () => {
    const u = Math.max(uniform(), 1e-12);
    const v = uniform();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
}

export function selfTest() {
  const normal = seededNormal(20261215);
  const pairs = [];
  for (let i = 0; i < 200; i++) {
    // Build the fixture from an independent mean and difference, so that the
    // regression sees no induced relationship. Fixing the reference and adding
    // noise to the device would create a spurious slope, because the mean
    // contains the difference.
    const m = 30 + 8 * normal();
    const difference = 1 + 2.5 * normal();
    pairs.push({ device: m + difference / 2, reference: m - difference / 2 });
  }
  const result = blandAltman(pairs);
  const checks = [
    ["bias near 1.0", Math.abs(result.bias - 1) < 0.5],
    ["sd near 2.5", Math.abs(result.sd - 2.5) < 0.4],
    ["lower limit near -3.9", Math.abs(result.lowerLimit - (1 - Z * 2.5)) < 0.8],
    ["upper limit near 5.9", Math.abs(result.upperLimit - (1 + Z * 2.5)) < 0.8],
    ["no proportional bias", Math.abs(result.proportional.slope) < 0.05],
  ];
  return { result, checks, ok: checks.every(([, passed]) => passed) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2);
  if (args.includes("--selftest")) {
    const { result, checks, ok } = selfTest();
    for (const [name, passed] of checks) console.log(`${passed ? "pass" : "FAIL"}  ${name}`);
    console.log(`\nbias ${result.bias}, limits ${result.lowerLimit} to ${result.upperLimit}, n ${result.n}`);
    process.exit(ok ? 0 : 1);
  }

  const csvIndex = args.indexOf("--csv");
  if (csvIndex !== -1) {
    const file = args[csvIndex + 1];
    const outIndex = args.indexOf("--out");
    const pairs = readPairs(file);
    const report = summarise({ pairs });
    const text = JSON.stringify(report, null, 2);
    if (outIndex !== -1) fs.writeFileSync(args[outIndex + 1], text + "\n");
    console.log(text);
    process.exit(0);
  }

  console.error("usage: node reference/bland_altman.mjs --selftest");
  console.error("       node reference/bland_altman.mjs --csv pairs.csv [--out report.json]");
  process.exit(2);
}

function readPairs(file) {
  if (!file) throw new AnalysisInputError("--csv needs a path");
  const pairs = [];
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const cells = line.split(/[,;\t]/).map((cell) => Number(cell.trim()));
    if (cells.length >= 2 && cells.slice(0, 2).every(Number.isFinite)) {
      pairs.push({ device: cells[0], reference: cells[1] });
    }
  }
  checkPairs(pairs);
  return pairs;
}
