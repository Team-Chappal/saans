# Signal processing specification

| Field | Value |
|---|---|
| Document ID | SAANS-ENG-002 |
| Version | 1.1 |
| Status | Draft |
| Owner | ML lead |
| Audience | ML lead, Android lead |

## Summary

Respiratory rate is estimated from chest wall acceleration in the 0.1 to 1 Hz band. The pipeline is deterministic, runs in about ten milliseconds, and produces a rate plus a confidence band plus a quality score. No model is involved, which means the primary output is explainable line by line.

## Motion path

| Stage | Parameter | Rationale |
|---|---|---|
| Sampling | 100 Hz, three axes | Nyquist is far above the 1 Hz band of interest; 100 Hz is the lowest rate that most Android devices guarantee |
| Gravity removal | High-pass at 0.05 Hz | Removes posture and orientation drift |
| Bandpass | 0.1 to 1.0 Hz, fourth-order Butterworth | Spans 6 to 60 breaths per minute. Deliberately wider than the physiological range so that out-of-range breathing is detected rather than aliased |
| Orientation projection | Project onto the axis of maximum respiratory variance | Removes the need to know how the phone is held |
| Signal conditioning | No rectification. The projected band-passed signal is used directly | Rectifying a zero-mean breathing signal turns each trough into a second peak and doubles the count. An earlier draft specified a rectified envelope; it was withdrawn |
| Cycle detection | Upward zero crossings with hysteresis at plus and minus 0.3 standard deviations, and a 0.4 s refractory period | Hysteresis rejects small ripples near zero; the refractory period caps the count at the band edge. The reference implementation is [analyse_trace.mjs](../../research/feasibility-trace/analyse_trace.mjs) |
| Rate | Median of instantaneous cycle intervals, converted to breaths per minute | Median resists a single missed cycle |
| Variability | Interquartile range of cycle intervals | Feeds the confidence band |
| Window | Full 30 s, no overlap | A rate without its window is not a measurement |

## Confidence band

The band is reported, not hidden. It is derived from two terms:

- Cycle-interval dispersion, which widens the band when breathing is irregular.
- Effective cycle count, which widens the band when few cycles were captured.

Both are combined so that a capture with four cycles and a capture with twenty cycles at the same mean do not display the same confidence.

## Quality gate

The gate has four independent checks. A capture is refused if any mandatory check fails.

| Check | Measure | Mandatory | Refusal message intent |
|---|---|---|---|
| Duration | Samples received versus expected | Yes | "Capture was interrupted, try again" |
| Motion artefact | Variance of the high-passed signal above threshold | Yes | "Hold still, the phone moved" |
| Signal energy | Band energy above a floor | Yes | "Not enough movement detected, check placement" |
| Periodicity | Ratio of band energy to total energy above threshold | Yes | "Breathing pattern unclear, try again" |
| Cardiac leak | Ratio of 1 to 10 Hz energy to band energy below a ceiling | No | Downgrades confidence, does not refuse |

The gate's thresholds are tuned so that in a quiet room with a cooperative adult, first-attempt rejection stays below 30 percent. This is a target, not a measurement, and it is tracked as R-03 in the [risk register](../01-charter/RISK_REGISTER.md).

These rule-based checks are the hard floor. A learned gate sits above them and can refuse a capture that passes every rule, but it can never accept a capture that a rule refused. See [ADR-006](adr/ADR-006-learned-quality-gate.md).

The wording, the retry behaviour and the recorded fields for each refusal live once, in the [refusal taxonomy](../../design/refusal-taxonomy.md). The table above states the intent; that document states the strings. A refusal message repeated in three documents becomes three messages.

## Audio path

| Stage | Parameter | Rationale |
|---|---|---|
| Sampling | 16 kHz mono | Standard for speech and lung sound work; sufficient for the 50 to 2000 Hz band of interest |
| High-pass | 50 Hz, second-order | Removes handling rumble and DC offset |
| Wind and contact noise | Spectral flatness check per frame | Finds the broadband signature of friction and airflow |
| Framing | 1024 sample frames, 50 percent overlap, Hann window | Standard short-time analysis |
| Features | 64-band log-mel, 25 ms to 10 ms hop configuration | Chosen so that the feature extractor can be matched exactly between Python training and on-device inference |
| Normalisation | Per-capture mean and variance | Reduces device and gain variation |
| Segmentation | 3 s analysis segments within the 15 s window | Matches the shortest clinically useful auscultation segment |

## Why beamforming is not in this specification

A phone's microphone spacing is far too small to form a useful beam at lung-sound frequencies. Any beamforming claim would be false, the previous draft of this document contained one, and it was withdrawn. The arithmetic lives in [ADR-001](adr/ADR-001-imu-primary-audio-advisory.md), which owns the decision and is the only place the numbers are stated.

Noise handling in this design relies on contact coupling, on the quality gate, and on per-capture normalisation.

## Feature parity requirement

The Python training pipeline and the on-device preprocessor must produce numerically identical features within a stated tolerance. A mismatch here is the most common cause of a model that scores well offline and fails on device. The parity test is specified in [test and validation plan](TEST_AND_VALIDATION_PLAN.md) and is treated as a release blocker.

## Determinism

Given the same samples, the pipeline must produce the same output. No random seeds, no time-dependent state, no floating point accumulation across captures. This matters because validation results are only meaningful if the deployed path is the measured path.

## Reference implementation

The cycle detector, the confidence band and the gate statistics are implemented in the [feasibility analyser](../../research/feasibility-trace/analyse_trace.mjs) and exercised by its synthetic self test. The decision function that consumes the rate is implemented in [reference/decision.mjs](../../reference/decision.mjs), with the arithmetic tested table by table.

Both are porting targets. Neither is the deployed pipeline, and neither carries a clinical claim. [Reference implementations](../../reference/README.md) lists every runnable artefact and the single command that checks all of them.
