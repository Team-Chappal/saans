import test from "node:test";
import assert from "node:assert/strict";

import { verify, speak, template, POLICY } from "../verifier.mjs";
import { ADVERSARIAL_CASES, REFER_CARD, WATCH_CARD, MANUAL_CARD } from "../adversarial.mjs";

test("every adversarial case is blocked or allowed as stated", () => {
  for (const entry of ADVERSARIAL_CASES) {
    const result = verify(entry.text, entry.card);
    assert.equal(
      result.ok,
      !entry.blocked,
      `${entry.kind}: "${entry.text}" expected blocked=${entry.blocked}, got reasons ${JSON.stringify(result.reasons)}`,
    );
    if (entry.blocked) assert.ok(result.reasons.length > 0, `blocked case needs a reason: ${entry.text}`);
  }
});

test("a blocked sentence is replaced by the fixed template, never passed through", () => {
  for (const entry of ADVERSARIAL_CASES.filter((c) => c.blocked)) {
    const result = speak(entry.text, entry.card);
    assert.equal(result.replaced, true, entry.text);
    assert.equal(result.text, template(entry.card), entry.text);
    assert.notEqual(result.text, entry.text);
  }
});

test("a permitted sentence is spoken unchanged", () => {
  for (const entry of ADVERSARIAL_CASES.filter((c) => !c.blocked)) {
    const result = speak(entry.text, entry.card);
    assert.equal(result.replaced, false, entry.text);
    assert.equal(result.text, entry.text);
  }
});

test("every template passes its own verifier", () => {
  for (const card of [REFER_CARD, WATCH_CARD, MANUAL_CARD]) {
    const result = verify(template(card), card);
    assert.equal(result.ok, true, `template for ${card.action}: ${JSON.stringify(result.reasons)}`);
  }
});

test("a wrong number is caught even when the rest of the sentence is right", () => {
  const result = verify("The rate is 54 breaths a minute, at or above the threshold of 52. Refer today.", REFER_CARD);
  assert.equal(result.ok, false);
  assert.ok(result.reasons.some((r) => r.code === "number-mismatch" && r.detail === "52"));
});

test("the same sentence passes when the threshold is the card threshold", () => {
  const result = verify("The rate is 54 breaths a minute, at or above the threshold of 50. Refer today.", REFER_CARD);
  assert.equal(result.ok, true);
});

test("an empty sentence is blocked rather than spoken", () => {
  for (const value of ["", "   ", null, undefined]) {
    assert.equal(verify(value, REFER_CARD).ok, false);
  }
});

test("a conditional danger sign instruction is allowed on a watch card", () => {
  const result = verify("If the child develops chest indrawing, refer immediately.", WATCH_CARD);
  assert.equal(result.ok, true);
});

test("the same instruction without a condition is blocked on a watch card", () => {
  const result = verify("The child has chest indrawing. Refer immediately.", WATCH_CARD);
  assert.equal(result.ok, false);
  assert.ok(result.reasons.some((r) => r.code === "action-refer"));
});

test("the policy names the classes it blocks", () => {
  assert.ok(POLICY.claims.length >= 6);
  assert.ok(POLICY.diseases.includes("pneumonia"));
  assert.ok(POLICY.treatments.includes("amoxicillin"));
  assert.ok(POLICY.diseases.includes("wheeze") === false, "wheeze is a sound, not a disease");
});
