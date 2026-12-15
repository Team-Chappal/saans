# ADR-006: A learned gate refuses captures the rules cannot catch

## Status

Accepted

## Date

2026-12-15

## Context

[ADR-002](ADR-002-abstention-as-core-design.md) makes refusal a product feature. The quality gate in the [signal processing specification](../SIGNAL_PROCESSING_SPEC.md) implements it with four hand-set rules: duration, motion artefact, signal energy and periodicity.

Rules catch the obvious failures. They miss the dangerous one: a capture that looks periodic and energetic but produces a rate that is wrong, for example when the child's crying rhythm or the worker's own hand tremor sits inside the breathing band. That is a confident wrong number, which ADR-002 exists to prevent.

The formal basis for doing better is selective prediction: a model that predicts whether its own estimate is trustworthy, and abstains when it is not [R].

## Decision

A small learned model sits above the rule-based gate. It takes the gate statistics and the cycle-interval statistics for one capture as input, and outputs the probability that the rate estimate is within 3 breaths per minute of the reference count. A capture is refused when that probability falls below an operating point chosen on held-out data.

The rules remain the hard floor. The learned gate may refuse a capture that the rules accepted. It may never accept a capture that a rule refused.

Until enough labelled captures exist to train it (at least the 30 subject final stage of the [validation protocol](../../05-validation/VALIDATION_PROTOCOL.md), plus synthetic artefact injection), the learned gate ships disabled and the app runs on rules alone. The interface states which gate made each decision.

## Alternatives considered

### Rules only

- Pros: fully explainable; no training data needed.
- Cons: thresholds are tuned by hand to an average case and cannot combine weak signals. Misses the periodic-but-wrong capture.
- Retained as the floor and as the only gate before training data exists. Rejected as the long-term design.

### Learned gate replacing the rules

- Pros: one component; potentially better coverage.
- Cons: a model trained on 30 subjects will meet inputs it has never seen. Without a rule floor, an out-of-distribution capture could be accepted.
- Rejected.

### Report a wider confidence band instead of refusing

- Pros: never blocks the worker.
- Cons: rejected in ADR-002 for the reason that still holds: under time pressure the worker reads the number and ignores the band.
- Rejected.

## Consequences

- Coverage and the error rate on accepted captures are reported together as a risk and coverage curve, so that a reader can see what each operating point costs.
- The learned gate is a third on-device model. It is tiny (a gradient-boosted tree or a two-layer network over about twenty features), so its latency and thermal cost are negligible against the classifier.
- Its training data is the agreement study itself, so its quality is bounded by that study's size. The gate is retrained and re-reported whenever the study grows.
- A refusal from the learned gate needs its own wording, because it cannot name a single physical cause the way a rule refusal can. Proposed wording: "This reading does not look reliable. Hold still and try once more."
