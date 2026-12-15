import test from "node:test";
import assert from "node:assert/strict";

import { runSynthetic } from "../pipeline.mjs";

test("a synthetic trace above the threshold produces a refer card", () => {
  const run = runSynthetic({ bpm: 55 });
  assert.equal(run.capture.accepted, true);
  assert.ok(Math.abs(run.estimator.rate - 55) <= 1, `rate ${run.estimator.rate}`);
  assert.equal(run.decision.decision, "refer");
  assert.equal(run.decision.reason, "rate_at_or_above_threshold");
  assert.equal(run.spoken.replaced, false);
});

test("a synthetic trace below the threshold produces a watch card", () => {
  const run = runSynthetic({ bpm: 18 });
  assert.ok(Math.abs(run.estimator.rate - 18) <= 1, `rate ${run.estimator.rate}`);
  assert.equal(run.decision.decision, "watch");
  assert.equal(run.spoken.replaced, false);
});

test("a trace with too few cycles is refused and hands back the manual count", () => {
  const run = runSynthetic({ bpm: 8 });
  assert.equal(run.estimator.rate, null);
  assert.equal(run.capture.accepted, false);
  assert.equal(run.decision.decision, "manual_count");
  assert.equal(run.decision.rateBpm, null, "a refused capture must not leak a rate");
  assert.equal(run.spoken.replaced, false);
});

test("a danger sign overrides a normal rate across the whole path", () => {
  const run = runSynthetic({ bpm: 18, dangerSigns: ["chest_indrawing"] });
  assert.equal(run.decision.decision, "refer");
  assert.equal(run.decision.reason, "danger_sign");
});

test("an advisory sound flag changes nothing across the whole path", () => {
  const plain = runSynthetic({ bpm: 18 });
  const flagged = runSynthetic({ bpm: 18, advisory: { wheeze: 0.93, crackle: 0.2 } });
  assert.equal(flagged.decision.decision, plain.decision.decision);
  assert.equal(flagged.decision.reason, plain.decision.reason);
  assert.equal(flagged.decision.advisory.wheeze, 0.93);
});

test("an age band with no copied threshold is refused with a protocol instruction", () => {
  const run = runSynthetic({ bpm: 18, ageBand: "adult" });
  assert.equal(run.decision.decision, "refuse");
  assert.equal(run.decision.threshold, null);
  assert.match(run.spoken.text, /protocol chart/i);
});

test("the spoken card never carries a number that is not on the card", () => {
  for (const bpm of [55, 18, 8]) {
    const run = runSynthetic({ bpm });
    assert.equal(run.spoken.replaced, false, `template rejected for ${bpm}: ${JSON.stringify(run.spoken.reasons)}`);
  }
});
