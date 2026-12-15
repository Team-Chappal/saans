# Competitive landscape

| Field | Value |
|---|---|
| Document ID | SAANS-BIZ-002 |
| Version | 1.0 |
| Status | Draft |
| Owner | Project lead |
| Audience | Evaluators, investors |

## Summary

Every credible competitor either requires dedicated hardware, requires connectivity, or makes a diagnostic claim it cannot support in the field. SAANS occupies the gap between them: commodity hardware, no network, and a deliberately narrow claim.

## Categories, not companies

Competing with named startups is a losing frame for a new entrant. Competing with categories is useful, because categories have structural gaps.

| Category | What it does well | Structural gap SAANS exploits |
|---|---|---|
| Digital stethoscopes with classification | Better acoustic front end than any phone; regulatory clearances in some markets | Requires a device per worker, and a charging and logistics chain. Does not reach a worker who already owns a phone |
| Cough analysis platforms | Scale of data collection; some have real clinical partnerships | Cloud-dependent, and most market an aetiology claim that no public labelled corpus supports |
| Phone apps that estimate respiratory rate | Cheap, widely available, often camera or accelerometer based | Point measurement with no uncertainty statement, no protocol mapping, and no refusal behaviour |
| Clinical spirometers | Ground truth for obstruction | Capital cost, calibration, and a cooperative forced manoeuvre. Not a triage instrument |
| Pulse oximeters | Cheap, fast, widely adopted | Measures oxygenation after deterioration, not the breath count that triggers referral |
| Manual counting with a timer | Free, requires nothing | Observer-dependent, unrecorded, and the documented weak link in the protocol |

## Named comparables

Categories set the strategy. Evaluators still ask for names, so the nearest ones are listed here with what each would say about SAANS.

| Comparable | What it is | What it proves for SAANS | Where SAANS differs |
|---|---|---|---|
| UNICEF ARIDA devices (Philips ChARM, Masimo Rad-G) [R] | Dedicated automated breath counters trialled with frontline workers in Ethiopia and Nepal | The need is real and recognised by UNICEF; workers preferred an automated counter to the manual timer and said it raised their credibility | ARIDA needed a dedicated device per worker. SAANS runs on the phone the worker already carries, and refuses rather than guesses |
| Swaasa, Salcit Technologies, India [R] | AI cough analysis platform with published clinical studies | Indian buyers will procure AI respiratory tools | Swaasa analyses cough to assess disease risk. SAANS measures the breath count the protocol already uses, makes no disease claim, and has no network permission |
| Google Fit respiratory rate [R] | Consumer camera-based breathing rate on Android | Phone-based breathing rate is technically possible at consumer scale | Wellness feature for a seated adult measuring themselves. No protocol mapping, no refusal behaviour, no local language, not designed for a worker measuring a child |
| Smartphone inertial sensing research, for example Cinotti et al. 2025 [R] | Breathing rate from a phone's inertial sensors | The physical method is published | SAANS does not claim the method. It claims the abstention, the protocol arithmetic and the offline deployment |

## Where the real competition sits

The most serious competitor is not a product. It is the sentence: *the health worker can already count to forty.*

That sentence is true, and it is why the product must win on three things a stopwatch cannot do:

1. **Record.** A count leaves no artefact, so it cannot be compared, audited or taught.
2. **Refuse.** A human who is unsure still produces a number. The system does not.
3. **Order a queue.** A count answers a question about one patient. A list answers a question about forty.

## Honest weaknesses against incumbents

| Weakness | Severity | Response |
|---|---|---|
| Incumbents hold validation studies; we hold a protocol | High | Do not compete on validation claims. Compete on deployment context and publish our own limits of agreement openly |
| Incumbents have regulatory clearances | Medium | Keep the claim at triage aid; avoid the pathway entirely |
| Incumbents have distribution | High | Start with one named NGO or district, not a national claim |
| Our acoustic front end is a phone microphone | Medium | Contact coupling and an optional low-cost chest microphone; keep sound advisory |

## Differentiation that survives scrutiny

Three claims, each of which a competitor would find awkward to copy without changing their architecture:

- **No network permission in the manifest.** Verifiable, and impossible for a cloud platform to match without a rewrite.
- **Abstention as a first-class output.** Requires a calibrated quality gate, which requires a validation set most products never build.
- **Protocol arithmetic, not disease naming.** Removes the regulatory burden the rest of the category carries.
- **A voice assistant that cannot change the decision.** The worker hears the card and asks why in her own language, on a phone with no network permission, and the architecture has no path from the language model to the referral. See [ADR-005](../04-engineering/adr/ADR-005-on-device-voice-assistant.md).
- **A repository that checks its own claims.** `node tools/check.mjs` fails on a prohibited claim term, a broken link, a dash, or a network permission, and the reference decision layer and output verifier are tested rather than asserted. A competitor can copy the feature list. Copying the discipline means changing how they write.

## What we deliberately do not claim

- Superior auscultation to a dedicated device.
- Detection of any named disease.
- Field-validated accuracy.
- Replacement of a clinician's judgement.

Each of these is a claim a competitor can make more credibly than we can, and each would cost more credibility than it buys.
