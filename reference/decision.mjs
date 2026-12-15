// Reference implementation of the SAANS decision layer.
//
// This is the function that PROTOCOL_ALIGNMENT.md describes: protocol
// arithmetic over a rate, with danger signs and capture validity as inputs.
// It is not the Android app. It is the porting target and the test fixture,
// written once so that the arithmetic can be attacked before it is ported.
//
// Three properties are load bearing and tested:
//   1. Advisory sound flags are accepted, echoed and ignored.
//   2. A danger sign makes the card say refer even when the rate is below
//      the threshold, because the rate never overrides a danger sign.
//   3. An age band with no copied protocol threshold produces a refusal,
//      not a guess.

export const AGE_BANDS = {
  under_2_months: { label: "under 2 months", threshold: 60, urgency: "urgent" },
  "2_to_12_months": { label: "2 to 12 months", threshold: 50, urgency: "routine" },
  "12_to_59_months": { label: "12 to 59 months", threshold: 40, urgency: "routine" },
};

export const DANGER_SIGNS = [
  "chest_indrawing",
  "unable_to_drink",
  "convulsions",
  "lethargy",
];

export class DecisionInputError extends Error {}

function assertKnownSigns(signs) {
  for (const sign of signs) {
    if (!DANGER_SIGNS.includes(sign)) {
      // Silently ignoring an unknown sign would be a quiet downgrade, which is
      // the failure mode ADR-002 exists to prevent.
      throw new DecisionInputError(`unknown danger sign: ${sign}`);
    }
  }
}

/**
 * @param {object} input
 * @param {"under_2_months"|"2_to_12_months"|"12_to_59_months"} input.ageBand
 * @param {number} input.rateBpm point estimate, breaths per minute
 * @param {[number, number]} [input.rateBand] confidence band, same units
 * @param {{accepted: boolean, refusalCode?: string}} input.capture
 * @param {string[]} [input.dangerSigns] canonical identifiers only
 * @param {{wheeze?: number, crackle?: number}} [input.advisory] ignored by design
 */
export function decide({ ageBand, rateBpm, rateBand, capture, dangerSigns = [], advisory = {} }) {
  const band = AGE_BANDS[ageBand];
  if (!band) {
    return {
      decision: "refuse",
      reason: "unsupported_age_band",
      ageBand: ageBand ?? null,
      threshold: null,
      rateBpm: null,
      urgency: null,
      dangerSigns: [],
      boundaryStraddles: false,
      advisory,
    };
  }

  assertKnownSigns(dangerSigns);

  const base = {
    ageBand,
    threshold: band.threshold,
    rateBpm: Number.isFinite(rateBpm) ? rateBpm : null,
    rateBand: Array.isArray(rateBand) && rateBand.length === 2 ? [...rateBand] : null,
    urgency: band.urgency,
    dangerSigns: [...dangerSigns],
    advisory,
  };

  if (!capture || capture.accepted !== true) {
    return {
      ...base,
      decision: "manual_count",
      reason: capture?.refusalCode ?? "capture_refused",
      rateBpm: null,
      boundaryStraddles: false,
    };
  }

  if (!Number.isFinite(rateBpm)) {
    return { ...base, decision: "manual_count", reason: "no_rate", boundaryStraddles: false };
  }

  // Presentation only. It never changes the decision, and the test asserts that.
  const boundaryStraddles = Array.isArray(rateBand)
    && rateBand.length === 2
    && rateBand[0] < band.threshold
    && rateBand[1] >= band.threshold;

  if (dangerSigns.length > 0) {
    return {
      ...base,
      decision: "refer",
      reason: "danger_sign",
      boundaryStraddles,
    };
  }

  if (rateBpm >= band.threshold) {
    return {
      ...base,
      decision: "refer",
      reason: "rate_at_or_above_threshold",
      boundaryStraddles,
    };
  }

  return {
    ...base,
    decision: "watch",
    reason: "rate_below_threshold",
    boundaryStraddles,
  };
}

/** Distance from the applied threshold, in breaths per minute. Signed. */
export function marginToThreshold(result) {
  if (!Number.isFinite(result.rateBpm) || result.threshold == null) return null;
  return Number((result.rateBpm - result.threshold).toFixed(1));
}
