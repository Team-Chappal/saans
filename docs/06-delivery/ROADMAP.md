# Roadmap

| Field | Value |
|---|---|
| Document ID | SAANS-DEL-001 |
| Version | 1.1 |
| Status | Live |
| Owner | Project lead |
| Audience | Team, evaluators |

## Summary

Three gates before the finale and one freeze at the end. The critical path runs through a single device measurement, not through code: until the rate pipeline runs on real hardware and produces a Bland-Altman number, nothing else in the plan has evidence behind it.

## Gates

| Gate | Date | What must be true | Consequence if missed |
|---|---|---|---|
| G1 Submission | 2026-12-15, 23:59 IST | Round 1 text filed; claims reviewed against the boundary document | No entry |
| G2 Prototype | 2026-12-20 | Working capture to referral card on a physical Android device, plus the preliminary agreement number | No shortlist, or a shortlist built on an unproven plan |
| G3 Finale readiness | 2026-12-24 | Backup demo video recorded, pitch rehearsed twice, soak protocol drafted | A live failure with no fallback |
| G4 Freeze | Announced at the venue on 2026-12-27 | Repository locked, last commit pushed, device records captured | Disqualification risk on integrity grounds |

## Work breakdown to G2

| Workstream | Deliverable | Owner | Blocking |
|---|---|---|---|
| Capture | 30 s accelerometer plus 15 s audio, foreground service, abort path | Android lead | Everything |
| Rate pipeline | Bandpass, cycle detection, rate and band, unit tested on synthetic signals | ML lead | G2 number |
| Quality gate | Four checks with the refusal taxonomy | ML lead | Refusal demo |
| Classifier | int8 model, parity test, inference under 800 ms | ML lead | Advisory flags |
| Decision layer | Protocol table, single function, table-driven tests | Android lead | Referral card |
| Localisation | Two languages, referral wording approved | Project lead | Usability |
| Study | Five-subject preliminary agreement run | Clinical advisor, ML lead | G2 evidence |
| Submission | Round 1 text, claims reviewed | Project lead | G1 |
| Stage 0 trace | One phyphox chest trace analysed with the reference harness, before filing if time allows | ML lead | Optional G1 evidence |
| Clinical advisor | Approach at least three primary health centre doctors or nursing college faculty by 2026-12-17, with the claims document and the protocol table attached | Project lead | G2 study design, R-01 |
| Voice assistant | Command recogniser, spoken card templates in two languages, language model with output verifier | Android lead, ML lead | FR-13 to FR-15 |
| Accelerator profiling | Classifier and language model timed on NPU, GPU and CPU on the prototype phone | Android lead | Architecture accelerator table |
| Camera mode spike | Half-day optical flow spike against ADR-004 acceptance conditions, only after the rate path, gate and card work | Android lead | ADR-004 decision |

## Sequencing logic

The order is chosen so that the riskiest facts are established first.

1. Device capture before any model work, because a pipeline that cannot sample cannot be evaluated.
2. Synthetic signal tests before subject data, because a rate estimator that fails on a known 20 breaths per minute signal will not be rescued by real data.
3. Preliminary study before interface polish, because the number decides which claim is permissible.
4. Advisory classifier after the decision path, because under [ADR-001](../04-engineering/adr/ADR-001-imu-primary-audio-advisory.md) it cannot block the decision path.
5. Voice assistant after the card exists, because it speaks the card and has nothing to say without it. Spoken templates come first; the language model and verifier come second.
6. Camera mode last, as a spike, because [ADR-004](../04-engineering/adr/ADR-004-contactless-infant-capture.md) is still proposed.

## What is deliberately deferred

| Deferred | Until | Why |
|---|---|---|
| Paediatric calibration | After the finale | Requires a corpus that has not been identified |
| Third language | After the finale | Two languages satisfy the requirement; a third adds review load without adding score |
| Session summary export | After the finale | A Could requirement, and the source of the adoption risk in R-10 |
| Remote analytics | Not planned | Excluded by [ADR-003](../04-engineering/adr/ADR-003-on-device-only.md) |
| Regulatory pathway | Not planned for this build | The product avoids the pathway by keeping the claim at triage aid |

## Named risks on the critical path

| Risk | Effect on the plan |
|---|---|
| [R-01](../01-charter/RISK_REGISTER.md) no clinical advisor | Blocks G1 claim review and G2 study design |
| [R-02](../01-charter/RISK_REGISTER.md) agreement outside tolerance | Converts the product to a recording instrument |
| [R-06](../01-charter/RISK_REGISTER.md) unfamiliar handset | Consumes the first three hours of the finale |
| [R-10](../01-charter/RISK_REGISTER.md) adoption failure | Undermines the business case at the finale pitch, not the build |

## Status at this version

| Item | Status |
|---|---|
| Specification set | Complete at version 1.2 |
| Signal pipeline reference implementation | Passes synthetic tests [V], see [feasibility trace](../../research/feasibility-trace/README.md) |
| Reference decision layer | Passes the table-driven matrix, danger-sign and advisory-invariance tests [V], see [reference implementations](../../reference/README.md) |
| Reference output verifier | Passes the adversarial suite [V], see [reference implementations](../../reference/README.md) |
| Full reference path | Synthetic chest trace to spoken card, passes end to end [V] |
| Agreement analysis harness | Implemented and self-tested on synthetic paired data [V] |
| Repository checks | Pass [V], `node tools/check.mjs` |
| Stage 0 chest trace | Not recorded |
| Android application | Not implemented |
| Preliminary agreement result | Not measured |
| Clinical advisor | Seat open |
| Round 1 text | Version 1.2 drafted, awaiting claim review |
