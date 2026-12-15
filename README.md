# SAANS

**A breath counter that refuses bad readings, for community health workers, built on a phone.**

<p align="center">
  <a href="https://youtu.be/Let7Fzok0SQ" title="Watch the SAANS film on YouTube">
    <img src="assets/media/saans-film-preview.gif" width="760" alt="A preview of the SAANS film: Meera, a health worker, counts a baby's breaths by hand and gets it wrong, then rests her phone on the baby's chest, which shows 54 breaths a minute and Refer today, and refuses a shaky reading.">
  </a>
</p>

<p align="center">
  <a href="https://youtu.be/Let7Fzok0SQ"><img src="https://img.shields.io/badge/Watch_the_film-1:36_on_YouTube-E4613F?style=for-the-badge&logo=youtube&logoColor=white" alt="Watch the film on YouTube"></a>
  &nbsp;
  <a href="https://docs.google.com/presentation/d/1tdiXNLFFHfUeczeDdqx4e0-UUsuj1_C_/edit?usp=sharing"><img src="https://img.shields.io/badge/Pitch_deck-Google_Slides-3FA7A0?style=for-the-badge&logo=googleslides&logoColor=white" alt="Open the pitch deck in Google Slides"></a>
</p>

<p align="center"><sub>The preview loops a few moments from the film. Click it for the full film with sound.</sub></p>

SAANS turns an ordinary Android handset into the breath counter that the childhood pneumonia referral rule depends on. A health worker rests the phone on a patient's sternum for thirty seconds. The app measures respiratory rate from the accelerometer, flags wheeze and crackle from the microphone, refuses to answer when the recording is too poor to trust, and speaks a referral decision in the local language. An on-device assistant explains the decision when asked and cannot change it. It runs entirely on the device, with no network, no server and no upload.

> [!IMPORTANT]
> **Repository state: specification, reference implementation and validation harness.**
> The design, clinical rationale, engineering specification and validation protocol are here, with a tested reference implementation of the decision layer, the output verifier and the agreement analysis. The Android application is specified but not implemented. Every number in this repository is labelled with its evidence status, and every claim about the reference code can be checked by running one command. Nothing here is presented as a delivered clinical result.

