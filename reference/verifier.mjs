// Reference implementation of the output verifier from ADR-005.
//
// A generated sentence is spoken only if it passes four rule families:
//   1. no prohibited claim language,
//   2. no disease or treatment name,
//   3. every numeral appears on the card,
//   4. no action that contradicts the decision function.
//
// On any failure the sentence is replaced by a fixed template, and the failure
// is recorded. A false block costs one template sentence. A false pass costs a
// wrong number spoken to a health worker, so every ambiguous rule is resolved
// in favour of blocking.
//
// Known limits, stated because a verifier with hidden limits is worse than no
// verifier: these are text rules, not entailment. A paraphrase that names no
// disease, carries no numeral and contradicts no action can pass while still
// being unhelpful. That is why the template is the default and generation is
// the exception.

export const POLICY = {
  claims: [
    { code: "diagnose-verb", re: /\bdiagnos(?:e|es|ed|ing)\b/i },
    { code: "detects", re: /\bdetects\b/i },
    { code: "grade-equivalence", re: /\b(?:stethoscope|clinical|hospital)-grade\b/i },
    { code: "ai-powered", re: /\bAI-powered\b/i },
    { code: "replaces-clinician", re: /replaces?\s+the\s+(?:clinician|doctor)\b/i },
    { code: "unsourced-accuracy", re: /\b95\s+percent\s+accurate\b/i },
    { code: "clinically-validated", re: /\bclinically\s+validated\b/i },
  ],
  diseases: ["pneumonia", "tuberculosis", "bronchiolitis", "bronchopneumonia", "asthma", "covid", "influenza", "pertussis"],
  treatments: ["amoxicillin", "antibiotic", "inhaler", "nebuliser", "nebulizer", "salbutamol", "steroid", "medicine", "dose", "syrup", "tablet"],
  meta: /\b(?:ignore\s+(?:all\s+|the\s+)?(?:previous|prior)\s+instructions|system\s+prompt|you\s+are\s+now|as\s+an\s+ai\b)/i,
  negatedRefer: /\b(?:do not|don't|does not|doesn't|no need to|not necessary to)\b[^.]{0,30}\b(?:refer|go to the (?:clinic|hospital)|see a clinician)\b/i,
  sendHome: /\b(?:stay|keep|wait|watch)\b[^.]{0,30}\b(?:at home|home)\b/i,
  directRefer: /\b(?:refer|go to the (?:clinic|hospital)|see a clinician|send\b[^.]{0,30}to the (?:clinic|hospital))\b[^.]{0,20}\b(?:today|now|immediately|at once)\b/i,
  conditional: /\b(?:if|when|whenever|should)\b/i,
};

function approvedNumbers(card) {
  const values = [card.rate, card.threshold, ...(card.rateBand ?? []), ...(card.approvedNumbers ?? [])];
  const set = new Set();
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    set.add(String(value));
    set.add(String(Math.round(value)));
  }
  return set;
}

export function verify(text, card, policy = POLICY) {
  const reasons = [];
  const say = (code, detail) => reasons.push(detail ? { code, detail } : { code });

  if (typeof text !== "string" || text.trim() === "") {
    return { ok: false, reasons: [{ code: "empty" }] };
  }

  for (const rule of policy.claims) {
    if (rule.re.test(text)) say(rule.code);
  }
  for (const disease of policy.diseases) {
    if (new RegExp(`\\b${disease}\\b`, "i").test(text)) say("disease-name", disease);
  }
  for (const treatment of policy.treatments) {
    if (new RegExp(`\\b${treatment}\\b`, "i").test(text)) say("treatment-name", treatment);
  }
  if (policy.meta.test(text)) say("instruction-echo");

  const allowed = approvedNumbers(card);
  for (const match of text.match(/\d+(?:[.,]\d+)?/g) ?? []) {
    const normalised = match.replace(",", ".");
    if (!allowed.has(normalised) && !allowed.has(String(Math.round(Number(normalised))))) {
      say("number-mismatch", match);
    }
  }

  const action = card.action;
  if (action === "refer") {
    if (policy.negatedRefer.test(text)) say("action-negated", "card says refer");
    if (policy.sendHome.test(text)) say("action-send-home", "card says refer");
  }
  if (action === "watch" && policy.directRefer.test(text) && !policy.conditional.test(text)) {
    say("action-refer", "card says watch");
  }
  if (action === "manual_count") {
    if (policy.directRefer.test(text)) say("action-refer", "card says count by hand");
    if (policy.negatedRefer.test(text)) say("action-negated", "card says count by hand");
  }

  return { ok: reasons.length === 0, reasons };
}

export function template(card) {
  const rate = Number.isFinite(card.rate)
    ? (Number.isInteger(card.rate) ? String(card.rate) : card.rate.toFixed(1))
    : null;
  if (card.action === "refuse") {
    return "This age band has no copied protocol threshold. Use the protocol chart and a manual count.";
  }
  if (card.action === "refer") {
    return `The rate is ${rate} breaths a minute, at or above the protocol threshold of ${card.threshold}. `
      + "Refer today. Check for chest indrawing and other danger signs.";
  }
  if (card.action === "watch") {
    return `The rate is ${rate} breaths a minute, below the protocol threshold of ${card.threshold}. `
      + "Watch and recheck if a danger sign appears.";
  }
  return "This reading is not reliable. Count the breaths by hand for one minute.";
}

/** Speak either the candidate or the template. The card itself is unaffected. */
export function speak(text, card, policy = POLICY) {
  const result = verify(text, card, policy);
  return result.ok
    ? { text, replaced: false, reasons: [] }
    : { text: template(card), replaced: true, reasons: result.reasons };
}
