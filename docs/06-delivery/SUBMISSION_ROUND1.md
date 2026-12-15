# Round 1 submission

| Field | Value |
|---|---|
| Document ID | SAANS-DEL-004 |
| Version | 1.2 |
| Status | Draft for filing |
| Owner | Project lead |
| Audience | Evaluators |

## Summary

Variant C is the default filing text. It leads with the burden the protocol decision actually serves (childhood pneumonia), names the mechanism, puts refusal at the centre, shows three on-device models and the phone's sensors at work, and ends on one boundary sentence. Every factual sentence traces to a source in [references](../08-appendix/REFERENCES.md) or to a file in this repository. Nothing is stated as measured that has not been measured.

## Filing checklist

| Item | Requirement | State |
|---|---|---|
| Track | HealthTech | Confirm on the form |
| Team | One to three members, all details accurate | Confirm |
| Length | Use the longest variant the form accepts | Confirm the form limit |
| Claims | Every sentence checked against [claims and boundaries](../03-clinical/CLAIMS_AND_BOUNDARIES.md) | Pending review |
| Prohibited terms absent | No term from the [prohibited list](../03-clinical/CLAIMS_AND_BOUNDARIES.md) appears in Variant C or D | `node tools/check.mjs` run on the final pasted text, plus the review record |
| Repository checks | `node tools/check.mjs` exits zero and `node --test reference/test/` passes | Both run on 2026-12-15 |
| Stage 0 trace | If recorded before filing, add the optional sentence below and attach the SVG plot | Pending, see [feasibility trace](../../research/feasibility-trace/README.md) |
| Repository link | Attach if the form permits; the specification is part of the feasibility case | Confirm |
| Deadline | 23:59 IST, 2026-12-15 | Binding |

## Before filing tonight

1. Record one stage 0 trace (about 20 minutes, phyphox plus `analyse_trace.mjs`). If it works, use the optional sentence. If it fails, file without it and say nothing about it.
2. Paste Variant C or D into this file if it changed, then run `node tools/check.mjs`. The check reads the file, so the file must be what you paste.
3. Paste Variant C or D into the form. Do not edit numbers in the form; edit this file, re-run the check, and re-paste.

## Variant A: short, about 30 words

> Health workers decide a child's pneumonia referral by counting breaths by hand. SAANS measures the count from the phone's motion sensor, refuses unreliable readings, and speaks the referral in Hindi. Fully offline.

## Variant B: about 90 words

> A community health worker decides whether a coughing child goes to the clinic today by counting breaths for a minute by hand. The count is never recorded and is easy to get wrong near the threshold.
>
> SAANS rests the phone on the chest for thirty seconds. The accelerometer measures breathing rate with its own error band, and the WHO threshold gives the referral. If the reading is unreliable, it refuses and says how to retry. The card is spoken in Hindi, hands-free.
>
> No network permission. Nothing leaves the phone.

## Variant C: about 230 words (default)

> Childhood pneumonia kills more than 725,000 children under five every year, and in 2019 India accounted for about 11 percent of those deaths. At community level the referral decision rests on one number: a breath count, taken by hand over sixty seconds, never recorded, and easy to miscount near the threshold. UNICEF's ARIDA trials found that frontline workers preferred an automated breath counter to the manual timer, but each counter was a dedicated device that had to be bought, issued and charged.
>
> SAANS puts the counter on the phone the worker already carries. She rests it on the child's chest for thirty seconds. The accelerometer measures breathing rate with a stated error band, and a fixed function applies the WHO IMCI threshold to produce a referral card: refer today, or watch.
>
> The core of the design is refusal. If the phone moved or the breathing signal is weak or irregular, SAANS refuses and says exactly how to retry. As study data grows, a learned quality model adds refusals the rules cannot catch. A confident wrong number is worse than no number.
>
> Her hands are busy, so the phone listens. Voice commands, the card spoken in Hindi, and an on-device language model that explains the decision using only the card and the protocol. A verifier blocks any sentence that changes a number or names a disease. Breath sounds add advisory wheeze and crackle flags.
>
> No network permission. Nothing leaves the phone. SAANS decides who is seen first and never names a disease.

**Optional sentence, only if the stage 0 trace was recorded before filing:**

> On a stock Android phone, a 30 second chest trace from one adult gave [x] breaths per minute against a manual count of [y]; one subject, one trace, with the plot attached.

