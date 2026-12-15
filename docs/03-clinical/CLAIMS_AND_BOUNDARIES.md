# Claims and boundaries

| Field | Value |
|---|---|
| Document ID | SAANS-CLN-002 |
| Version | 1.1 |
| Status | Binding |
| Owner | Clinical advisor (seat pending) |
| Audience | Everyone who writes, films or presents anything about SAANS |

> [!WARNING]
> This document is binding on all copy, code strings, slides, demo scripts, social posts and submissions. A statement that violates it is not a stylistic preference. It is a defect, and it is corrected before publication.

## The one-sentence boundary

SAANS prioritises who is seen first. It never names a disease.

The earlier version of this line used a verb that appears on the prohibited list below. It was rewritten on 2026-12-15, and the change is recorded as D-14 in the [decision log](../01-charter/DECISION_LOG.md) rather than quietly corrected.

## Approved claims

Each of these has been checked against what the repository can actually demonstrate.

| Claim | Why it is safe | Evidence status |
|---|---|---|
| "Measures respiratory rate on the device" | It is a measurement, and the method is described | [T] pending validation |
| "Runs entirely offline, with no network permission" | Verifiable in the manifest | [V] on implementation |
| "Refuses to answer when the capture is unusable" | Design property, demonstrable live | [V] on implementation |
| "Records the examination so it can be compared next visit" | Describes storage, not inference | [V] on implementation |
| "Maps the result to the protocol threshold used in the field" | Protocol arithmetic, publicly documented | [R] |
| "Flags abnormal breath sounds for a clinician to review" | Advisory, explicitly subordinate | [T] pending validation |
| "States its own confidence and its own error" | Reporting commitment | [V] if results template is filled |

## Prohibited claims

| Never write | Why | Write instead |
|---|---|---|
| diagnose, detects, diagnoses | Implies a regulated function the product does not perform | flags, measures, prioritises |
| screens for tuberculosis | No public tuberculosis-labelled corpus exists, so no such capability can be supported | Nothing. SAANS makes no tuberculosis claim |
| detects pneumonia | Same problem, plus a specificity claim we cannot make | measures the breath count that the protocol uses |
| stethoscope-grade, clinical-grade, hospital-grade | Makes an equivalence claim against a device we have not benchmarked | contact-coupled microphone |
| AI-powered, intelligent, smart | Describes the marketing, not the mechanism | on-device inference |
| replaces the clinician | Directly contradicts the boundary | gives the clinician a ranked queue |
| proven, validated, accurate (unqualified) | Unqualified accuracy claims require a completed study | reported limits of agreement, with n |
| 95 percent accurate | A number with no study behind it | the measured limits of agreement |

## Rewrites in practice

| Draft | Problem | Corrected |
|---|---|---|
| "SAANS detects respiratory disease from a cough" | Disease claim, method claim, both unsupported | "SAANS measures respiratory rate and flags abnormal breath sounds for review" |
| "AI stethoscope that diagnoses in seconds" | Two prohibited constructions | "A phone that measures the breath count and returns a referral decision" |
| "Clinically validated on 920 recordings" | The corpus has 920 recordings; our model has not been validated on them yet | "Trained and evaluated on the ICBHI 2017 corpus, with results reported in the results template" |
| "Works on any phone" | Untested across vendors | "Designed for Android handsets with an accelerometer and microphone, tested on [list]" |
| "Saves lives" | Outcome claim with no evidence | "Shortens the time to a referral decision" |

## How the boundary is enforced

1. Every artefact is reviewed against this document before publication. The reviewer is named in the [RACI](../07-operations/GOVERNANCE_AND_RACI.md).
2. The machine-checkable subset is enforced by `node tools/check.mjs`, which exits non-zero on any hit outside a document that exists to name the terms, or outside a block marked as a quotation. The command runs before every commit and is part of the definition of done.
3. The demo script and the submission text are reviewed separately, because they are written under time pressure and are the two artefacts most likely to drift. They are also checked strictly by the command above, not exempted from it.
4. A claim that is not in the approved table requires clinical advisor approval, in writing, before it appears anywhere.

## What the machine can check, and what it cannot

The command checks the verb forms, the grade comparisons, the marketing constructions and the unsourced accuracy phrase. That is the part a regular expression can decide without a reader.

It cannot check an unqualified *validated*, *accurate* or *proven*, because a rule cannot tell "reported limits of agreement with n" from an accuracy claim. Those three words remain review items, and the review is recorded in the [submission checklist](../06-delivery/SUBMISSION_ROUND1.md).

A passing command is therefore necessary and not sufficient. The claim review still happens, and the reviewer still signs.

## Escalation

If a reviewer and an author disagree about whether a phrase is a claim, the stricter reading wins until the clinical advisor rules. This asymmetry is deliberate: the cost of being too cautious is a weaker pitch, and the cost of being too loose is harm to a patient and a destroyed reputation.

## The phrasing that ends arguments

When a judge, mentor or investor asks what the product does, the answer that never needs correction is:

> "It measures the breath count that the protocol already uses, records it, and refuses to answer when it cannot measure it well. It tells a health worker who to see first. It does not tell anyone what disease they have."
