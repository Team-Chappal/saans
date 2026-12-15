// The whole reference path: synthetic chest trace, rate estimator, decision
// layer, spoken card.
//
// Every other reference file tests one link. This one tests the join, which is
// where a specification usually breaks: the estimator returns a rate and a band,
// the decision layer consumes them, and the verifier guards the sentence. No
// phone and no model are involved, and the trace is synthetic, so nothing here
// is a measurement.
//
// Usage: node reference/pipeline.mjs

import { pathToFileURL } from "node:url";

import { synthetic, analyse } from "../research/feasibility-trace/analyse_trace.mjs";
import { decide } from "./decision.mjs";
import { speak, template } from "./verifier.mjs";

export function runSynthetic({ bpm, seconds = 32, windowS = 30, ageBand = "2_to_12_months", dangerSigns = [], advisory = {} }) {
  const trace = synthetic(bpm, seconds);
  const { result } = analyse(trace, windowS);

  const capture = result.rate_bpm == null
    ? { accepted: false, refusalCode: "REF-PERIODICITY" }
    : { accepted: true, refusalCode: null };

  const decision = decide({
    ageBand,
    rateBpm: result.rate_bpm,
    rateBand: result.band_bpm,
    capture,
    dangerSigns,
    advisory,
  });

  const card = {
    action: decision.decision,
    rate: decision.rateBpm,
    threshold: decision.threshold,
    rateBand: decision.rateBand,
    ageBand: decision.ageBand,
  };

  return {
    requestedBpm: bpm,
    estimator: {
      rate: result.rate_bpm,
      band: result.band_bpm,
      cycles: result.cycles_detected,
      periodicity: result.gate.periodicity_ratio,
    },
    capture,
    decision,
    spoken: speak(template(card), card),
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  console.log("SAANS reference pipeline: synthetic chest trace -> rate -> card");
  console.log("The trace is generated, not recorded. No number below is a measurement.\n");
  for (const bpm of [55, 18, 8]) {
    const run = runSynthetic({ bpm });
    const rate = run.estimator.rate == null
      ? "refused"
      : `${run.estimator.rate} breaths per minute, band ${run.estimator.band.join(" to ")}`;
    console.log(`trace requested at ${bpm} breaths per minute`);
    console.log(`  estimator   ${rate} (${run.estimator.cycles} cycles)`);
    console.log(`  decision    ${run.decision.decision} (${run.decision.reason})`);
    console.log(`  spoken      ${run.spoken.text}\n`);
  }
}
