# Datasets

| Field | Value |
|---|---|
| Document ID | SAANS-VAL-002 |
| Version | 1.0 |
| Status | Draft |
| Owner | ML lead |
| Audience | ML lead, reviewers |

## Summary

One supervision corpus, two auxiliary corpora, and one deliberate absence. The absence matters as much as the presence: there is no public corpus with tuberculosis labels, so no tuberculosis claim can be made, and all such framing was removed.

## Primary: ICBHI 2017

| Property | Value |
|---|---|
| Provenance | Public respiratory sound database released with the 2017 challenge of the same name [R] |
| Size | 920 recordings, 126 subjects, 6,898 annotated respiratory cycles [R] |
| Annotation | Cycle-level labels for crackle and wheeze, assigned by expert annotators [R] |
| Class balance | Skewed toward normal and crackle; the four-class formulation is chosen partly to expose that skew rather than hide it inside a binary task |
| Access | Public, research use |
| Why chosen | It is the only widely used public benchmark in this task, which makes results comparable and checkable by an evaluator |
| Known weakness | Small, single-collection-protocol corpus. Performance on it is not evidence of field performance |

### Split

Subject-wise, stratified by subject-level wheeze and crackle prevalence.

| Split | Subjects | Recordings (approximate) |
|---|---|---|
| Train | 88 | 640 |
| Validation | 19 | 140 |
| Test | 19 | 140 |

The split manifest, including subject identifiers per split, is committed alongside the training script so that the split is reproducible and auditable. A reviewer who suspects leakage can check it in one file rather than trusting a paragraph.

## Auxiliary: Coswara

| Property | Value |
|---|---|
| Provenance | Public cough, breath and voice corpus collected in India [R] |
| Why used | Domain similarity to the deployment population, and a check on whether features behave differently on Indian recordings |
| Supervision role | None. It has no wheeze or crackle annotation |
| Constraint | Used only for augmentation and for a distribution comparison |

## Auxiliary: COUGHVID

| Property | Value |
|---|---|
| Provenance | Public cough corpus with symptom metadata [R] |
| Why used | Additional acoustic diversity for augmentation, and a negative-control check on false positive behaviour |
| Supervision role | None, for the same reason as Coswara |

## Deliberate absence

| Corpus | Status | Consequence |
|---|---|---|
| Tuberculosis-labelled cough audio | Does not exist publicly in a clean, usable form | The product makes no tuberculosis claim, and the framing was removed from all capability copy |
| Paediatric respiratory sound corpus | Not identified in a form suitable for this timeline | The model is not calibrated for children, and the product states that |

The second row is uncomfortable because the primary deployment population includes children. The honest response is to state it, restrict the advisory output, and treat paediatric calibration as future work rather than to interpolate silently.

## Preparation

| Step | Requirement |
|---|---|
| Resampling | All audio to 16 kHz mono, documented resampler |
| Loudness | Per-recording peak normalisation, applied identically in training and evaluation |
| Segmentation | 3 s segments, minimum one complete cycle, discard segments with annotation disagreement |
| Manifest | SHA-256 of every source file, plus the split file, committed with the run |
| Version | Dataset state recorded as a manifest hash, not as a date |

## Integrity rules

- No test-set access during model or threshold selection.
- No augmentation applied to test data.
- No subject overlap across splits, verified programmatically before training.
- Every reported metric traceable to a manifest hash.

## Licensing position

Each corpus is used within its published research terms. No corpus is redistributed in this repository. Any artefact derived from them carries the source manifest rather than the audio.

Before any commercial deployment, the licensing position of each corpus must be re-reviewed, because research terms frequently do not extend to product use. This is recorded as an open item and is not assumed to be resolved.
