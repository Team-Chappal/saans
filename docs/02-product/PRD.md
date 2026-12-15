# Product requirements

| Field | Value |
|---|---|
| Document ID | SAANS-PRD-001 |
| Version | 1.1 |
| Status | Draft |
| Owner | Project lead |
| Audience | Android lead, ML lead, clinical advisor |

## Product statement

SAANS measures respiratory rate and flags abnormal breath sounds on a phone, offline, and returns a referral decision for a community health worker. It prioritises who is seen first. It never names a disease.

## Functional requirements

| ID | Requirement | Acceptance criterion | Priority |
|---|---|---|---|
| FR-01 | Capture chest motion for a fixed 30 second window with the phone resting on the sternum | Accelerometer sampled at 100 Hz for 30 seconds, gaps under 1 percent, capture abortable at any time | Must |
| FR-02 | Estimate respiratory rate from the motion signal | Rate returned in breaths per minute with a confidence band and a capture-quality score | Must |
| FR-03 | Capture breath sounds from a contact-coupled microphone | 16 kHz mono capture, 15 second window, simultaneous with FR-01 where the device permits | Must |
| FR-04 | Reject unusable captures | A capture below the quality threshold returns a refusal and a retry instruction, never a number | Must |
| FR-05 | Classify wheeze and crackle | Advisory flags with per-class confidence, clearly labelled advisory in the interface | Should |
| FR-06 | Generate a referral decision | Decision computed from protocol thresholds; the reasoning is visible in one tap; the card states when the confidence band crosses the applied threshold | Must |
| FR-07 | Present output in the worker's language | At least two languages at launch, with the referral instruction in plain language | Must |
| FR-08 | Store a local record | Capture, outputs, timestamp and a pseudonymous identifier, encrypted at rest | Must |
| FR-09 | Compare with the previous visit | Prior reading displayed beside the current one when a record exists | Should |
| FR-10 | Operate with no network | All of FR-01 to FR-09 complete with the radio disabled | Must |
| FR-11 | Export a session summary | A single offline view listing patients seen and referrals issued, without generating paperwork by default | Could |
| FR-12 | Log model and capture metadata | Model version, signal statistics and refusal reason recorded per capture for audit | Must |
| FR-13 | Hands-free voice control | Start, stop, repeat, next patient and explain recognised on the device in at least two languages, with the radio disabled. See [ADR-005](../04-engineering/adr/ADR-005-on-device-voice-assistant.md) | Must |
| FR-14 | Spoken referral card | The card is read aloud from clinician-approved templates in the worker's language within 1 second of the decision screen appearing | Must |
| FR-15 | Grounded explanation | On "explain", an on-device language model answers from the card, the threshold table and the approved claims only. Every sentence passes the output verifier, or the fixed template is spoken instead | Should |
| FR-16 | Learned quality gate | A learned model may refuse a capture the rules accepted, never the reverse. Ships disabled until trained on study data. See [ADR-006](../04-engineering/adr/ADR-006-learned-quality-gate.md) | Should |
| FR-17 | Contactless infant capture | Camera optical-flow rate for children who cannot tolerate the phone on the chest, with no frame stored. Conditional on acceptance of [ADR-004](../04-engineering/adr/ADR-004-contactless-infant-capture.md) | Could |

## Non-functional requirements

| ID | Requirement | Target | Verification |
|---|---|---|---|
| NFR-01 | Inference latency | Under 2 seconds per capture on target hardware | Instrumented timing, p50 and p95 |
| NFR-02 | Battery | Under 25 percent consumed over 40 captures in one shift | Device soak with battery logging |
| NFR-03 | Thermal stability | No thermal status change during a 30 minute soak at true duty cycle | Soak script, thermal status log |
| NFR-04 | Cold start | Under 3 seconds to ready state | Instrumented launch timing |
| NFR-05 | Storage per capture | Under 2 MB | Measured record size |
| NFR-06 | Accessibility | Works on a 6 inch screen in direct sunlight, minimum touch target 48 dp | Manual review |
| NFR-07 | Resilience | No crash across a 200 capture soak | Automated soak harness |
| NFR-08 | Privacy | No network permission requested in the shipped manifest | Manifest review |
| NFR-09 | Assistant latency | First spoken word of an explanation under 2 seconds after "explain" on target hardware | Instrumented timing, p50 and p95 |
| NFR-10 | Model footprint | All on-device models together under 1.5 GB of storage and loaded only when needed | Measured artefact sizes and memory trace |
| NFR-11 | Verifier safety | Zero prohibited terms and zero number or action mismatches spoken across the adversarial prompt suite | Automated suite, every model change |

NFR-08 is unusual and deliberate: the absence of the network permission is a verifiable statement of the design constraint, not a policy promise.

## Interface requirements

- One primary screen: capture, with placement guidance.
- One decision screen: rate, band, referral instruction, advisory sound flags visually subordinate.
- One record screen: history for this patient, and nothing that resembles a report.
- Advisory flags must be visually distinguishable from the rate at all times. A worker must never confuse an advisory flag with a protocol decision.
- When the confidence band crosses the applied threshold, the card says so. In that case the number cannot separate refer from watch, and hiding that overlap would be a silent overclaim. The decision still follows the point estimate; the band is reported, not acted on.

## Out of scope

Diagnosis, disease naming, treatment advice, cloud sync, accounts, continuous monitoring, paediatric calibration beyond IMCI bands, and any output that a clinician must legally countersign.

## Traceability

Each requirement maps to a test in [test and validation plan](../04-engineering/TEST_AND_VALIDATION_PLAN.md). A requirement with no test is a requirement that will be assumed to work, which is how products ship broken.

## Open questions

| ID | Question | Blocks | Owner |
|---|---|---|---|
| Q-01 | Does simultaneous motion and audio capture degrade either signal on the target device? | FR-03 | Android lead |
| Q-02 | What is the minimum viable second language for launch? | FR-07 | Project lead |
| Q-03 | Does the referral output constitute a regulated clinical decision in the target market? | FR-06 | Clinical advisor |
| Q-04 | Which on-device language model fits the 1.5 GB budget and answers in Hindi with acceptable quality? | FR-15 | ML lead |
| Q-05 | Does camera optical flow reach the ADR-004 acceptance condition on the event-class handset? | FR-17 | Android lead |