> [!TIP]
> **Marking this in five minutes.**
> 1. Watch the [96 second film](https://youtu.be/Let7Fzok0SQ), or flip through the [pitch deck](https://docs.google.com/presentation/d/1tdiXNLFFHfUeczeDdqx4e0-UUsuj1_C_/edit?usp=sharing).
> 2. Read the warning under "What SAANS does". It is the boundary every other sentence obeys.
> 3. Run `node tools/check.mjs` and `node --test reference/test/`. Both must pass, and neither installs anything.
> 4. Run `node reference/demo.mjs` and watch the refusal, then the blocked model sentence.
>
> The rest is detail, and the [documentation index](docs/README.md) routes it.

---

## The problem

A health worker in a screening camp has roughly ninety seconds per patient and a protocol that asks two things: count the breaths, and listen to the chest.

Both are unreliable in human hands. Manual breath counting is inconsistent between observers, and the IMCI fast-breathing thresholds sit close enough to normal that a small miscount changes the decision. Auscultation requires a trained ear, shows only moderate agreement between clinicians on whether a wheeze was heard, and produces no record, so no examination can be compared to itself a week later.

The consequence is that respiratory disease is triaged on impression. The heaviest cost falls on children: the community-level referral rule for childhood pneumonia is that same hand-counted breath rate, and UNICEF's ARIDA trials found frontline workers wanted an instrument for it [R]. The burden figures, with sources, live in the [market and business case](docs/02-product/MARKET_AND_BUSINESS_CASE.md).

## What SAANS does

| Output | Source | Role |
|---|---|---|
| Respiratory rate with a confidence band | Chest accelerometer, 30 second capture | Primary. This is the protocol threshold that decides referral |
| Wheeze and crackle flags | Contact-coupled microphone, on-device classifier | Secondary, advisory. Evaluated on a public benchmark, not in the field |
| Audio and motion quality score | Signal statistics, before inference; a learned gate above the rules once study data exists | Gate. A poor capture is refused, not guessed at |
| Spoken card and explanation | On-device speech and a small language model, checked by an output verifier | Delivery. Speaks and explains the decision; has no path to change it |

The output is a referral card. It never names a disease.

> [!WARNING]
> SAANS prioritises who is seen first. It never names a disease. It never replaces a clinician. It answers one question: should this person be seen first, today. Any document, demo or pitch that contradicts this boundary is out of date and must be corrected against [claims and boundaries](docs/03-clinical/CLAIMS_AND_BOUNDARIES.md).

## What the four scoring axes will find

The event scores four axes of equal weight. This table states what each one will find here, what to open to check it, and the part that is not yet true. The last column is deliberate. An entry that cannot name its own gap is asking to be trusted rather than checked.

| Axis | What is here | Check it with | Not yet true |
|---|---|---|---|
| Innovation | Refusal as the product, at the gate, at the threshold, and in a verifier that blocks a wrong number before it is spoken. A voice assistant that explains the card and has no path to changing it. A repository that fails its own build on a prohibited claim. | [ADR-002](docs/04-engineering/adr/ADR-002-abstention-as-core-design.md), [ADR-005](docs/04-engineering/adr/ADR-005-on-device-voice-assistant.md), [ADR-006](docs/04-engineering/adr/ADR-006-learned-quality-gate.md), [output verifier](reference/verifier.mjs), [repository checks](tools/check.mjs) | The sensing method is published prior art. The claim is the abstention and the guard, not the accelerometer. |
| Mobile relevance | The design samples the accelerometer at 100 Hz and the microphone at 16 kHz, runs quantised models on the device, keeps records encrypted and local, and declares no network permission anywhere. | [PRD](docs/02-product/PRD.md) FR-01 to FR-17 and NFR-08, [architecture](docs/04-engineering/ARCHITECTURE.md), [rate path](research/feasibility-trace/README.md) | The Android module does not exist. No sensor, neural processor or thermal number has been measured on a handset. |
| Feasibility | A tested decision layer, output verifier and agreement analysis. A staged study with pre-registered analysis. A thirty-hour build plan with a pre-agreed cut order, and a written stop condition. | `node tools/check.mjs` and `node --test reference/test/`, [validation protocol](docs/05-validation/VALIDATION_PROTOCOL.md), [build plan](docs/06-delivery/FINALE_BUILD_PLAN.md), [stop conditions](docs/01-charter/PROJECT_CHARTER.md) | No real chest trace, no preliminary study, and the clinical advisor seat is open. |
| Real-world impact | The product performs the IMCI childhood fast-breathing count that already triggers referral, so it adds no new decision point. The burden and the demand evidence are sourced. | [protocol alignment](docs/03-clinical/PROTOCOL_ALIGNMENT.md), [market case](docs/02-product/MARKET_AND_BUSINESS_CASE.md), [references](docs/08-appendix/REFERENCES.md) REF-17 and REF-18 | No paid pilot and no measured agreement, so the impact case is a reasoned argument, not a result. |

Where a row describes a design rather than a file, the code does not exist yet and the last column says so. Nothing in the second column is a measurement of the product on a patient.

If you read one more page, read [claims and boundaries](docs/03-clinical/CLAIMS_AND_BOUNDARIES.md). It is what the rest of the repository is checked against.

## Architecture

```mermaid
flowchart LR
    A[Accelerometer 100 Hz] --> B[Bandpass 0.1-1 Hz]
    C[Mic 16 kHz, contact coupled] --> D[VAD and quality gate]
    B --> E[Rate estimator]
    D -->|pass| F[Wheeze and crackle classifier int8]
    D -->|fail| G[Retry prompt]
    E --> H[Protocol thresholds IMCI]
    F --> H
    H --> I[Referral card, local language]
    I --> V[Voice assistant and verifier]
    V --> I
    E --> J[Encrypted local record]
    F --> J
    J --> K[Next visit comparison]
```

No component of this diagram has a network edge. That is a design constraint, not a deployment choice. See [ADR-003](docs/04-engineering/adr/ADR-003-on-device-only.md).

## Evidence status

| Claim | Status | Where it lives |
|---|---|---|
| Respiratory rate from chest accelerometer is measurable to within a few breaths per minute | Reported in published literature [R] | [validation protocol](docs/05-validation/VALIDATION_PROTOCOL.md) |
| The reference rate pipeline recovers known synthetic rates within 1 breath per minute, and refuses when too few cycles fit the window | Verified here [V], rerun 2026-12-15 on Node 26 | [feasibility trace](research/feasibility-trace/README.md) |
| A reference decision function maps a rate and an age band to refer or watch, refuses an age band it has no threshold for, and lets no advisory flag change the outcome | Verified here [V], table-driven tests | [reference decision](reference/decision.mjs) |
| A reference output verifier blocks disease names, treatment advice, wrong numbers, action overrides and instruction echo, and speaks a fixed template instead | Verified here [V], adversarial suite | [reference verifier](reference/verifier.mjs) |
| The agreement analysis recovers a known bias and spread from synthetic paired data | Verified here [V], `node reference/bland_altman.mjs --selftest` | [agreement analysis](reference/bland_altman.mjs) |
| The repository fails on a prohibited claim term, a broken link, a dash or a network permission | Verified here [V], `node tools/check.mjs` | [repository checks](tools/check.mjs) |
| A real chest trace from a stock phone shows the breathing signal | Not measured. No trace exists, so no label is claimed | [feasibility trace](research/feasibility-trace/README.md) |
| Wheeze and crackle are classifiable from recorded breath sounds | Established research area with a public benchmark [R] | [datasets](docs/05-validation/DATASETS.md) |
| This implementation reaches a stated accuracy | Not measured [T] | [validation protocol](docs/05-validation/VALIDATION_PROTOCOL.md) |
| Beamforming improves SNR at lung-sound frequencies | **False.** Withdrawn from all copy, with the arithmetic in the ADR. | [ADR-001](docs/04-engineering/adr/ADR-001-imu-primary-audio-advisory.md) |

The reference implementation is not the shipped application. Every [V] above is about code in this repository, not about a device, a patient or a field result.

## Repository map

```
saans/
  docs/
    01-charter/        charter, glossary, risk register, decision log
    02-product/        PRD, users and journeys, market, competitive landscape
    03-clinical/       rationale, claims and boundaries, protocol alignment
    04-engineering/    architecture, signal spec, ML spec, data and privacy, tests, ADRs
    05-validation/     validation protocol, datasets, results template
    06-delivery/       roadmap, finale build plan, demo and pitch, Round 1 submission
    07-operations/     business model, governance and RACI
    08-appendix/       references, document standards
  reference/           decision layer, output verifier, agreement analysis, demo, tests
  tools/               repository checks that enforce the document rules
  research/evidence/   source extracts and measured data, empty until a study runs
  research/feasibility-trace/  stage 0 harness and chest traces
  research/analysis/   Python parity harness for the rate pipeline
  design/              refusal taxonomy, prototype notes and interface sketches
  assets/diagrams/     exported diagrams
  assets/media/        the looping film preview used on this page
  film/saans-story/    "One Breath at a Time", the story film, with its source
  film/saans-launch/   an earlier keynote-style cut of the same story
```

Start at the [documentation index](docs/README.md).

## Film and pitch deck

| What | Where | Notes |
|---|---|---|
| The film, 1 minute 36 seconds | [YouTube](https://youtu.be/Let7Fzok0SQ), or the file [film/saans-story/one-breath-at-a-time.mp4](film/saans-story/one-breath-at-a-time.mp4) | English narration and captions, [subtitles](film/saans-story/subtitles_en.srt) |
| The pitch deck | [Google Slides](https://docs.google.com/presentation/d/1tdiXNLFFHfUeczeDdqx4e0-UUsuj1_C_/edit?usp=sharing) | |
| How the film was made | [treatment](film/saans-story/TREATMENT.md), [credits](film/saans-story/CREDITS), [build script](film/saans-story/build.sh) | |

The film tells the problem as a story. Meera, a health worker, counts a coughing baby's breaths by hand, gets 47 when the baby took 52, and the baby is nearly sent home. Then the same visit with SAANS, in three steps: rest the phone on the chest, read the count against the WHO threshold, and refuse a shaky reading.

Every frame, the score and the narration were made in code with [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar), in its Mid-century Cartoon style. There is no stock footage and no generated video. The phone screens in the film are a concept interface, because the Android app is not built yet. The 47 and 52 are an illustrative example, not a measurement, and the spoken card and refusal match what `node reference/demo.mjs` prints.

## Quick start

The Android application is not implemented. Everything below runs with Node 18 or later and no packages to install.

```text
# 1. Check the repository against its own rules
node tools/check.mjs

# 2. Run the reference tests
node --test reference/test/

# 3. Run the whole path, from a synthetic chest trace to a spoken card
node reference/pipeline.mjs

# 4. Watch the decision path, the refusal path and a blocked model sentence
node reference/demo.mjs

# 5. Reproduce the synthetic rate check
node research/feasibility-trace/analyse_trace.mjs --synthetic 18 --out selftest

# 6. Reproduce the agreement analysis self test
node reference/bland_altman.mjs --selftest
```

All six commands ran on 2026-12-15 on Node 26, and their results are the [V] entries above. The Python parity harness in `research/analysis` was not executed, because Python is not installed on the machine that produced this version, and it is reported as unverified rather than as passing.

Planned once the Android module lands: `./gradlew :app:assembleDebug`, `adb install`, and a device-side soak script. Those commands are listed here as intent, not as working instructions.

## Team and roles

| Role | Responsibility |
|---|---|
| Project lead | Scope, submission, external communication |
| ML lead | Signal pipeline, model training, quantisation |
| Android lead | Capture, inference runtime, offline storage |
| Clinical advisor | Protocol thresholds, claim boundaries, review of every clinical assertion |

The clinical advisor seat is a gating dependency, not a courtesy. See [governance](docs/07-operations/GOVERNANCE_AND_RACI.md).

## Provenance and competition context

SAANS is entered in the iQOO Builders Cup, HealthTech track [R]. The design decisions in this repository are shaped by that scoring rubric, and the rubric's influence is documented rather than hidden: see [Round 1 submission](docs/06-delivery/SUBMISSION_ROUND1.md).

Intellectual property, licensing and disclosure obligations are recorded in [business model](docs/07-operations/BUSINESS_MODEL.md).
