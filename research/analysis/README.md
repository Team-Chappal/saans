# Rate from accelerometer: Python parity harness

| Field | Value |
|---|---|
| Document ID | SAANS-RES-002 |
| Version | 1.1 |
| Status | Written, not executed in this environment |
| Owner | ML lead |
| Audience | ML lead, Android lead |

## Role

The canonical reference implementation of the rate pipeline is [analyse_trace.mjs](../feasibility-trace/analyse_trace.mjs), the zero-dependency harness that the self tests and the stage 0 trace use. This Python port exists so that the ML work has a second implementation to compare against, and so that the reporting pipeline has something to diff against when a number looks wrong.

Both implement the same algorithm from the [signal processing specification](../../docs/04-engineering/SIGNAL_PROCESSING_SPEC.md): detrend, bandpass at 0.1 to 1.0 Hz, project onto the axis of maximum respiratory variance, find upward zero crossings with hysteresis at plus and minus 0.3 standard deviations, apply a 0.4 s refractory period, and take the median cycle interval.

There is no rectification and no envelope. An earlier version of this file rectified the signal before counting peaks, which is the design that decision D-13 removed, because a rectified envelope turns each trough into a second peak and doubles the count.

## What this proves, and what it does not

**Proves:** the pipeline can be written twice from the same specification, and the Python self test recovers known rates from 12 to 55 breaths per minute within 1 breath per minute and refuses a flat trace.

**Does not prove:** clinical agreement, population performance, anything about children, or parity with the Node harness. Parity is not yet measured, because this file has not been run.

Do not describe any output of this harness as validation. The correct sentence is the one in the [feasibility trace](../feasibility-trace/README.md): a trace reproduced a manual count, one subject, no agreement statistic.

## Status

Not executed in the environment that produced version 1.2, because Python was not installed there. It is therefore reported as unverified, and no result from it is quoted anywhere in this repository. The Node harness is the verified one.

## Procedure, about twenty minutes

1. Install phyphox (free, no account) on any Android phone.
2. Open the raw accelerometer experiment. Set the rate to 100 Hz if the app offers it.
3. Recline the volunteer, seated or supine, and let them rest two minutes.
4. Place the phone flat on the sternum. Face up is fine, because the analyser projects onto the axis of maximum respiratory variance and does not care how the phone is oriented.
5. Start the recording and a stopwatch at the same moment. A second person counts breaths silently for exactly thirty seconds.
6. Stop. Export the CSV. Name it with the subject pseudonym and trial number, for example `S01-t1.csv`.
7. Repeat once. Two trials per subject is the minimum that shows repeatability.
8. Run the analyser with the count, not with a rate:

```bash
python research/analysis/rate_from_accelerometer.py data/S01-t1.csv --manual 17 --out plots/S01-t1.png
```

9. The script converts the count to a rate over the capture window before subtracting, because a count of 17 over thirty seconds is 34 breaths per minute, not 17. If the rates differ by more than two breaths per minute, do not hide it. That difference is the finding.

## Verifying the analyser before trusting it

```bash
python research/analysis/rate_from_accelerometer.py --selftest
```

The self test generates synthetic traces at known rates, adds heartbeat, drift and noise, runs the full pipeline, and asserts each recovered rate is within one breath per minute. It also feeds a flat trace and asserts a refusal rather than a number.

The Node harness additionally asserts refusal at 8 breaths per minute, which is a borderline fixture: whether four cycles fit the analysed window depends on phase. The canonical harness owns that edge case, and this port does not duplicate it.

If the self test fails, the harness is broken and no result from it means anything.

## Output

| Field | Meaning |
|---|---|
| `rate_bpm` | Median of instantaneous cycle intervals, converted to breaths per minute |
| `cycles` | Number of detected cycles in the analysed window |
| `window_s` | Capture window length, read from the file rather than assumed |
| `analysed_s` | Analysed window after the first and last second are discarded |
| `band_power_ratio` | Fraction of energy inside the respiratory band; a low value means the trace is mostly noise |
| `interval_dispersion_s` | Interquartile range of cycle intervals, which widens the confidence band |
| `quality_ok` | Whether the trace passes the gate checks this harness implements |

## Command reference

| Flag | Purpose |
|---|---|
| `csv` | Input file. Two or more numeric columns; the first is treated as time if it is monotonic |
| `--manual` | The human breath count, converted to a rate over the capture window |
| `--out` | Path for the plot |
| `--window` | Analysis window in seconds, default 30 |
| `--selftest` | Run the synthetic check and exit |

## Parity rule

Given the same samples, this port and the Node harness must produce the same rate within 0.1 breaths per minute. A divergence is a bug in the port, not a tolerance to widen. The parser differs (this one resamples any numeric CSV, the Node one expects time, x, y, z), so parity is defined on the resampled signal, not on the file.

## Rules

- No names in filenames. Pseudonym and trial only.
- Keep the CSV. A plot without the raw trace is a picture, not evidence.
- Record the device model next to every result, because the result belongs to the device as much as to the method.
- Never average away a bad trial. Report exclusions with reasons, as the validation protocol requires.
