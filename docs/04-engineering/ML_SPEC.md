# Machine learning specification

| Field | Value |
|---|---|
| Document ID | SAANS-ENG-003 |
| Version | 1.0 |
| Status | Draft |
| Owner | ML lead |
| Audience | ML lead, clinical advisor, evaluators |

## Summary

Three on-device models, each with one job, and none of them computes the referral. The breath-sound classifier labels segments as wheeze, crackle, both, or neither, evaluated on a subject-wise held-out split of ICBHI 2017, quantised to int8, and reported with confidence intervals. The learned gate predicts whether a rate estimate can be trusted ([ADR-006](adr/ADR-006-learned-quality-gate.md)). The voice assistant, a speech recogniser plus a small language model, speaks and explains the card ([ADR-005](adr/ADR-005-on-device-voice-assistant.md)). All three are advisory to the deterministic decision function.

The sections below specify the classifier first, because it has a public benchmark. The other two models follow at the end.

## Task definition

| Property | Value |
|---|---|
| Input | 3 s respiratory sound segment, 16 kHz, log-mel features |
| Output | Four-class distribution: none, wheeze, crackle, both |
| Decision use | Advisory flag with confidence, displayed below the rate |
| Protocol weight | None. Derived outputs feed the note, not the decision |

## Data

| Corpus | Contents | Licence and use | Label used |
|---|---|---|---|
| ICBHI 2017 | Public respiratory sound database, expert labelled for crackle and wheeze; size, licence and split in [datasets](../05-validation/DATASETS.md) | Public research corpus | Primary supervision |
| Coswara | Indian cough, breath and voice recordings | Public research corpus | Augmentation and domain-similarity check only |
| COUGHVID | Large cough corpus with symptom metadata | Public research corpus | Augmentation and domain-similarity check only |

No tuberculosis-labelled corpus is used, because no clean public one exists. Any framing that implies otherwise was removed from the product, and the removal is recorded in [decision log](../01-charter/DECISION_LOG.md).

## Splits

The split is subject-wise. All recordings from a subject appear in exactly one of train, validation or test, in an approximate 70/15/15 proportion by subject, stratified by the subject's wheeze and crackle prevalence.

| Split | Subjects | Purpose |
|---|---|---|
| Train | Approximately 88 | Parameter fitting |
| Validation | Approximately 19 | Threshold and calibration selection |
| Test | Approximately 19 | Reported results, touched once |

A random split is prohibited. It leaks subjects across sets, inflates every metric, and is the single most common methodological error in this literature.

## Model

| Choice | Decision | Reason |
|---|---|---|
| Architecture | Small convolutional network over log-mel features, optionally initialised from a pretrained audio embedding model | Fits the int8 budget and the 800 ms latency target; pretraining helps when labelled data is scarce |
| Parameters | Under 5 million | Keeps the artefact small and the inference cheap |
| Quantisation | Post-training int8 with a representative calibration set | Target 4x size reduction with under 2 percentage points of metric loss |
| Runtime | ONNX Runtime Mobile or LiteRT, with a delegate selected per device | Delegate choice is a device measurement, not an assumption |
| Output calibration | Temperature scaling on the validation split | Confidence must mean something, because the product displays it |

## Evaluation

| Metric | Why | Reported as |
|---|---|---|
| Per-class sensitivity and specificity | The clinically meaningful pair | Value with 95 percent confidence interval |
| Macro F1 | Balanced view across four classes | Value |
| Area under ROC per class | Threshold-independent quality | Value |
| Confusion matrix | Shows where the errors live | Full matrix |
| Calibration error | A confidence number that is wrong is worse than none | Expected calibration error |
| Subgroup performance | Device, sex, age band where available | Table, with gaps named |

No single headline number is reported without the matrix and the intervals around it.

## Threshold selection

The flag threshold is selected on the validation split, not the test split, and is chosen to favour sensitivity for wheeze because a missed abnormal sound is worse than a false flag when the output is advisory. The operating point is stated alongside results.

## Reproducibility

| Requirement | Implementation |
|---|---|
| Deterministic training | Fixed seed, deterministic data loader, documented library versions |
| Data manifest | Hash of every file used, committed with the training run |
| Feature parity | Python and on-device preprocessors compared numerically, tolerance stated |
| Artefact provenance | Model hash recorded with every reported result and every capture |

## Known limitations, stated before results

- Performance on a phone microphone with contact coupling will differ from benchmark performance on the original recordings.
- Device and room shift is likely to reduce accuracy, and no claim of field readiness is made.
- The four-class formulation compresses the clinical picture: it does not capture severity, timing or distribution across the chest.
- Coswara and COUGHVID are used only for augmentation and domain checks, not for supervision of the wheeze and crackle task, because their labels concern symptoms rather than acoustic events.

These limitations are restated in the results template, so that a reader who never opens this document still sees them.

## Learned quality gate

| Property | Value |
|---|---|
| Input | About twenty statistics per capture: the gate measures from the [signal processing specification](SIGNAL_PROCESSING_SPEC.md), cycle count, interval dispersion, projection axis stability, cardiac leak ratio |
| Output | Probability that the rate estimate is within 3 breaths per minute of the reference count |
| Model | Gradient-boosted trees or a two-layer network; whichever is better calibrated on validation data |
| Training data | Accepted and refused captures from the agreement study, with the reference count as label, plus synthetic artefact injection (tremor, crying rhythm, phone slip) applied to accepted captures |
| Split | Subject-wise, as for the classifier |
| Operating point | Chosen on validation data to hold the error rate on accepted captures under a stated ceiling, with the resulting coverage reported |
| Reported as | Risk and coverage curve, coverage at the operating point, error rate on accepted captures with 95 percent confidence interval |
| Floor | A rule refusal is final. Tested by a unit test that feeds rule-refused captures with high learned scores and asserts refusal |

The gate ships disabled until the final stage of the validation protocol provides training data. A gate trained on five subjects would be a demonstration of overfitting.

## Voice assistant models

| Property | Speech recogniser | Language model |
|---|---|---|
| Task | Closed command set: start, stop, repeat, next patient, explain; plus free-form question capture after "explain" | Answer the worker's question from the card, the threshold table and the approved claims |
| Candidate | Platform on-device recogniser where it supports the language offline, otherwise a quantised open speech model | An open model of about 1 billion parameters or fewer, quantised to 4 bit, with Hindi support; final choice by measurement (PRD Q-04) |
| Context given | None beyond audio | A fixed system instruction, the structured card as JSON, the threshold table, the approved claims list. No patient history, no free text from other records |
| Output limit | Not applicable | About 60 words |
| Safety layer | Commands below a confidence floor are ignored, and the on-screen button is shown | Output verifier from ADR-005. Any failed sentence is replaced by the fixed template |
| Evaluation | Command accuracy per language at 40 dB and 60 dB background noise | Adversarial prompt suite in the [test and validation plan](TEST_AND_VALIDATION_PLAN.md); human rating of 50 answers per language for faithfulness to the card |
| Reported as | Accuracy with 95 percent confidence interval per condition | Verifier pass rate, faithfulness rating, time to first word, tokens per second, peak memory |

The language model is never fine-tuned on patient data. Its behaviour is controlled by the context it receives and by the verifier, both of which are inspectable.