## Variant D: extended, about 450 words

Add to Variant C:

> **Why the phone is the instrument.** The phone is the only device in the room that can sense chest motion, hear breath sounds, run on-device models, speak the local language and keep a record. Dedicated counters need procurement and charging; a spirometer costs in the order of forty thousand rupees and answers a different question. SAANS uses the accelerometer as the measuring sensor, the microphone for breath sounds and voice, the neural processor (where the handset has one) for the sound classifier, speech and the language model, and encrypted local storage for the next-visit comparison. A camera mode for infants who cannot keep a phone on the chest is specified, processing frames in memory without storing an image.
>
> **What is new.** Phone-based breathing rate is published, and consumer apps estimate it for adults measuring themselves. What has not shipped is a breath counter for a health worker measuring a child that states its own uncertainty, refuses unfit captures through rules and a learned gate, maps the number to the protocol threshold, and explains itself by voice without any path from the language model to the decision. The decision function, the refusal taxonomy and the output verifier are already written as tested reference code with the tables the phone will port, not as slides.
>
> **Evidence plan.** A signal pipeline reference implementation already passes synthetic tests from 12 to 55 breaths per minute within one breath per minute, and refuses at 8 when too few cycles fit the window. Next: a five-subject adult agreement study by 20 December, reported as Bland-Altman limits with n, then thirty subjects. Classifier results are reported on a subject-wise held-out split of ICBHI 2017 with the confusion matrix. Any statement about children waits for a paediatric study using an expert video panel as reference, the method used in the ARIDA trials.
>
> **Who pays.** State programmes and screening NGOs pay per worker per month, against one metric: children correctly prioritised per camp-day. No paid pilot exists yet. We are recruiting a clinical advisor from a primary health centre or nursing college to review every threshold and every spoken sentence.

## Axis mapping

| Axis | Where it is addressed | Sentence to check |
|---|---|---|
| Innovation 25 | Refusal through rules, then a learned gate as data grows; grounded voice explanation with no path to the decision; dedicated ARIDA counter moved onto the worker's own phone | "What has not shipped is a breath counter for a health worker measuring a child that states its own uncertainty" |
| Mobile relevance 25 | Accelerometer, microphone, neural processor, speech, local storage, camera mode; no network permission | "the only device in the room that can sense chest motion, hear breath sounds, run on-device models, speak the local language and keep a record" |
| Feasibility 25 | Deterministic rate path; tested reference decision layer, output verifier and agreement analysis; repository checks that fail on a broken claim; staged study; pre-agreed cut order; optional stage 0 trace | "already passes synthetic tests from 12 to 55 breaths per minute within one breath per minute" |
| Real-world impact 25 | Childhood pneumonia burden; UNICEF ARIDA demand evidence; existing protocol; payer and metric | "frontline workers preferred an automated breath counter to the manual timer" |

## Copy that must not appear

<!-- check:allow-prohibited -->
| Removed | Reason |
|---|---|
| "detects tuberculosis" | No public labelled corpus exists |
| "detects pneumonia" | Disease claim; SAANS measures the count the protocol uses |
| "AI stethoscope", "recording stethoscope" | Equivalence claim; and the phone's microphone does not sit against the chest when the phone lies flat |
| "clinically validated" | No clinical validation has been performed |
| "95 percent accurate" | No study supports any accuracy figure |
| "replaces the doctor" | Contradicts the boundary |
| "It does not diagnose" | Contains a term on the mechanical prohibited list; use "never names a disease" |
| "A preliminary agreement study on five subjects is reported" | The study has not been run. Withdrawn from version 1.0 |
<!-- check:end-allow-prohibited -->

## Pre-filing review record

| Review | Reviewer | Result |
|---|---|---|
| Claims review | Clinical advisor (seat open) | Pending. "On-device language model" and "learned quality model" are mechanism descriptions, flagged for advisor review |
| `node tools/check.mjs` on this file | Project lead | Run on 2026-12-15; the only hits are inside the marked quotation block above |
| Consistency with results template | ML lead | No measured figure is quoted. The synthetic test result is recorded in [feasibility trace](../../research/feasibility-trace/README.md) |
| Source check | Project lead | 725,000 (REF-17), 11 percent (REF-24, secondary), ARIDA preference (REF-18) |
