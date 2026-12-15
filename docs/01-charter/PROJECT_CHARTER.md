# Project charter

| Field | Value |
|---|---|
| Document ID | SAANS-CHR-001 |
| Version | 1.1 |
| Status | Draft for submission |
| Owner | Project lead |
| Audience | Team, clinical advisor, evaluators |

## Purpose

SAANS exists to make one protocol decision measurable: whether a person with a respiratory complaint should be seen first today.

The product is a phone application that measures respiratory rate and flags abnormal breath sounds on the device, offline, and returns a referral decision. It is an aid to triage. It is not a diagnostic device, and the charter fails if the product drifts toward diagnosis.

## Why this problem

Three facts drive the choice.

1. The triage test already in use is a human ear and a stopwatch. Counting breaths over sixty seconds is unreliable between observers, and the decision threshold sits within a miscount of normal. [R]
2. Auscultation is a skill that is unevenly distributed, produces no artefact, and shows only moderate agreement between clinicians on whether a wheeze was heard. [R]
3. The burden falls on children, and the referral rule is already in place. The community-level decision for childhood pneumonia is the IMCI fast-breathing count, and UNICEF's ARIDA studies found that the workers who perform it preferred an automated counter to the manual timer [R]. The figures behind that sentence live in the [market and business case](../02-product/MARKET_AND_BUSINESS_CASE.md), because a number with two homes has two values.

We are not claiming to close that gap. We are claiming that a number which is currently estimated can be measured, recorded and compared.

## Scope

**In scope**

- Respiratory rate estimation from the phone accelerometer, with a confidence band.
- Wheeze and crackle classification from contact-coupled microphone audio, presented as advisory.
- A quality gate that refuses capture below a signal threshold, with a learned gate above the rule floor once study data exists.
- A referral card generated from protocol thresholds, in the worker's language, shown and spoken.
- An on-device voice assistant for hands-free control and grounded explanation, with no path to the referral decision.
- Local encrypted storage and next-visit comparison.
- A validation harness producing Bland-Altman and confusion-matrix outputs.

**Out of scope**

- Diagnosis, disease naming, or treatment recommendation.
- Cloud sync, accounts, or any server-side component.
- Continuous or overnight monitoring.
- Paediatric-specific calibration beyond the IMCI threshold bands.
- Regulatory submission for a medical device licence.

## Users

| User | Context | What they need from the product |
|---|---|---|
| Community health worker | Home visits and screening camps, own phone, own data plan, ninety seconds per patient | A decision, fast, that survives a noisy room and no connectivity |
| PHC clinician | Queue of forty, no time to re-examine everyone | A ranked list and a recording they can listen to in five seconds |
| Programme manager | District reporting | Counts, coverage and referral outcomes without new paperwork |

The worker is the primary user. Any feature that adds a step to her visit is rejected by default. See [users and journeys](../02-product/USERS_AND_JOURNEYS.md).

## Success criteria

| Criterion | Measure | Threshold | Status |
|---|---|---|---|
| Rate agreement | Bland-Altman 95 percent limits of agreement against two blinded manual counts | Within plus or minus 3 breaths per minute | [T] |
| Sound classification | Held-out sensitivity and specificity on ICBHI 2017, subject-wise split | Reported honestly with confidence intervals, no threshold gate | [T] |
| Capture reliability | Proportion of first-attempt captures rejected by the quality gate | Below 30 percent in a quiet room | [T] |
| Shift endurance | Battery consumed over 40 captures | Below 25 percent of a full charge | [T] |
| Claim discipline | `node tools/check.mjs` over prose and shipped copy, plus clinical review of the sentences a regular expression cannot judge | Zero prohibited terms, zero broken links, zero network permissions, and the threshold table matching the decision code | [V] on 2026-12-15, and re-run before every commit |

## Stop conditions

The project stops, or narrows, if any of the following becomes true.

- Rate agreement cannot be brought inside plus or minus 5 breaths per minute after two calibration attempts.
- No clinical advisor can be secured to review the protocol mapping and the claim boundary.
- A legal review determines that the referral output constitutes a regulated clinical decision in the target market.
- The quality gate rejects more than half of realistic first attempts, which would make the product unusable in its intended setting.

These are written down so that stopping is a decision rather than a mood.

## Constraints

| Constraint | Consequence |
|---|---|
| The finale build runs on a loaned handset the team has not used | First hour is a soak test, not development. See [finale build plan](../06-delivery/FINALE_BUILD_PLAN.md) |
| No network at the point of use | Every function must degrade to local |
| Health data is sensitive under Indian law | On-device processing is a requirement, not a preference. See [data and privacy](../04-engineering/DATA_AND_PRIVACY.md) |
| The event is filmed | The demo must be legible to a camera and must fail visibly rather than silently |
| Team of at most three | Roles are fixed and overlapping by necessity |

## Deliverables

| Deliverable | Definition of done |
|---|---|
| Specification set | This repository, complete and internally consistent |
| Validation harness | Reproducible script producing the two analysis outputs |
| Android prototype | Capture, inference, referral card, local record, on a physical device |
| Evidence pack | Filled results template with real numbers and stated limits |
| Submission | Round 1 text filed with the organiser, plus demo script |

## Approval and change control

Scope changes require the project lead and the clinical advisor. Changes to the claim boundary require the clinical advisor without exception. Architectural decisions are recorded as ADRs and are not edited after acceptance, only superseded. See [governance](../07-operations/GOVERNANCE_AND_RACI.md).
