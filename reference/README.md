# Reference implementations

| Field | Value |
|---|---|
| Document ID | SAANS-REF-001 |
| Version | 1.0 |
| Status | Live |
| Owner | ML lead |
| Audience | Android lead, ML lead, reviewers |

## What this is

Executable code that mirrors the written specification. It is the porting target for the Android build and the fixture for the tests. It is not the application: there is no sensor, no microphone, no model, no device and no patient here.

The specification says what the product must do. This directory is the part of that specification a machine can disagree with.

## What runs

| File | Job | Run it with |
|---|---|---|
| [`decision.mjs`](decision.mjs) | Protocol arithmetic: rate, age band, danger signs and capture validity produce refer, watch, manual count or a refusal | `node --test reference/test/decision.test.mjs` |
| [`verifier.mjs`](verifier.mjs) | The output verifier from [ADR-005](../docs/04-engineering/adr/ADR-005-on-device-voice-assistant.md): blocks prohibited claims, disease names, treatment advice, wrong numbers and action overrides, then falls back to a fixed template | `node --test reference/test/verifier.test.mjs` |
| [`adversarial.mjs`](adversarial.mjs) | The attack fixtures, in one home so the test and the demo cannot disagree | imported by the test and the demo |
| [`bland_altman.mjs`](bland_altman.mjs) | Bias, limits of agreement with intervals, proportional bias, coverage and repeatability | `node reference/bland_altman.mjs --selftest` |
| [`demo.mjs`](demo.mjs) | Prints the decision path: refer, watch, a band that crosses the threshold, a refused capture, a danger sign overriding a normal rate, and a blocked model sentence | `node reference/demo.mjs` |
| [`pipeline.mjs`](pipeline.mjs) | The whole path joined: synthetic chest trace, rate estimator, decision layer, spoken card | `node reference/pipeline.mjs` |
| [`test/`](test/) | The test suite, using the Node test runner | `node --test reference/test/` |

## Commands

```text
node --test reference/test/                 # every reference test
node reference/pipeline.mjs                 # the full path, trace to card
node reference/demo.mjs                     # the decision path, visible
node reference/bland_altman.mjs --selftest  # the agreement analysis
node tools/check.mjs                        # the repository rules
```

No packages, no install step, no network. Node 18 or later, because the test runner and ES modules are in the standard library.

## Evidence status

| Claim | Status |
|---|---|
| The decision matrix refers at or above each copied threshold, watches below it, and lets no advisory flag change the outcome | Verified [V], 2026-12-15 |
| A danger sign refers even when the rate is below the threshold, and an unknown danger sign throws rather than silently downgrading | Verified [V], 2026-12-15 |
| The verifier blocks every fixture in the adversarial suite and speaks the template instead | Verified [V], 2026-12-15 |
| The agreement analysis recovers a known bias and spread from synthetic paired data | Verified [V], 2026-12-15 |
| The Kotlin port | Not written |
| Any of this has run on a phone | Not run |
| The wording has clinical approval | Not reviewed, advisor seat open |

A passing test here is not a clinical result, a device result or a field result. It says the arithmetic and the rules behave as specified.

## The rules the code keeps

- No dependencies, no network, no clock, no filesystem access outside the two command-line entry points.
- Randomness appears only in seeded synthetic fixtures, so a run is reproducible.
- Refuse rather than guess: an age band with no copied threshold returns a refusal, a refused capture returns the manual count, and an unknown danger sign throws.
- Advisory sound flags are accepted, echoed and ignored by the decision.
- The verifier blocks by default. A permitted sentence is the exception, not the assumption.
- No number reaches speech unless it appears on the card.

## Porting contract

The output object is the contract. The Kotlin port must produce the same fields, the same decisions and the same refusal reasons, and it must pass the same table cases. A port that changes a threshold or a string changes the test first, then the owning document, then the code, in that order.

The decision function takes the rate that the capture path produced. It does not compute the rate, and it must never be given a rate the gate refused.

## Known limits, stated before anyone asks

- These are text rules, not entailment. A paraphrase that names no disease, carries no numeral and contradicts no action can pass while still being unhelpful. That is why the template is the default and generation is the exception.
- The adult age band is refused on purpose. The repository copies IMCI thresholds for children, and inventing an adult referral threshold would be a clinical claim with no owner.
- The gate itself is not implemented here. Only its refusal codes and the decision that consumes them are.
- The verifier reasons about Latin digits. Hindi or Devanagari numerals are not handled yet, and the shipped verifier must handle the launch languages.
- No latency, thermal or memory measurement exists for any of this, because none of it has run on a phone.

## Why this is here

Because "we will build it" is a plan, and a tested table is evidence. The reference code does not prove that the product works. It proves that the arithmetic, the refusal logic and the speech guard are not hand-waving, and it gives the Android build something exact to match.
