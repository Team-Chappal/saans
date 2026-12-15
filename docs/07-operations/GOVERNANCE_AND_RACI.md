# Governance and RACI

| Field | Value |
|---|---|
| Document ID | SAANS-OPS-002 |
| Version | 1.0 |
| Status | Live |
| Owner | Project lead |
| Audience | Team, clinical advisor, reviewers |

## Summary

Three decision rights, three gates. The clinical advisor holds an absolute veto over clinical assertions. The project lead holds scope. The ML lead holds methodology. No decision crosses a right without the holder's agreement, and the rule exists because a three-person team under deadline pressure otherwise converges on whoever speaks last.

## Roles

| Role | Holder | Accountable for |
|---|---|---|
| Project lead | Team member | Scope, submission, external communication, schedule |
| Clinical advisor | External, seat pending | Every clinical assertion, protocol mapping, claim boundary |
| ML lead | Team member | Signal pipeline, model, splits, validation methodology |
| Android lead | Team member | Capture, inference runtime, storage, device behaviour |

The clinical advisor seat being pending is tracked as [R-01](../01-charter/RISK_REGISTER.md), the highest-scored risk in the register, because a clinical product without clinical review is a demo with a medical vocabulary.

## Decision rights

| Decision | Decides | Consulted | Informed |
|---|---|---|---|
| Scope change | Project lead | Clinical advisor | Team |
| Any clinical claim or threshold | Clinical advisor | ML lead | Team |
| Model, split or metric choice | ML lead | Clinical advisor | Project lead |
| Architecture and ADR acceptance | Android lead | ML lead | Project lead |
| Submission text | Project lead | Clinical advisor | Team |
| Demo staging and failure lines | Project lead | Team | Clinical advisor |
| Freeze discipline at the finale | Android lead | Team | Project lead |

## RACI for recurring artefacts

| Artefact | Responsible | Accountable | Consulted | Informed |
|---|---|---|---|---|
| Round 1 text | Project lead | Project lead | Clinical advisor | Team |
| Results template entries | ML lead | ML lead | Clinical advisor | Project lead |
| Claim wording in interface strings | Android lead | Clinical advisor | Project lead | Team |
| Refusal taxonomy | ML lead | Clinical advisor | Android lead | Project lead |
| Backup demo video | Project lead | Project lead | Team | Clinical advisor |
| Risk register | Project lead | Project lead | All | Clinical advisor |

## Gates and evidence required

| Gate | Evidence required to pass | Who signs |
|---|---|---|
| G1 submission | Claims review complete, prohibited terms absent | Project lead |
| G2 prototype | Working capture to card on hardware, preliminary agreement number recorded in the results template | ML lead, clinical advisor |
| G3 finale readiness | Backup demo recorded, two timed rehearsals, soak protocol drafted | Project lead |
| G4 freeze | Repository locked, build hash captured, no uncommitted work | Android lead |

A gate that is passed without its evidence is a gate that has been renamed.

## Review cadence

| Event | Frequency | Output |
|---|---|---|
| Working session stand-up | Start and end of each session | Risk register deltas, blocker list |
| Claim review | Before any external artefact | Approved or corrected wording |
| ADR review | On proposal | Accepted, rejected or deferred |
| Results review | After each study round | Filled template, permitted claim level |

## Escalation

| Disagreement | Path |
|---|---|
| Whether a phrase is a clinical claim | Stricter reading wins until the clinical advisor rules |
| Whether a result is reportable | ML lead proposes, clinical advisor decides on presentation |
| Whether to cut a feature | Project lead decides, and records the cut in the roadmap |
| Whether the device is usable at all | Android lead reports the measurement, the team decides on the alternative plan |

## Dissent record

A decision taken against the clinical advisor's advice is recorded in the [decision log](../01-charter/DECISION_LOG.md) with the dissent attached. This exists so that a later adverse event can be traced to a named decision rather than to an unnamed group, which is also the standard expected by any serious deployment partner.
