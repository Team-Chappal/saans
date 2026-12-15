# Decision log

| Field | Value |
|---|---|
| Document ID | SAANS-CHR-004 |
| Version | 1.1 |
| Status | Live |
| Owner | ML lead |
| Audience | Team, reviewers |

Significant technical decisions are recorded as Architecture Decision Records and are never edited after acceptance, only superseded. This log indexes them and records the smaller decisions that do not warrant a full ADR.

## Architecture decision records

| ADR | Decision | Status | Supersedes |
|---|---|---|---|
| [ADR-001](../04-engineering/adr/ADR-001-imu-primary-audio-advisory.md) | Motion carries the protocol decision; sound is advisory | Accepted | none |
| [ADR-002](../04-engineering/adr/ADR-002-abstention-as-core-design.md) | The system may refuse to answer, and that refusal is a product feature | Accepted | none |
| [ADR-003](../04-engineering/adr/ADR-003-on-device-only.md) | No network edge exists in the architecture | Accepted | none |
| [ADR-004](../04-engineering/adr/ADR-004-contactless-infant-capture.md) | Contactless camera capture for infants, frames never stored | Proposed | Would supersede the camera alternative rejected in ADR-001, on acceptance |
| [ADR-005](../04-engineering/adr/ADR-005-on-device-voice-assistant.md) | An on-device voice assistant speaks the decision and never makes it | Accepted | none |
| [ADR-006](../04-engineering/adr/ADR-006-learned-quality-gate.md) | A learned gate refuses captures the rules cannot catch, above a rule floor | Accepted | none |

## Operational decisions

| ID | Decision | Rationale | Date | Owner |
|---|---|---|---|---|
| D-01 | Target the HealthTech track | The problem is respiratory triage; any other track label would be a poorer fit for the same build | 2026-12-14 | Project lead |
| D-02 | Android native, not cross-platform | Direct sensor access at 100 Hz, foreground service control and predictable thermal behaviour outweigh portability for a single-target build | 2026-12-14 | Android lead |
| D-03 | Validate against ICBHI 2017 rather than a private corpus | A public benchmark with a named split is checkable by an evaluator; a private corpus is not | 2026-12-14 | ML lead |
| D-04 | Use subject-wise splits | Random splits leak subjects across train and test and inflate results | 2026-12-14 | ML lead |
| D-05 | Report Bland-Altman limits of agreement, not correlation | Correlation hides bias, and bias is the failure that matters for a threshold decision | 2026-12-15 | ML lead |
| D-06 | Withdraw the beamforming claim | Physically unsupportable at phone aperture; keeping it would have cost more credibility than the point it won | 2026-12-15 | Android lead |
| D-07 | Remove all tuberculosis framing | No public tuberculosis-labelled corpus exists, so the claim would be unbacked | 2026-12-15 | Clinical advisor |
| D-08 | Reframe the quality gate as the core innovation | Measurement is published; abstention under uncertainty is what nobody has shipped for this use case | 2026-12-15 | Project lead |
| D-09 | Lead with accelerometer rate, not audio | Motion is robust to ambient noise and is the actual protocol threshold | 2026-12-15 | ML lead |
| D-10 | Support an optional wired chest microphone | A low-cost contact microphone improves coupling without changing the architecture; the phone remains the compute and the record | 2026-12-15 | Android lead |
| D-11 | Lead the impact case with childhood pneumonia burden | The decision SAANS performs is the IMCI childhood fast-breathing count, so the adult COPD and tuberculosis figures described a different population | 2026-12-15 | Project lead |
| D-12 | Withdraw the five-subject study claim from the Round 1 text | The study has not been run; stating it violated the evidence rule | 2026-12-15 | Project lead |
| D-13 | Remove rectification from the rate pipeline; detect cycles by zero crossings with hysteresis | A rectified envelope of a zero-mean breathing signal doubles the count | 2026-12-15 | ML lead |
| D-14 | Replace "It does not diagnose" with "never names a disease" in submission copy | The old line contains a term on the mechanical prohibited list and failed its own check | 2026-12-15 | Project lead |
| D-15 | Name competitors in the competitive landscape | Evaluators know Swaasa, Google Fit and the ARIDA devices; omitting them read as not knowing the market | 2026-12-15 | Project lead |
| D-16 | Make claim discipline executable, with a repository check and tested reference code | A rule that lives only in a document decays. A command that fails on a prohibited term, a broken link or a network permission cannot decay quietly | 2026-12-15 | Project lead |
| D-17 | The card states when the confidence band crosses the applied threshold | The point estimate still decides. Hiding an overlap between the band and the threshold would be a silent overclaim about a number that cannot separate refer from watch | 2026-12-15 | ML lead |

## Superseded

None. A decision that is replaced will appear here with a pointer to its replacement, and its ADR will carry a status of Superseded.
