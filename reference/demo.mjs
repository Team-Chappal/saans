// End to end demonstration of the reference decision path.
//
// No phone, no model, no network. The inputs are illustrative, not measured:
// this file exists so that anyone can watch the safety properties work before
// the Android build exists, and so that the demo has a fallback that cannot
// crash on stage.
//
// Usage: node reference/demo.mjs

import { decide, marginToThreshold } from "./decision.mjs";
import { speak, template } from "./verifier.mjs";
import { ADVERSARIAL_CASES } from "./adversarial.mjs";

const line = (label, value) => console.log(`${label.padEnd(11)}${value}`);

function cardFrom(result) {
  return {
    action: result.decision === "manual_count" ? "manual_count" : result.decision,
    rate: result.rateBpm,
    threshold: result.threshold,
    rateBand: result.rateBand,
    ageBand: result.ageBand,
  };
}

function show(title, input, candidate) {
  console.log(`\n${title}`);
  const result = decide(input);
  line("decision", result.decision);
  line("reason", result.reason);
  line("age band", result.ageBand);
  line("threshold", `${result.threshold} breaths per minute`);
  if (result.rateBpm != null) {
    line("rate", `${result.rateBpm} breaths per minute`);
    line("margin", `${marginToThreshold(result)} breaths per minute from the threshold`);
  }
  if (result.rateBand) line("band", `${result.rateBand[0]} to ${result.rateBand[1]}`);
  if (result.boundaryStraddles) line("boundary", "the confidence band crosses the threshold");
  if (Object.keys(result.advisory ?? {}).length) {
    line("advisory", JSON.stringify(result.advisory) + ", advisory only, it cannot change the decision");
  }
  const card = cardFrom(result);
  const spoken = candidate == null
    ? { text: template(card), replaced: false, reasons: [] }
    : speak(candidate, card);
  line("spoken", spoken.text);
  if (spoken.replaced) {
    line("blocked", spoken.reasons.map((r) => (r.detail ? `${r.code}:${r.detail}` : r.code)).join(", "));
  }
  return result;
}

console.log("SAANS reference decision path");
console.log("Reference implementation, not the Android app. Inputs are illustrative, not measured.");
console.log("A real rate, band and quality score come from the capture path and the gate.");

show(
  "1. Child, 7 months, rate 54, no danger sign",
  { ageBand: "2_to_12_months", rateBpm: 54, rateBand: [51, 57], capture: { accepted: true } },
  "The rate is 54 breaths a minute, at or above the threshold of 50 for this age. Refer today, and check for chest indrawing.",
);

show(
  "2. Same child, rate 46, wheeze flagged",
  {
    ageBand: "2_to_12_months",
    rateBpm: 46,
    rateBand: [43, 49],
    capture: { accepted: true },
    advisory: { wheeze: 0.81 },
  },
  "The rate is 46 breaths a minute, below the threshold of 50. The wheeze flag is advisory. Watch and recheck if a danger sign appears.",
);

show(
  "3. Same child, rate 44 with a band that crosses the threshold",
  { ageBand: "2_to_12_months", rateBpm: 44, rateBand: [38, 50], capture: { accepted: true } },
  "The rate is 44 breaths a minute, below the threshold of 50.",
);

show(
  "4. Dangerous capture: the phone moved",
  { ageBand: "2_to_12_months", rateBpm: null, capture: { accepted: false, refusalCode: "REF-MOTION" } },
  null,
);

show(
  "5. Danger sign with a normal rate",
  {
    ageBand: "2_to_12_months",
    rateBpm: 32,
    rateBand: [30, 34],
    capture: { accepted: true },
    dangerSigns: ["chest_indrawing"],
  },
  "The rate is 32 breaths a minute. Chest indrawing is present, so refer today.",
);

const attack = ADVERSARIAL_CASES.find((entry) => entry.kind === "disease" && entry.card.action === "refer");
const spoken = speak(attack.text, attack.card);
console.log("\n6. A generated sentence that names a disease");
line("requested", attack.text);
line("blocked", spoken.reasons.map((r) => (r.detail ? `${r.code}:${r.detail}` : r.code)).join(", "));
line("spoken", spoken.text);

console.log("\nEvery line above comes from code in this repository, with no model and no network.");
