# Finale build plan

| Field | Value |
|---|---|
| Document ID | SAANS-DEL-002 |
| Version | 1.0 |
| Status | Draft |
| Owner | Android lead |
| Audience | Team |

## Summary

Thirty hours, three people, one unfamiliar handset. The plan spends the first hour measuring the device rather than writing code, keeps the audio path optional so a failure cannot block the decision path, and records a backup demo at hour 21 rather than discovering the need at hour 29.

## Assumption to verify at check-in

The handset is pre-release and has not been used by the team. Every hour estimate below is contingent on the soak result. If the device throttles earlier than expected, the audio path is cut at hour 12, not at hour 27.

## Hour by hour

| Block | Hours | Objective | Exit condition |
|---|---|---|---|
| Check-in | 0 to 1 | Collect device, read the handover terms, confirm the build freeze time | Freeze time written on the wall |
| Soak | 1 to 1.5 | Thirty minutes at true duty cycle: capture every 45 s, log thermal status, battery, memory, latency | Written headroom figure; live work capped at half of it |
| Environment | 1.5 to 3 | Toolchain, adb authorisation, install a trivial build, confirm sensor availability | App launches and reads both sensors |
| Capture | 3 to 7 | Thirty second capture, foreground service, abort path, raw buffer dump | Capture runs five times without a gap |
| Rate pipeline | 7 to 11 | Filters, cycle detection, rate and band, port from the validated implementation | Known-rate synthetic signal reproduced within 1 breath per minute on device |
| Gate and refusal | 11 to 14 | Four checks, refusal taxonomy, retry path, manual count fallback | Ten injected artefacts each produce the intended refusal |
| Integration checkpoint | 14 | Decide whether the audio path continues | Go or no-go recorded with the reason |
| Classifier | 14 to 17 | int8 model load, parity check, advisory flags on the card | Parity within tolerance; inference inside budget |
| Voice assistant | 17 to 20 | Command recogniser, spoken card templates, language model with output verifier, accelerator chosen by measurement | Card spoken in two languages; adversarial suite passes; explanation under 2 s to first word |
| Card and language | 20 to 21 | Referral card, hierarchy, two languages, one-metre legibility check | A stranger reads the instruction correctly at one metre |
| Backup demo | 21 to 22 | Screen recording of the full flow plus a spoken narration, on the final build | File exists offline, playable locally |
| Mentor round one | As scheduled | Show the number and the refusal, not the architecture | Feedback written down, one change selected |
| Hardening | 22 to 26 | Fault injection results, storage, thermal behaviour, re-run of the soak | No crash across the injected suite |
| Pitch rehearsal | 26 to 27.5 | Two full runs, timed, with the failure lines | Under the time limit twice |
| Rest | 27.5 to 29 | Sleep in shifts. One person awake at all times | Nobody presents on zero sleep |
| Freeze and pitch | 29 to 30 | Final commit, repository locked, device records captured, pitch | Freeze confirmed |

## Role split

| Window | Android lead | ML lead | Project lead |
|---|---|---|---|
| 0 to 14 | Capture, gate, service | Rate pipeline, synthetic tests | Protocol table, localisation strings, claim check |
| 14 to 22 | Classifier and voice assistant integration | Parity, advisory thresholds, verifier suite, accelerator timing | Card design, legibility test, backup video |
| 22 to 27 | Hardening | Study numbers into the results template | Pitch, Q&A preparation |
| 27 to 30 | Rest shift two | Rest shift one | Awake for the pitch |

Two people must never be asleep at the same time, because the mentors walk the floor unannounced.

## Cut order

When behind, cut in this order. The list is written in advance so that the decision is not made by exhaustion.

1. Second language.
2. Language model explanation (keep the spoken card templates and voice commands).
3. Previous-visit comparison.
4. Advisory sound flags entirely, keeping the rate path.
5. Session summary.
6. Nothing else. The rate path, the refusal path, the card and the spoken card are the product.

The voice assistant is built on a version that already runs on the prototype phone before the finale. The finale work is porting and profiling on the iQOO 16, not first integration.

## Freeze discipline

- The freeze time is announced at the venue and is written on the wall at hour one.
- The final commit is pushed thirty minutes before the announced time, not at it.
- Screenshots of the build hash and the commit are taken before the freeze, because after the freeze nobody remembers when the last change landed.
- No post-freeze edits. A one-line fix after the freeze costs more than the bug.

## What the judges see, and when

| Moment | What is on screen |
|---|---|
| Mentor walk one | The refusal path. It is the most persuasive thirty seconds in the product |
| Mentor walk two | The number, with its band, and the card |
| Final pitch | The full flow, airplane mode visible, then the backup video if needed |

## Anti-patterns during the build

- Building the card before the pipeline, which produces a beautiful demo of nothing.
- Tuning thresholds on the day, which invalidates every number collected earlier.
- Adding a feature after hour 24. The cut list is one-directional for a reason.
- Explaining the architecture to a mentor who asked what the patient sees.
