# Documentation index

| Field | Value |
|---|---|
| Document ID | SAANS-APP-003 |
| Version | 1.2 |
| Status | Live |
| Owner | Project lead |
| Audience | Anyone opening this repository for the first time |

This index routes. It does not decide. Where an index entry and its source disagree, the source wins and this file is the bug.

## Read in this order

If you have ten minutes and need to judge the project, read these four documents in sequence. Each one is self-contained.

1. [Project charter](01-charter/PROJECT_CHARTER.md): what we are building, for whom, and what would make us stop.
2. [Claims and boundaries](03-clinical/CLAIMS_AND_BOUNDARIES.md): what we assert, what we refuse to assert, and the wording that separates them.
3. [Architecture](04-engineering/ARCHITECTURE.md): the four components and the constraint that shapes all of them.
4. [Validation protocol](05-validation/VALIDATION_PROTOCOL.md): the study that would prove or kill the product.

Then check the claims instead of trusting them. These four commands run in a few seconds, need no packages and open no socket:

```text
node tools/check.mjs          # the document rules, executed
node --test reference/test/   # the decision layer and the output verifier, tested
node reference/pipeline.mjs   # a synthetic trace all the way to a spoken card
node reference/demo.mjs       # the decision path, visible on screen
```

## Full map

| Document | ID | Purpose | Owner |
|---|---|---|---|
| [Charter](01-charter/PROJECT_CHARTER.md) | SAANS-CHR-001 | Mandate, scope, success criteria, stop conditions | Project lead |
| [Glossary](01-charter/GLOSSARY.md) | SAANS-CHR-002 | One definition per term, used everywhere else | Project lead |
| [Risk register](01-charter/RISK_REGISTER.md) | SAANS-CHR-003 | Open risks with owner, trigger and mitigation | Project lead |
| [Decision log](01-charter/DECISION_LOG.md) | SAANS-CHR-004 | Index of architectural decisions and their status | ML lead |
| [Product requirements](02-product/PRD.md) | SAANS-PRD-001 | Functional and non-functional requirements with acceptance criteria | Project lead |
| [Users and journeys](02-product/USERS_AND_JOURNEYS.md) | SAANS-PRD-002 | The three users, their context, their task flow | Project lead |
| [Market and business case](02-product/MARKET_AND_BUSINESS_CASE.md) | SAANS-BIZ-001 | Burden, buyer, willingness to pay | Project lead |
| [Competitive landscape](02-product/COMPETITIVE_LANDSCAPE.md) | SAANS-BIZ-002 | Who else solves this and why they have not | Project lead |
| [Clinical rationale](03-clinical/CLINICAL_RATIONALE.md) | SAANS-CLN-001 | Why respiratory rate and breath sounds carry triage signal | Clinical advisor |
| [Claims and boundaries](03-clinical/CLAIMS_AND_BOUNDARIES.md) | SAANS-CLN-002 | Approved and prohibited language | Clinical advisor |
| [Protocol alignment](03-clinical/PROTOCOL_ALIGNMENT.md) | SAANS-CLN-003 | Mapping to IMCI and early warning scoring so no new behaviour is required | Clinical advisor |
| [Architecture](04-engineering/ARCHITECTURE.md) | SAANS-ENG-001 | Components, data flow, deployment constraint | Android lead |
| [Signal processing spec](04-engineering/SIGNAL_PROCESSING_SPEC.md) | SAANS-ENG-002 | Sampling, filtering, feature extraction, rate estimation | ML lead |
| [ML spec](04-engineering/ML_SPEC.md) | SAANS-ENG-003 | Model, data splits, training, quantisation, evaluation | ML lead |
| [Data and privacy](04-engineering/DATA_AND_PRIVACY.md) | SAANS-ENG-004 | What is stored, where, for how long, under which law | Android lead |
| [Test and validation plan](04-engineering/TEST_AND_VALIDATION_PLAN.md) | SAANS-ENG-005 | Unit, integration, device soak, field-style tests | Android lead |
| [ADR-001 IMU primary, audio advisory](04-engineering/adr/ADR-001-imu-primary-audio-advisory.md) | SAANS-ADR-001 | Why the load-bearing output is motion, not sound | ML lead |
| [ADR-002 Abstention as the product](04-engineering/adr/ADR-002-abstention-as-core-design.md) | SAANS-ADR-002 | Why refusing to answer is the invention | ML lead |
| [ADR-003 On device only](04-engineering/adr/ADR-003-on-device-only.md) | SAANS-ADR-003 | Why no network edge exists | Android lead |
| [ADR-004 Contactless infant capture](04-engineering/adr/ADR-004-contactless-infant-capture.md) | SAANS-ADR-004 | Proposed camera mode for children who cannot keep a phone on the chest | Android lead |
| [ADR-005 On-device voice assistant](04-engineering/adr/ADR-005-on-device-voice-assistant.md) | SAANS-ADR-005 | Why a language model speaks the card and cannot change it | ML lead |
| [ADR-006 Learned quality gate](04-engineering/adr/ADR-006-learned-quality-gate.md) | SAANS-ADR-006 | Why a learned gate sits above a rule floor | ML lead |
| [Refusal taxonomy](../design/refusal-taxonomy.md) | SAANS-DSN-002 | Every refusal code, its wording, retry behaviour and recorded fields | Android lead |
| [Reference implementations](../reference/README.md) | SAANS-REF-001 | Runnable decision layer, output verifier, agreement analysis and their tests | ML lead |
| [Feasibility trace](../research/feasibility-trace/README.md) | SAANS-RES-001 | Stage 0 harness, tested on synthetic signals | ML lead |
| [Validation protocol](05-validation/VALIDATION_PROTOCOL.md) | SAANS-VAL-001 | Bland-Altman study, sample size, analysis | Clinical advisor |
| [Datasets](05-validation/DATASETS.md) | SAANS-VAL-002 | ICBHI 2017 and related corpora, licences, splits | ML lead |
| [Results template](05-validation/RESULTS_TEMPLATE.md) | SAANS-VAL-003 | The empty table that must be filled before any claim | ML lead |
| [Roadmap](06-delivery/ROADMAP.md) | SAANS-DEL-001 | Milestones from today to the finale | Project lead |
| [Finale build plan](06-delivery/FINALE_BUILD_PLAN.md) | SAANS-DEL-002 | The thirty hours, hour by hour | Android lead |
| [Demo and pitch](06-delivery/DEMO_AND_PITCH.md) | SAANS-DEL-003 | Script, staging, failure fallbacks | Project lead |
| [Round 1 submission](06-delivery/SUBMISSION_ROUND1.md) | SAANS-DEL-004 | The text filed with the organiser | Project lead |
| [Business model](07-operations/BUSINESS_MODEL.md) | SAANS-OPS-001 | Payer, price, unit economics, IP position | Project lead |
| [Governance and RACI](07-operations/GOVERNANCE_AND_RACI.md) | SAANS-OPS-002 | Who decides, who is consulted, what gates exist | Project lead |
| [References](08-appendix/REFERENCES.md) | SAANS-APP-001 | Every external source, with what it supports | Project lead |
| [Document standards](08-appendix/DOCUMENT_STANDARDS.md) | SAANS-APP-002 | How documents in this repository are written | Project lead |

## Evidence labels

Every factual sentence carries one of four labels. The convention is defined once, in [document standards](08-appendix/DOCUMENT_STANDARDS.md), and used everywhere else.

| Label | Meaning |
|---|---|
| [V] | Verified in this repository: a file, a test, or a measurement we hold |
| [R] | Reported by an external source listed in [references](08-appendix/REFERENCES.md) |
| [A] | Assumption. Not yet verified, and its failure would change a decision |
| [T] | Target. A number we intend to reach and have not measured |
