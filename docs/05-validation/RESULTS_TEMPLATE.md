# Results template

| Field | Value |
|---|---|
| Document ID | SAANS-VAL-003 |
| Version | 1.0 |
| Status | Empty by design |
| Owner | ML lead |
| Audience | Reviewers, evaluators |

> [!IMPORTANT]
> Every table below is empty. That is the point. A number quoted in a pitch, a submission or a demo that is not recorded here first has no study behind it and must be removed.

## Run identification

| Field | Value |
|---|---|
| Run identifier | |
| Date of study | |
| Device model and build | |
| App build hash | |
| Model artefact hash | |
| Dataset manifest hash | |
| Operator | |
| Clinical reviewer | |

## Stage 0: feasibility trace

| Field | Value |
|---|---|
| Device model | |
| Trace file | |
| Manual count over the window (breaths) | |
| Manual rate (breaths per minute) | |
| Device estimate (breaths per minute) | |
| Device confidence band | |
| Cycles detected | |
| Periodicity ratio | |
| Plot file | |

One subject, one trace. No agreement statistic is computed from this table.

## Primary study: rate agreement

| Quantity | Value | 95 percent CI |
|---|---|---|
| Subjects included | | |
| Sessions attempted | | |
| Sessions accepted by gate | | |
| Coverage (accepted / attempted) | | |
| Bias (device minus reference) | | |
| Lower limit of agreement | | |
| Upper limit of agreement | | |
| Proportional bias slope | | |
| Within-subject repeatability SD | | |

## Exclusions

| Reason | Count |
|---|---|
| Gate refusal: motion | |
| Gate refusal: energy | |
| Gate refusal: periodicity | |
| Observation misalignment | |
| Subject moved or spoke | |
| Other (state) | |

## Secondary study: sound classification

| Class | Sensitivity | 95 percent CI | Specificity | 95 percent CI |
|---|---|---|---|---|
| None | | | | |
| Wheeze | | | | |
| Crackle | | | | |
| Both | | | | |

| Summary metric | Value |
|---|---|
| Macro F1 | |
| Macro area under ROC | |
| Expected calibration error | |
| Operating threshold (wheeze) | |

## Confusion matrix

| Actual \ Predicted | None | Wheeze | Crackle | Both |
|---|---|---|---|---|
| None | | | | |
| Wheeze | | | | |
| Crackle | | | | |
| Both | | | | |

## Subgroup performance

| Subgroup | n | Bias | Limits of agreement |
|---|---|---|---|
| Female | | | |
| Male | | | |
| Age 18 to 40 | | | |
| Age over 40 | | | |
| Device A | | | |
| Device B | | | |

Empty subgroup cells are reported as not measured. An unmeasured subgroup is not a subgroup with no problem.

## Learned quality gate

| Measure | Value |
|---|---|
| Training subjects | |
| Operating point | |
| Coverage at operating point | |
| Error rate on accepted captures, with 95 percent CI | |
| Rule refusals overturned (must be 0) | |

## Voice assistant

| Measure | Language 1 | Language 2 |
|---|---|---|
| Command accuracy at 60 dB background | | |
| Verifier pass rate on adversarial suite | | |
| Sentences replaced by fixed template | | |
| Faithfulness rating, 50 answers | | |
| Time to first word p50 and p95 | | |
| Tokens per second | | |

## Accelerator assignment

| Model | Accelerator chosen | p95 latency | Thermal transitions in soak |
|---|---|---|---|
| Sound classifier | | | |
| Speech recogniser | | | |
| Language model | | | |

## Performance and endurance

| Measure | Value |
|---|---|
| Inference latency p50 | |
| Inference latency p95 | |
| Cold start | |
| Battery loss over 40 captures | |
| Thermal status transitions during soak | |
| Peak memory | |

## Limitations statement

The following paragraph is published with any result set, edited only to insert the actual numbers:

> Agreement was measured on [n] subjects in a quiet indoor setting on [device]. Limits of agreement were [x] to [y] breaths per minute. Sound classification performance was measured on a subject-wise held-out split of ICBHI 2017 and has not been evaluated in field conditions. Performance on other devices, in noise, and in children has not been measured.

## Sign-off

| Role | Name | Decision |
|---|---|---|
| ML lead | | Prepared |
| Clinical advisor | | Reviewed |
| Project lead | | Cleared for external use |
