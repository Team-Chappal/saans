# Validation protocol

| Field | Value |
|---|---|
| Document ID | SAANS-VAL-001 |
| Version | 1.0 |
| Status | Draft, awaiting clinical advisor review |
| Owner | Clinical advisor (seat pending) |
| Audience | Clinical advisor, ML lead, evaluators |

## Summary

The primary study is an agreement study, not an accuracy study. Two blinded observers count breaths by hand while the device estimates rate. Agreement is summarised with Bland-Altman bias and 95 percent limits of agreement. This answers the only question that matters: can the instrument stand in for the count that the protocol already requires.

## Why agreement and not correlation

Correlation measures whether two methods move together. A method that is always double the other correlates perfectly and is useless. Agreement measures whether the numbers can be substituted, which is the actual claim.

Reporting a correlation coefficient for a replacement measurement is a methodological error, and its presence in a submission is a reliable signal that the study was not designed by someone who has done this before.

## Design

| Element | Specification |
|---|---|
| Type | Prospective agreement study |
| Setting | Quiet indoor space, seated or supine adult volunteers, phone resting on the sternum |
| Reference standard | Two independent observers counting cycles over the same 30 s window, blinded to the device output |
| Reference aggregation | Mean of the two observer counts. If they differ by more than 2 breaths per minute, a third count is taken and the median used |
| Index measurement | Device estimate from the same 30 s window |
| Blinding | Observers cannot see the screen; the operator cannot see the observer tallies until the window closes |
| Repeats | Two captures per subject, analysed as separate observations and also aggregated per subject |
| Exclusion | Capture refused by the quality gate. Refusals are counted and reported as coverage, not silently dropped |

## Analysis

| Quantity | Method | Reported as |
|---|---|---|
| Bias | Mean of device minus reference | breaths per minute, with 95 percent CI |
| Limits of agreement | Bias plus or minus 1.96 standard deviations | Lower and upper limit, with CI on each |
| Proportional bias | Regression of difference on mean | Slope with CI, so a rate-dependent error is visible |
| Coverage | Proportion of attempted captures accepted | Percentage |
| Repeatability | Within-subject standard deviation across the two captures | breaths per minute |

A rate-dependent error is the failure that a simple bias number hides, which is why the regression on the mean is included rather than left to a reviewer to ask for.

## Sample size

| Stage | Subjects | Purpose | Decision enabled |
|---|---|---|---|
| Stage 0 feasibility trace | 1 | Show that the breathing signal is visible in a stock phone accelerometer, using the [feasibility harness](../../research/feasibility-trace/README.md) | Whether the method exists on commodity hardware at all |
| Preliminary | 5 | Detect gross failure, size the limits | Whether to continue |
| Interim | 12 | Provisional limits with wide intervals | Whether to narrow the claim |
| Final | 30 | Reportable limits of agreement | Any external claim |

Five subjects cannot support a precision claim and will never be presented as one. The preliminary stage exists to fail fast, and the protocol says so in advance so that a small early sample cannot later be dressed up as a result. Stage 0 is weaker still: it is one trace, and it is reported only as "the signal is there".

## Paediatric pathway

Every stage above enrols adults. The IMCI thresholds the product applies are for children, so no statement about children follows from these stages. A separate paediatric agreement study is required before any such statement, under the review of the clinical advisor and any ethics process a partner requires.

| Element | Specification |
|---|---|
| Population | Children from 2 to 59 months presenting with cough or difficult breathing, in a facility setting |
| Reference standard | An expert panel counting breaths from a separate 60 second chest video, as in the UNICEF ARIDA agreement study [R]. The study video is recorded only under study consent and is held by the study, never by the app |
| Index measurements | Accelerometer mode, and camera mode if [ADR-004](../04-engineering/adr/ADR-004-contactless-infant-capture.md) is accepted |
| Primary outcome | Bland-Altman limits per mode, and agreement on the fast-breathing classification against the panel |
| Coverage | Reported per mode and per age band, because refusal rates in infants are the expected failure |

## Procedure

1. Explain the purpose in plain language and obtain verbal consent.
2. Record age band, sex, device model and posture. No names.
3. Seat the subject, rest for two minutes.
4. Place the phone on the sternum; mark placement with a removable dot so the second capture matches.
5. Start the capture. Both observers count silently for the same 30 s window.
6. Observers record tallies independently and do not speak until both have written.
7. Repeat once.
8. Debrief. Offer deletion of the record.

## What invalidates a session

| Condition | Why |
|---|---|
| Observer heard the device alarm or was shown the screen | Breaks blinding |
| Capture window and observation window do not align within 1 s | Compares different intervals |
| Subject spoke, laughed or moved during the window | Not a resting respiratory rate |
| Phone repositioned between the two reference counts | Different measurand |
| Observer counts differ by more than 2 and no third count was taken | Reference is indeterminate |

Invalid sessions are listed with their reason. A study that reports only valid sessions without stating how many were discarded is not reporting a study.

## Ethics and data

- Verbal consent per participant, documented as a boolean.
- No names, no contact details, no images.
- Audio stored encrypted on device, deleted at the end of the session unless the participant agrees to retention.
- No transmission at any point.
- This is a method-comparison exercise with no intervention and no diagnostic disclosure, so no clinical trial registration is claimed. If any deployment partner requires ethics review, their process governs and this protocol is subordinate to it.

## Reporting

Results are written into [results template](RESULTS_TEMPLATE.md). The template is empty by design. A number that appears in a pitch but not in the template is a number that has no study behind it.

## Thresholds for the claim

| Result | Permitted claim |
|---|---|
| Limits of agreement within plus or minus 3 breaths per minute at n of 30 or more | Rate may be described as agreeing closely with manual counting, with the limits quoted |
| Limits within plus or minus 5 | Rate may be described as suitable for triage ordering, with the limits quoted and the caveat stated |
| Limits wider than plus or minus 5 | Rate is described as a trend only. The referral decision reverts to the protocol's manual count, and the product's value narrows to recording |
