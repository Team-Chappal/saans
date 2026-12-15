# ADR-005: An on-device voice assistant speaks the decision and never makes it

## Status

Accepted

## Date

2026-12-15

## Context

During a capture the health worker has one hand on the phone and often the other on a child. She cannot tap a screen. Many workers read the local language more comfortably than English, and some read neither comfortably. The [users and journeys](../../02-product/USERS_AND_JOURNEYS.md) document already requires that no screen needs typing.

The event this build is entered in scores the use of on-device AI and of the phone itself. A design that uses the handset's neural processor only for one small classifier leaves that capability unused, even though the worker has a real need it can serve.

The constraint from [ADR-001](ADR-001-imu-primary-audio-advisory.md) and the [protocol alignment](../../03-clinical/PROTOCOL_ALIGNMENT.md) document stands: the referral decision is computed by one deterministic function from the rate alone. Nothing in this ADR changes that function.

## Decision

SAANS includes an on-device voice assistant with three jobs, and only these three:

1. **Hands-free control.** On-device speech recognition accepts a closed command set in the worker's language: start, stop, repeat, next patient, explain.
2. **Spoken card.** The referral card is read aloud in the worker's language from clinician-approved templates, so the worker hears the instruction while her hands are busy.
3. **Grounded explanation.** When the worker says "explain", a small quantised language model running on the phone answers her question using only three inputs: the structured card for this capture, the protocol threshold table, and the approved claims list. It explains why the card says what it says and which danger signs to check by hand.

Every generated sentence passes an output verifier before it is spoken. The verifier rejects the sentence and falls back to the fixed template if the sentence:

- contains any term on the prohibited list in [claims and boundaries](../../03-clinical/CLAIMS_AND_BOUNDARIES.md);
- names a number that differs from the structured card;
- states a referral action that differs from the decision function's output;
- names any disease or treatment.

The assistant has no network path, consistent with [ADR-003](ADR-003-on-device-only.md). It loads only after a capture has finished, so it never competes with sensor sampling for the processor.

## Alternatives considered

### Fixed templates only, no language model

- Pros: no generation risk; smallest artefact; simplest review.
- Cons: answers only the questions someone anticipated. A worker who asks "why refer if the child is eating?" gets nothing.
- Retained as the fallback for every generated sentence and as the only path for the spoken card itself. Rejected as the whole design, because it cannot answer the questions workers actually ask.

### Cloud language model

- Pros: larger models, better language coverage.
- Cons: requires a network permission, which voids ADR-003; fails in exactly the places SAANS is used.
- Rejected.

### Let the language model compute or adjust the referral

- Pros: one component instead of two.
- Cons: makes the protocol decision depend on a generative model whose behaviour cannot be exhaustively tested. Directly contradicts ADR-001.
- Rejected, permanently. Any future proposal of this kind requires a superseding ADR and clinical advisor sign-off.

## Consequences

- The app gains two model artefacts: a speech recogniser and a language model, quantised to 4 bit or 8 bit. Storage and cold start budgets in the [architecture](../ARCHITECTURE.md) are updated to match, and the model size is a measured figure, not an assumption.
- The language model is the largest thermal load in the app. It runs on demand only, with a capped output length, and it is the second item in the finale cut order after the second language.
- The output verifier becomes a release blocker, tested in the [test and validation plan](../TEST_AND_VALIDATION_PLAN.md) with an adversarial prompt suite.
- Spoken card templates in each language need clinical advisor approval, like any other user-facing clinical wording.
- The worker's spoken audio is processed in memory and never stored. Breath audio storage rules in [data and privacy](../DATA_AND_PRIVACY.md) are unchanged.
