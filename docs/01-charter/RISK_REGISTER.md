# Risk register

| Field | Value |
|---|---|
| Document ID | SAANS-CHR-003 |
| Version | 1.0 |
| Status | Live |
| Owner | Project lead |
| Audience | Team, clinical advisor |

## How to read this register

Likelihood and impact are scored 1 to 5. Score is likelihood multiplied by impact. Anything at 12 or above is discussed at every working session. A risk leaves this register only when it is closed with evidence, or when it converts into a decision recorded in the [decision log](DECISION_LOG.md).

## Open risks

| ID | Risk | Cat | L | I | Score | Trigger | Mitigation | Owner |
|---|---|---|---|---|---|---|---|---|
| R-01 | Clinical advisor not secured | Governance | 3 | 5 | 15 | No advisor confirmed before prototype freeze | Approach at least three primary health centre doctors or nursing college faculty by 2026-12-17 with the claims document attached; if absent, withdraw every clinical assertion and ship documentation-only framing | Project lead |
| R-02 | Rate agreement fails to reach plus or minus 3 breaths per minute | Technical | 3 | 4 | 12 | Bland-Altman limits wider than plus or minus 5 after two calibration attempts | Narrow claim to trend within a patient; stop condition in charter applies | ML lead |
| R-03 | Quality gate rejects most realistic first attempts | Product | 3 | 4 | 12 | First-attempt rejection above 50 percent in a quiet room | Lower gate threshold, add guided placement overlay, allow a second attempt without penalty | ML lead |
| R-04 | Sound classifier fails to generalise beyond the benchmark | Technical | 4 | 3 | 12 | Held-out performance collapses under device or room shift | Keep sound output advisory only; never let it carry protocol weight. See [ADR-001](../04-engineering/adr/ADR-001-imu-primary-audio-advisory.md) | ML lead |
| R-05 | Thermal throttling during sustained inference | Technical | 3 | 3 | 9 | Frame time degradation or thermal status change during soak | Soak at true duty cycle before building; cap live work at half measured headroom | Android lead |
| R-06 | Unfamiliar loaned handset delays the build | Delivery | 4 | 3 | 12 | No working capture within the first three hours of the finale | Ship a device-agnostic capture path; test on at least two Android vendors beforehand | Android lead |
| R-07 | Claim drift in copy, demo or pitch | Clinical | 3 | 5 | 15 | Any use of diagnose, detect, screen for a named disease, or stethoscope-grade | Prohibited-terms list enforced at review and by `node tools/check.mjs`, which fails the build on a hit. Every artefact checked before publication. See [claims](../03-clinical/CLAIMS_AND_BOUNDARIES.md) | Clinical advisor |
| R-08 | Small validation sample overstates precision | Scientific | 4 | 3 | 12 | Fewer than 10 subjects at submission | Report limits of agreement and n explicitly; state the planned final sample | ML lead |
| R-09 | Evaluator divergence triggers an uncontrolled re-review | Delivery | 3 | 3 | 9 | Two independent scores differ by more than 30 percent | Remove unverifiable adjectives; attach measured evidence; keep claims narrower than evidence | Project lead |
| R-10 | Adoption failure: the worker deletes any tool that adds a step | Product | 4 | 4 | 16 | Observed visit time rises with the tool | Prove the thirty seconds replaces the sixty-second count; measure time saved in the pilot | Project lead |
| R-11 | Duplicate idea among competing entries | Delivery | 2 | 3 | 6 | Evidence of an identical submission | Differentiate on abstention and on-device constraint, not on sensing method | Project lead |
| R-12 | Confidentiality breach of loaned pre-release hardware | Legal | 2 | 5 | 10 | Any image, specification or system screen published | No device photography outside the venue; NDA read at check-in; media reviewed before posting | Project lead |
| R-13 | Employer or institutional IP conflict | Legal | 2 | 4 | 8 | Any code or data traceable to an employer | All work original, written on personal hardware, provenance recorded in commits | Project lead |
| R-14 | Scope creep into diagnosis or continuous monitoring | Product | 3 | 4 | 12 | A requirement enters the PRD that is out of charter scope | Charter out-of-scope list is binding; changes need clinical advisor sign-off | Project lead |
| R-17 | Language model speaks a wrong number, a wrong action or a disease name | Clinical | 3 | 5 | 15 | Any verifier failure in the adversarial suite, or any field report of a mismatched spoken card | Output verifier with template fallback; no path from the model to the decision function; adversarial suite as a release blocker. See [ADR-005](../04-engineering/adr/ADR-005-on-device-voice-assistant.md) | ML lead |
| R-18 | Judges score the build as low use of AI and the phone | Delivery | 3 | 3 | 9 | Mentor feedback in round one of the finale that the build underuses the handset | Voice assistant, accelerator profiling and the HackTracker duty cycle shown in the pitch; camera mode if accepted | Project lead |
| R-19 | Language model exceeds storage, memory or thermal budget on the event handset | Technical | 3 | 3 | 9 | NFR-10 breached, or a thermal status change during explanation in the soak | Smaller model or 4 bit quantisation; on-demand loading; second in the cut order | Android lead |
| R-20 | Infant capture fails on the target population | Clinical | 4 | 4 | 16 | Accelerometer refusal rate above 50 percent in children in any test | Camera mode under ADR-004; paediatric study before any statement about children; manual count fallback remains | ML lead |
| R-21 | Spec-heavy, code-light entry reads as a plan without a build | Delivery | 3 | 4 | 12 | No working capture on a phone by 2026-12-18 | Rate path first; stage 0 trace; reference harness already tested; nothing else starts until capture works | Android lead |

## Closed risks

| ID | Risk | Closed because |
|---|---|---|
| R-15 | Beamforming claimed as a noise mitigation | Closed by physics. The claim was withdrawn from all copy, and the arithmetic is in [ADR-001](../04-engineering/adr/ADR-001-imu-primary-audio-advisory.md) |
| R-16 | Public tuberculosis-labelled cough corpus assumed to exist | Closed by search. No clean public corpus exists, so the tuberculosis framing was removed rather than qualified |

## Review cadence

Reviewed at the start and end of every working session. Scores are not adjusted without a stated reason, because an adjusted score with no evidence is a quieter way of deleting the risk.
