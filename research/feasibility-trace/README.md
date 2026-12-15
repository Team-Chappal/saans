# Feasibility trace

| Field | Value |
|---|---|
| Document ID | SAANS-RES-001 |
| Version | 1.1 |
| Status | Harness ready, no subject trace recorded |
| Owner | ML lead |
| Audience | Team, evaluators |

## Summary

This folder holds the single-subject feasibility trace: one 30 second chest accelerometer recording from a stock Android phone, analysed by `analyse_trace.mjs` and compared against a manual breath count taken over the same window. It is stage 0 of the [validation protocol](../../docs/05-validation/VALIDATION_PROTOCOL.md). It shows that the signal exists on a commodity phone. It is not an agreement study and is never quoted as one.

## What has been verified

| Check | Result | Label |
|---|---|---|
| Synthetic self test at 12, 18, 30, 45 and 55 breaths per minute | Each estimate within 1 breath per minute of the generated rate | [V] run on 2026-12-15, Node 26 |
| Synthetic self test at 8 breaths per minute | Refused: fewer than four full intervals in the analysed window | [V] run on 2026-12-15 |
| Semicolon CSV with decimal comma and irregular 101 Hz timestamps | Parsed and resampled to 100 Hz | [V] run on 2026-12-15 |
| A real chest trace from a phone | Not recorded, so there is nothing to label. The absence is the finding | none claimed |

## How to record a trace

1. Install phyphox on an Android phone. Open **Acceleration with g**. Do not use the "without g" experiment: breathing tilts the phone, and the tilt shows up as a change in the gravity projection, which the "without g" view removes.
2. Lie supine. Rest the phone flat on the sternum, screen up. Rest for two minutes.
3. A teammate starts a stopwatch and the phyphox recording together, then counts breaths silently for 30 seconds without watching the screen.
4. Stop the recording at 30 seconds or a little after. Export as CSV (any delimiter). Write the manual count on paper before looking at any output.
5. Save the CSV in this folder as `trace-YYYYMMDD-NN.csv`, with no name or identifier in the file name.

## How to analyse it

```text
node analyse_trace.mjs trace-20261215-01.csv --manual 9 --out .
```

The run writes `trace-20261215-01.json` with the rate, the confidence band, the cycle count and the gate statistics, and `trace-20261215-01.svg` with the filtered breathing signal and each detected cycle marked. Any Node release from 18 onwards works, with no packages to install.

The self test is:

```text
node analyse_trace.mjs --synthetic 18 --out selftest
```

It exits with status 1 if the estimate is more than 1 breath per minute from the generated rate.

## How to report it

Copy the numbers into the stage 0 table of the [results template](../../docs/05-validation/RESULTS_TEMPLATE.md) first, then quote them. The only permitted sentence is of this form:

> A 30 second chest accelerometer trace from one adult on [device] gave [x] breaths per minute against a manual count of [y]. One subject, one trace, no agreement statistic.

## Known limits of this harness

- Cycle detection uses upward zero crossings with hysteresis at 0.3 standard deviations and a 0.4 second refractory period. The thresholds are untuned.
- The first and last second are discarded to avoid filter edge effects, so the rate is estimated over about 28 seconds of a 30 second window.
- The gate statistics are computed and reported, but no refusal threshold is applied to a real trace, because no threshold has been calibrated.
