# Design

| Field | Value |
|---|---|
| Document ID | SAANS-DSN-001 |
| Version | 1.1 |
| Status | Live |
| Owner | Project lead |
| Audience | Android lead, project lead, clinical advisor |

Interface notes, placement guidance and usability findings.

## Purpose

The interface has one job: make a referral decision readable at arm's length in sunlight, and make the refusal path feel like a retry rather than a failure.

## Files in this directory

| File | Contents | Status |
|---|---|---|
| [`refusal-taxonomy.md`](refusal-taxonomy.md) | Every refusal and downgrade code, its wording, retry behaviour and recorded fields | Written, awaiting clinical review of the wording |
| `capture-screen.md` | Placement guidance variants, wording of the progress state | Not written |
| `decision-screen.md` | Visual hierarchy rules, including why advisory flags sit below the decision | Not written |
| `usability-findings.md` | Results of the tests defined in users and journeys | Not run |

The refusal taxonomy comes first because three other documents already referenced it, and because the wording of a refusal is the product's most-exercised copy.

## Design constraints that are not negotiable

- The decision is always visually dominant over the advisory flags.
- The refusal state never uses the word *error*.
- No screen requires typing.
- No screen resembles a report.
- Minimum touch target 48 dp, and the primary action reachable one handed.
- A refusal never displays a number, not even a placeholder.

## Current state

No interface sketches exist yet. The interface requirements are in the [PRD](../docs/02-product/PRD.md), the journey timings in [users and journeys](../docs/02-product/USERS_AND_JOURNEYS.md), and the refusal strings in the [refusal taxonomy](refusal-taxonomy.md).
