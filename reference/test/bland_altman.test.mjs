import test from "node:test";
import assert from "node:assert/strict";

import {
  blandAltman,
  summarise,
  wilson,
  withinSubjectSD,
  AnalysisInputError,
  selfTest,
} from "../bland_altman.mjs";

test("the harness recovers a known bias and spread from synthetic data", () => {
  const { result, checks, ok } = selfTest();
  assert.equal(ok, true, JSON.stringify(checks));
  assert.equal(result.n, 200);
  assert.ok(result.biasCI[0] < result.bias && result.bias < result.biasCI[1]);
  assert.ok(result.lowerLimitCI[0] < result.lowerLimit);
  assert.ok(result.upperLimitCI[1] > result.upperLimit);
});

test("a proportional difference is recovered as a slope on the mean", () => {
  const means = [];
  for (let m = 20; m <= 60; m += 2) means.push(m);
  const pairs = means.map((m, i) => {
    const difference = 0.1 * m + 0.2 * Math.sin(i);
    return { device: m + difference / 2, reference: m - difference / 2 };
  });
  const result = blandAltman(pairs);
  assert.ok(Math.abs(result.proportional.slope - 0.1) < 0.01, `slope ${result.proportional.slope}`);
  assert.ok(result.proportional.slopeCI[0] < 0.1 && result.proportional.slopeCI[1] > 0.1);
});

test("coverage is reported as a proportion with an interval", () => {
  const interval = wilson(80, 100);
  assert.ok(Math.abs(interval[0] - 0.711) < 0.002, String(interval[0]));
  assert.ok(Math.abs(interval[1] - 0.867) < 0.002, String(interval[1]));
  assert.throws(() => wilson(1, 0), AnalysisInputError);
});

test("coverage never leaves the unit interval at small n", () => {
  for (const [k, n] of [[0, 3], [3, 3], [1, 10], [9, 10]]) {
    const [low, high] = wilson(k, n);
    assert.ok(low >= 0 && low <= 1, `${k}/${n} low ${low}`);
    assert.ok(high >= 0 && high <= 1, `${k}/${n} high ${high}`);
    assert.ok(low <= high);
  }
});

test("repeatability uses the pooled within-subject variance", () => {
  assert.equal(withinSubjectSD([[50, 52], [48, 48]]), 1);
  assert.throws(() => withinSubjectSD([]), AnalysisInputError);
  assert.throws(() => withinSubjectSD([[50]]), AnalysisInputError);
});

test("a study round reports agreement, coverage and repeatability together", () => {
  const pairs = [
    { device: 51, reference: 50 },
    { device: 44, reference: 46 },
    { device: 60, reference: 58 },
    { device: 38, reference: 40 },
    { device: 52, reference: 50 },
  ];
  const report = summarise({ pairs, attempted: 7, accepted: 5, repeats: [[51, 52], [44, 46]] });
  assert.equal(report.agreement.n, 5);
  assert.equal(report.coverage.attempted, 7);
  assert.equal(report.coverage.accepted, 5);
  assert.ok(report.repeatabilitySD > 0);
});

test("too few pairs is an error, not a wide limit of agreement", () => {
  assert.throws(() => blandAltman([]), AnalysisInputError);
  assert.throws(() => blandAltman([{ device: 1, reference: 1 }]), AnalysisInputError);
  assert.throws(() => blandAltman([{ device: 1, reference: 1 }, { device: 2, reference: 2 }]), AnalysisInputError);
});

test("a non-finite value is rejected rather than averaged in", () => {
  assert.throws(
    () => blandAltman([
      { device: 1, reference: 1 },
      { device: 2, reference: Number.NaN },
      { device: 3, reference: 3 },
    ]),
    AnalysisInputError,
  );
});
