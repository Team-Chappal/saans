# Business model

| Field | Value |
|---|---|
| Document ID | SAANS-OPS-001 |
| Version | 1.0 |
| Status | Draft |
| Owner | Project lead |
| Audience | Evaluators, buyers, legal |

## Summary

Sold per worker per month to organisations that already pay for triage capacity. No capital cost for the buyer, no device to procure, no server to host. The unit economics are dominated by support and training, not by compute, which is unusual for an AI product and worth saying plainly.

## Pricing

| Tier | Buyer | Basis | Indicative price | Status |
|---|---|---|---|---|
| Pilot | One NGO, one district | Per worker per month, minimum term | To be set with the first pilot | [A] |
| Programme | State health department | Per worker per month, annual | Volume discount, training included | [A] |
| Clinician add-on | Hospital network | Per seat | To be set | [A] |

Prices are marked as assumptions because no buyer has agreed a number. A pricing table presented as fact without a signed pilot is a forecast wearing a suit.

## Unit economics

| Cost element | Structure | Why |
|---|---|---|
| Inference compute | Zero marginal cost | Runs on the worker's device |
| Server | Zero | No backend by design |
| Support | Dominant cost | Device variation, onboarding, refresher training |
| Content and localisation | Fixed per language | Card wording, consent script, training material |
| Validation | Fixed per release | Any accuracy claim requires a study |
| Distribution | Partner-led | NGO and programme channels rather than direct sales |

The absence of compute cost is a structural advantage, and it is also a constraint: with no server, there is no usage telemetry, so support cannot be triaged remotely. That cost lands on the team and must be priced in.

## Channels

| Channel | Why it fits | Risk |
|---|---|---|
| NGO screening networks | Already deploy workers and measure throughput | Slow procurement, small budgets |
| State health programmes | Scale, and an existing protocol to attach to | Political cycle, long sales cycle |
| Nursing and community health training institutions | Teach the tool while teaching the protocol | No direct revenue |

Direct-to-worker sales are rejected: an individual health worker will not pay, and the product's value is realised at programme level.

## Intellectual position

| Item | Position |
|---|---|
| Source code | Owned by the team |
| Clinical protocol thresholds | Public standards, not owned by anyone |
| Datasets | Used under research terms, not redistributed |
| Model artefact | Owned, derived from public corpora, with provenance recorded |
| Competition terms | See disclosure obligations below |

## Disclosure obligations from the event

The event terms grant the organiser and sponsor a non-exclusive licence to showcase the submission, and permit the sponsor to develop similar ideas independently. This is recorded here so that no team member is surprised later, and so that any future commercial discussion starts from an accurate position.

| Obligation | Consequence for the team |
|---|---|
| Showcase licence for the submission | Assume anything submitted may be published |
| Independent development permitted to the sponsor | Do not treat the idea as defensible by secrecy |
| Confidentiality around loaned hardware | No device photography or specification disclosure |
| Working-professional IP representation | Every member confirms personal ownership of their contribution |

## Defensibility

The product is not defensible by secrecy or by a patent on measurement. It is defensible on three things that take time to copy:

1. The validated quality gate, which requires a study most competitors will not run.
2. The deployment footprint, meaning relationships with programmes that have already adopted the workflow.
3. The protocol arithmetic that keeps the product out of the diagnostic regulatory perimeter.

None of these is strong on day one, and saying so is more useful than claiming a moat that does not exist.

## What would break the model

| Condition | Effect |
|---|---|
| A buyer requires a diagnostic claim | Product must exit the procurement route and enter a regulatory one |
| Support cost per worker exceeds subscription | Unit economics invert at scale |
| Device fragmentation widens | Accuracy claims fragment with it, and support cost rises |
| A platform vendor ships equivalent abstention in the OS | Differentiation compresses to distribution |

## Honest statement of stage

No revenue. No paid pilot. No signed letter of intent. The business model is a reasoned hypothesis with named buyer types, a plausible budget line, and a metric, and it is presented as such.
