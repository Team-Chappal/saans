# Protocol alignment

| Field | Value |
|---|---|
| Document ID | SAANS-CLN-003 |
| Version | 1.0 |
| Status | Draft, awaiting clinical advisor review |
| Owner | Clinical advisor (seat pending) |
| Audience | Clinical advisor, product, programme buyers |

## Why alignment is the product strategy

A tool that requires a new behaviour competes with a health worker's finite attention. A tool that fills in a step she is already required to perform competes with nothing.

Every decision threshold in SAANS is copied from a protocol already in use in the field. The application performs arithmetic that a human is already supposed to do, and it does not introduce a new decision point.

## Childhood illness protocol (IMCI)

| Age band | Fast breathing threshold | Referral action |
|---|---|---|
| 2 to 12 months | 50 breaths per minute or more | Refer, classify as pneumonia or severe pneumonia depending on accompanying signs |
| 12 to 59 months | 40 breaths per minute or more | Refer, same classification logic |
| Under 2 months | 60 breaths per minute or more | Refer urgently; young infant signs dominate |

Additional signs that override a normal rate, and which the application surfaces but does not evaluate:

- Chest indrawing.
- Unable to drink or breastfeed.
- Convulsions.
- Lethargy or unconsciousness.

SAANS does not assess any of these. The referral card prompts the worker to check them, because a rate below threshold with chest indrawing is still a referral. This is the single most important safety rule in the product: **the rate never overrides a danger sign.**

## Early warning scoring

For adult contexts, respiratory rate is scored in standard early warning systems. The bands below are typical and are included to show that the output maps to a scoring construct the buyer already uses.

| Rate (breaths per minute) | Typical score contribution |
|---|---|
| 8 or fewer | 3 |
| 9 to 11 | 1 |
| 12 to 20 | 0 |
| 21 to 24 | 2 |
| 25 or more | 3 |

The exact bands in any given system differ, and the application must display the threshold it applied rather than implying a universal scale.

This table is context, not a SAANS decision threshold. The product's referral decision is the IMCI one. In an adult context SAANS reports the rate and the score band it falls in, and the protocol in use decides. The reference decision function refuses any age band it has no copied threshold for, which is why adult mode is presentation only and not a second decision.

## Decision matrix

| Rate vs threshold | Advisory sound flags | Referral card output |
|---|---|---|
| Below threshold | None | Watch. Re-check if the worker observes any danger sign |
| Below threshold | Present | Watch, with a note for the clinician at the next contact |
| At or above threshold | None | Refer today |
| At or above threshold | Present | Refer today, with the note attached |
| Capture refused | Not applicable | Manual count prompt with a timer |

Advisory flags never change the referral decision. They annotate it. This is enforced in the interface by visual hierarchy, and in code by a single function that computes the decision from rate alone.

## What the worker does differently

Nothing new. She counts, as she was already required to count. The difference is that the count is produced by an instrument, recorded, and comparable.

## What the clinician does differently

She receives a ranked queue rather than an unordered list, and she can listen to a recording in five seconds instead of asking for a repeat description.

## What the programme does differently

It gets referral counts without adding a reporting step.

## Review obligation

Every row in this document is checked against the current national protocol at the time of deployment, because protocols are revised and a copied threshold that has moved is worse than no threshold at all. The clinical advisor signs the table, not the paragraph around it.
