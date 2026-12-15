# Refusal taxonomy

| Field | Value |
|---|---|
| Document ID | SAANS-DSN-002 |
| Version | 1.0 |
| Status | Draft, awaiting clinical advisor review of the wording |
| Owner | Android lead |
| Audience | Android lead, ML lead, clinical advisor, localisation |

## Purpose

The [architecture](../docs/04-engineering/ARCHITECTURE.md) makes the quality gate own a refusal taxonomy, the [signal processing specification](../docs/04-engineering/SIGNAL_PROCESSING_SPEC.md) names the intent of each refusal message, and the [users and journeys](../docs/02-product/USERS_AND_JOURNEYS.md) document requires the refusal path to read as a retry. This is the single home for the codes, the wording, the retry behaviour and the recorded fields. If a string appears in two places, one of them will be wrong after the first translation.

This document is a specification, not a measurement. It contains no result and supports no clinical claim.

## Two different outcomes, and why the difference matters

A **refusal** means no number is produced. The rate is not available, and the product says so.
A **downgrade** means the rate is produced and one or more advisory outputs are not. The card states what is missing.

Conflating them is the failure this document exists to prevent. A downgrade presented as a refusal throws away a usable measurement. A refusal presented as a downgrade is a number produced from noise, which [ADR-002](../docs/04-engineering/adr/ADR-002-abstention-as-core-design.md) forbids.

## Refusal codes

Codes are stable identifiers. They are never renumbered, because they appear in logs, tests and interface resources. A retired code stays in the table with a retired marker rather than disappearing.

| Code | Trigger | Source string, English | Retry action | Recorded fields |
|---|---|---|---|---|
| REF-DURATION | Samples received short of the expected window, or capture stopped | "The recording stopped early. Hold the phone still and start again." | Start a new capture | code, samples received, samples expected, capture mode |
| REF-MOTION | Variance of the high-passed signal above the artefact threshold | "The phone moved. Keep it still on the breastbone and try once more." | Reposition, start again | code, motion RMS, band RMS, capture mode |
| REF-ENERGY | Respiratory-band energy below the floor | "Not enough movement was felt. Check the phone is flat on the breastbone and try again." | Reposition, start again | code, band RMS, axis stability, capture mode |
| REF-PERIODICITY | Ratio of band energy to total energy below the threshold | "The breathing pattern was unclear. Try once more, and keep the child calm." | Start again | code, periodicity ratio, cycles found, capture mode |
| REF-LEARNED | Learned gate probability below its operating point, on a capture the rules accepted | "This reading does not look reliable. Hold still and try once more." | Start again | code, gate version, probability, operating point, rule statistics |
| REF-SENSOR | Accelerometer or microphone unavailable, permission revoked, or capability check failed | "This phone's sensor is not available. Use the manual count." | None. Degrade to manual count | code, sensor name, platform status, capture mode |
| REF-SPEECH | Command not recognised, or confidence below the floor | Not spoken. The on-screen button is shown | Show the button, never act | code, confidence, language, command hypothesis |
| REF-VERIFIER | A generated sentence failed the output verifier | Not shown. The fixed template is spoken instead | Speak template | code, verifier reason, model version |

REF-DURATION, REF-MOTION, REF-ENERGY and REF-PERIODICITY are the four mandatory rule checks in the signal specification. REF-LEARNED sits above them and can only add refusals, never remove one. REF-SENSOR and REF-SPEECH are not measurement refusals; they are capability and interaction failures, and they are in this table because they use the same logging path.

## Downgrades

| Code | Trigger | Source string, English | What is still produced | Recorded fields |
|---|---|---|---|---|
| DG-AUDIO | Poor acoustic contact, or microphone blocked | "Breath sounds were not recorded. The rate is still available." | Rate and referral card. Sound flags suppressed | code, contact score, spectral flatness |
| DG-AMBIENT | Background noise above the acoustic threshold | "Too much background noise for breath sounds. The rate is still available." | Rate and referral card, advisory-only mode | code, noise floor estimate, capture mode |
| DG-CARDIAC | Cardiac leak ratio above its ceiling | Not spoken. The confidence band widens | Rate with a wider band | code, cardiac leak ratio |
| DG-THERMAL | Platform thermal status change during a session | "The phone is warm. Sound flags are paused." | Rate and referral card | code, thermal status, frame time |
| DG-LEARNED-OFF | Learned gate not trained or disabled | Not spoken. The interface names the gate that decided | Rate from rules alone | code, gate version, model state |

A downgrade never removes the rate. If the rate itself cannot be produced, the outcome is a refusal, not a downgrade.

## Retry and fallback rules

1. Every refusal offers one immediate retry with the specific correction named in the string.
2. Two consecutive refusals, of any codes, hand the task back to the manual count with the protocol's full-minute timer. The count is the fallback because the worker is already competent at it and the protocol already requires it.
3. The retry path never loops. After the fallback, the capture screen offers a new capture, not another automatic attempt.
4. A refusal is spoken as well as shown, because the worker's hands are occupied.
5. A downgrade is stated once, on the card, and is not repeated as a warning banner.

## Wording rules

- The refusal state never contains the word *error*, *failed*, *invalid* or *bad*. It states what happened and what to do next.
- The string names the physical cause when the gate knows it. "The phone moved" is actionable. "Try again" is not.
- The string never states a number, because a number in a refusal is read as a result.
- The string never blames the patient or the caregiver.
- The string never names a disease, and never reassures. "It is probably nothing" is a claim the product cannot make.
- The string is a source, not a translation. Every language ships after review by a native speaker and the clinical advisor, and machine translation is never the shipped text.

## Interface contract

Each code maps to a stable resource pair, for example `refusal_motion_title` and `refusal_motion_action`, and to one spoken string. The interface requirements that govern the screen are in the [PRD](../docs/02-product/PRD.md): one primary action reachable one handed, no typing, no report styling, and the decision visually dominant wherever a number exists.

A refusal screen shows the cause, the one action, a retry control and, after the first refusal, the manual count option. It does not show a greyed number, a placeholder rate, or a spinner that implies the number is coming.

## What has to be tested

| Test | Method | Pass condition |
|---|---|---|
| Every code reaches its string | Table-driven test over the code list | No code falls through to a generic message |
| Refusal comprehension | Trigger each refusal, ask the worker what happened | Describes it as a retry, not a failure |
| Fallback never loops | Inject two consecutive refusals | Manual count appears, no third automatic attempt |
| Downgrade keeps the rate | Inject poor contact and ambient noise | Rate present, flags suppressed, card states the downgrade |
| No number in a refusal | String scan and spoken output check | No digit appears in any refusal string |

The string scan is part of the [test and validation plan](../docs/04-engineering/TEST_AND_VALIDATION_PLAN.md) as FR-04 and FR-07. The wording itself needs clinical advisor sign-off before it is translated, because a refusal string is clinical copy even when it contains no clinical claim.
