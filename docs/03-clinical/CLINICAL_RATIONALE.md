# Clinical rationale

| Field | Value |
|---|---|
| Document ID | SAANS-CLN-001 |
| Version | 1.0 |
| Status | Draft, awaiting clinical advisor review |
| Owner | Clinical advisor (seat pending) |
| Audience | Clinical advisor, ML lead, evaluators |

> [!NOTE]
> This document argues why the measurement carries triage signal. It does not assert that the current implementation is accurate. Accuracy claims live in [results template](../05-validation/RESULTS_TEMPLATE.md) and nowhere else.

## Why respiratory rate is the right primary output

Respiratory rate is the first physiological variable to change in a deteriorating patient and the last to be recorded properly. It is a component of every early warning score in use, and it is the specific variable that the childhood illness protocol uses to decide referral. [R]

It also has a property that suits a phone instrument: it is a low-frequency, mechanically driven signal. Chest wall motion during quiet breathing sits in roughly the 0.1 to 1 Hz band, which is measurable by a consumer accelerometer resting on the sternum, and is far below the motion and acoustic interference that degrade other signals.

That combination, clinical importance plus physical measurability, is why the product leads with rate rather than with sound.

## Why breath sounds are secondary

Auscultation adds information that rate does not carry: whether the airway is narrowed, whether there is fluid. The evidence for its diagnostic value is substantial.

The evidence for its reliability between observers is not. Agreement between clinicians on whether a wheeze was present is moderate at best, and the disagreement concentrates exactly where triage decisions are hardest. [R]

A measurement with moderate inter-observer reliability, made by an untrained worker with a phone microphone, cannot carry protocol weight. It can inform a clinician. That distinction is the entire basis of [ADR-001](../04-engineering/adr/ADR-001-imu-primary-audio-advisory.md).

## The physiology the accelerometer captures

| Signal component | Frequency | What it represents | Treatment |
|---|---|---|---|
| Respiratory motion | 0.1 to 1 Hz | Chest wall displacement during breathing | Retained; this is the measurand |
| Cardiac ballistocardiogram | 1 to 10 Hz | Heartbeat transmitted through the chest wall | Attenuated by bandpass, residual used as a cross-check |
| Gross movement | 0 to 30 Hz, broadband | Posture change, tremor, handling | Detected as artefact; triggers gating |
| Sensor noise | broadband | Device electronics | Averaged out over the window |

The design rationale for sternum placement is that respiration dominates the low band there and the ballistocardiogram is comparatively small. Placement on the abdomen increases respiratory amplitude but adds digestive and postural noise. Placement on a limb captures almost nothing usable.

## Why thirty seconds

Rate is measured by counting cycles over a window. Shorter windows give faster answers and wider uncertainty; longer windows are uncomfortable for a child and invite movement.

A thirty second window captures roughly fifteen to twenty breaths at a normal rate, which is enough to estimate a mean rate and a variability term for a confidence band, while remaining short enough that an uncooperative patient can tolerate it. The implementation must state the window length wherever a rate is displayed, because a rate without its window is not a measurement.

## Limits of the method, stated plainly

| Limit | Effect | Mitigation |
|---|---|---|
| Irregular breathing | Confidence band widens; point estimate is misleading | Band displayed, never a bare number |
| Movement or crying in a child | Capture refused by the gate | Refusal path with retry guidance |
| Shallow breathing | Signal amplitude falls toward noise floor | Amplitude check in the gate; refusal rather than extrapolation |
| Obesity or chest wall thickness | Amplitude attenuation | Gate on signal energy, not on a fixed threshold derived from adults |
| Arrhythmia or cardiac artefact | Low-band contamination | Bandpass plus a cardiac-leak indicator in the quality score |
| Device placement drift | Mid-capture motion | Artefact detection terminates the window |

None of these limits is solved by a better model. They are solved by refusing to answer, which is why abstention is treated as the core design rather than as error handling.

## What would change this rationale

- If validation shows accelerometer rate agreement outside plus or minus 5 breaths per minute across a realistic population, the primary output becomes unviable and the product narrows to recording and comparison only.
- If a clinician panel determines that an advisory sound flag, even when labelled, would be acted upon as a diagnosis in practice, the flag is removed.

## References

Cited sources are listed once in [references](../08-appendix/REFERENCES.md). This document does not restate them.
