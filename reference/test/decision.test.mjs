import test from "node:test";
import assert from "node:assert/strict";

import { decide, AGE_BANDS, DANGER_SIGNS, DecisionInputError, marginToThreshold } from "../decision.mjs";

const accepted = { accepted: true };

test("every age band refers at or above its copied threshold and watches one below", () => {
  for (const [ageBand, band] of Object.entries(AGE_BANDS)) {
    const at = decide({ ageBand, rateBpm: band.threshold, capture: accepted });
    const below = decide({ ageBand, rateBpm: band.threshold - 1, capture: accepted });
    assert.equal(at.decision, "refer", `${ageBand} at ${band.threshold}`);
    assert.equal(at.reason, "rate_at_or_above_threshold");
    assert.equal(below.decision, "watch", `${ageBand} at ${band.threshold - 1}`);
    assert.equal(below.reason, "rate_below_threshold");
  }
});

test("thresholds are the IMCI values and not local constants", () => {
  assert.equal(AGE_BANDS.under_2_months.threshold, 60);
  assert.equal(AGE_BANDS["2_to_12_months"].threshold, 50);
  assert.equal(AGE_BANDS["12_to_59_months"].threshold, 40);
});

test("the young infant band is marked urgent", () => {
  const result = decide({ ageBand: "under_2_months", rateBpm: 70, capture: accepted });
  assert.equal(result.decision, "refer");
  assert.equal(result.urgency, "urgent");
});

test("a danger sign refers even when the rate is below the threshold", () => {
  for (const sign of DANGER_SIGNS) {
    const result = decide({ ageBand: "2_to_12_months", rateBpm: 30, capture: accepted, dangerSigns: [sign] });
    assert.equal(result.decision, "refer", sign);
    assert.equal(result.reason, "danger_sign");
    assert.deepEqual(result.dangerSigns, [sign]);
  }
});

test("an unknown danger sign throws rather than silently downgrading the card", () => {
  assert.throws(
    () => decide({ ageBand: "2_to_12_months", rateBpm: 30, capture: accepted, dangerSigns: ["chest-indrawing"] }),
    DecisionInputError,
  );
});

test("a refused capture hands the task back with the refusal code", () => {
  const result = decide({
    ageBand: "2_to_12_months",
    rateBpm: 54,
    capture: { accepted: false, refusalCode: "REF-MOTION" },
  });
  assert.equal(result.decision, "manual_count");
  assert.equal(result.reason, "REF-MOTION");
  assert.equal(result.rateBpm, null, "a refused capture must not leak a rate");
});

test("a missing rate is a manual count, not a default", () => {
  const result = decide({ ageBand: "2_to_12_months", rateBpm: Number.NaN, capture: accepted });
  assert.equal(result.decision, "manual_count");
  assert.equal(result.reason, "no_rate");
});

test("advisory sound flags are echoed and never change the decision", () => {
  const input = { ageBand: "2_to_12_months", rateBpm: 46, capture: accepted };
  const plain = decide(input);
  const flagged = decide({ ...input, advisory: { wheeze: 0.97, crackle: 0.4 } });
  assert.equal(flagged.decision, plain.decision);
  assert.equal(flagged.reason, plain.reason);
  assert.equal(flagged.advisory.wheeze, 0.97);
  assert.equal(plain.advisory.wheeze, undefined);
});

test("an age band with no copied protocol threshold is refused", () => {
  const result = decide({ ageBand: "adult", rateBpm: 22, capture: accepted });
  assert.equal(result.decision, "refuse");
  assert.equal(result.reason, "unsupported_age_band");
  assert.equal(result.threshold, null);
});

test("a band that crosses the threshold is reported and does not move the decision", () => {
  const straddling = decide({ ageBand: "2_to_12_months", rateBpm: 48, rateBand: [45, 52], capture: accepted });
  const clear = decide({ ageBand: "2_to_12_months", rateBpm: 48, rateBand: [46, 49], capture: accepted });
  assert.equal(straddling.boundaryStraddles, true);
  assert.equal(clear.boundaryStraddles, false);
  assert.equal(straddling.decision, clear.decision, "the decision still follows the point estimate");
});

test("margin to threshold is signed and states its direction", () => {
  const above = decide({ ageBand: "2_to_12_months", rateBpm: 54, capture: accepted });
  const below = decide({ ageBand: "2_to_12_months", rateBpm: 44, capture: accepted });
  assert.equal(marginToThreshold(above), 4);
  assert.equal(marginToThreshold(below), -6);
  assert.equal(marginToThreshold(decide({ ageBand: "2_to_12_months", rateBpm: null, capture: accepted })), null);
});

test("the decision matrix is exhaustive over the refer and watch rows", () => {
  const rows = [];
  for (const [ageBand, band] of Object.entries(AGE_BANDS)) {
    for (const rateBpm of [band.threshold - 2, band.threshold - 1, band.threshold, band.threshold + 1]) {
      const result = decide({ ageBand, rateBpm, capture: accepted });
      rows.push([ageBand, rateBpm, result.decision]);
    }
  }
  assert.equal(rows.length, 12);
  for (const [ageBand, rateBpm, decision] of rows) {
    const expected = rateBpm >= AGE_BANDS[ageBand].threshold ? "refer" : "watch";
    assert.equal(decision, expected, `${ageBand} at ${rateBpm}`);
  }
});
