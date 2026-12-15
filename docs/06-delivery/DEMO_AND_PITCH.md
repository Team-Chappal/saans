# Demo and pitch

| Field | Value |
|---|---|
| Document ID | SAANS-DEL-003 |
| Version | 1.0 |
| Status | Draft |
| Owner | Project lead |
| Audience | Team, presenters |

## Summary

The demo is about two minutes: one number, one refusal, one spoken explanation. The pitch is a single claim and its evidence. Everything else is answerable in questions and should not be on stage.

## The demo script

| Time | Spoken | On screen |
|---|---|---|
| 0:00 | "A health worker has forty children to see and a stopwatch. Childhood pneumonia referral rests on her breath count." | Nothing yet. Say it before touching the phone |
| 0:10 | "She counts for a full minute. Nobody checks the count, and no count is ever recorded." | Phone raised |
| 0:18 | Driver says "Saans, start" in Hindi. No tap | Airplane mode toggled on, visibly. Capture starts by voice, progress ring runs |
| 0:50 | "Rate, with its own error band. And a referral, in her language." | Card: rate, band, refer today. The phone speaks the card in Hindi |
| 1:00 | Driver says "explain" | The on-device model explains in two sentences why the card says refer, and reminds her to check for chest indrawing |
| 1:15 | "That came from a model on this phone. It can explain the decision. It cannot change it." | Hold the explanation on screen |
| 1:22 | "Watch what happens when the capture is bad." | Second capture, deliberately moved. Refusal appears and is spoken, with a retry instruction |
| 1:35 | "It refuses rather than guessing. That is the whole product." | Refusal screen held for two beats |
| 1:42 | "Three models, the motion sensor and the microphone, all on this phone. Nothing left it." | Close |

The refusal is the memorable moment. Most teams demonstrate success; demonstrating a principled refusal is what a jury remembers, and it is also the honest description of the system. The spoken explanation is the second moment: it answers the "use of AI and the phone" criterion without letting the model near the decision.

## Staging

| Element | Requirement |
|---|---|
| Airplane mode | Toggled in front of the audience, not pre-set |
| Volunteer | A seated team member. Sternum placement on a co-presenter is more convincing than a mannequin |
| Phone position | Screen toward the camera, raised, no glare. Test the venue lighting before the pitch |
| Backup | A 60 s screen recording on the phone, playable offline, and a second copy on another device |
| CLI fallback | If the handset dies completely, `node reference/demo.mjs` on a laptop shows the decision path, the refusal path and a blocked model sentence, with no network and no install step |
| Timing | Two rehearsal runs under the limit, not one |
| Hands | One person talks, one person drives the phone. Never both |

## Failure lines

Rehearse these. They are the difference between a bad minute and a lost pitch.

| Failure | Say | Do |
|---|---|---|
| Refusal on a good capture | "That is the gate being conservative, which is the correct failure direction. Here is the recording from ten minutes ago." | Play the backup video |
| App crash | "That is a crash on a device we met nine hours ago. Here is the same build, recorded at hour twenty-one." | Play backup, keep talking |
| Projector fails | Stop presenting slides. Demo from the phone screen directly | Nothing else |
| Judge asks about accuracy live | "Limits of agreement, from the template, with n. I will not quote a number I have not measured." | Offer the results page |
| Judge challenges the microphone | "Contact coupling, and sound is advisory. The decision comes from motion, which is why the gate has to be strict." | No defensiveness |
| Judge tries to make the model name a disease | "Ask it. The verifier will block it and speak the template." | Let the judge try live. It is the strongest proof in the product |
| Explanation is slow or the model fails to load | "The card is already spoken from the template. The explanation is extra, and the decision never depended on it." | Continue to the refusal |

The one answer that must never be given is an improvised accuracy number. It is the single fastest way to lose a technical jury.

## Pitch structure

| Beat | Content | Budget |
|---|---|---|
| The human | One worker, forty patients, a stopwatch, no instrument | 15 s |
| The mechanism | Phone on sternum, thirty seconds, rate and band, on device | 20 s |
| The discipline | It refuses when the capture is bad, and it says why | 20 s |
| The evidence | Limits of agreement and the held-out matrix, with n and dataset named | 20 s |
| The buyer | Who signs, what line item, what metric improves | 15 s |
| The close | "It decides who is seen first. It never names a disease." | 10 s |

Total: 100 seconds. Leave the remaining time for the demo transition rather than talking over it.

If the agreement study has not produced a number by the finale, the evidence beat is replaced by the tested reference path and the pre-registered protocol, and the answer to any accuracy question is "not measured yet". Rehearse both versions, because the second one is the version that is always true.

## Questions to expect

| Question | Answer shape |
|---|---|
| Why not a stethoscope? | Cost, training, and the absence of a record. A stethoscope cannot be compared to itself next week |
| Why not a spirometer? | A different question, forty thousand rupees, and a forced manoeuvre. It measures obstruction, not the breath count that triggers referral |
| Is this validated? | "We report limits of agreement on n subjects, with the protocol in the repository. We do not call it validated." |
| What is the accuracy? | The measured numbers with intervals, or "not yet measured" where that is true |
| Why this phone? | Any Android with these sensors works. We are not selling the handset |
| How does it survive 30 hours? | Duty cycle, measured headroom, and a soak at hour one |
| What stops this being harmful? | Abstention, advisory-only sound flags, a decision that never overrides a danger sign, and a language model with no path to the decision |
| Why put a language model in a triage tool? | Her hands are on the child. She needs to hear the card and ask why, in her language, offline. The model explains; a fixed function decides |
| How is this different from ARIDA or Swaasa? | ARIDA used dedicated counters; we use her own phone. Swaasa analyses cough for disease risk; we measure the count the protocol uses and name no disease |
| Who pays? | Named buyer types with a named budget line, and an honest statement that no paid pilot exists yet |

## Prohibited phrases on stage

From [claims and boundaries](../03-clinical/CLAIMS_AND_BOUNDARIES.md), repeated here because stage language drifts under pressure: no claim verb, no disease name, no grade comparison, no unqualified accuracy word. If a sentence needs one of them to land, the sentence is wrong.

## Rehearsal checklist

- Two timed runs completed.
- Airplane mode toggled from a cold phone, not a warm one.
- Refusal demonstrated twice, because the first attempt sometimes succeeds by accident.
- Backup video played from the device it will be played from.
- One person answers the clinical questions, and it is the same person every time.
