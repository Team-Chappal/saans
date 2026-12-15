#!/usr/bin/env python3
"""Estimate a resting breathing rate from a chest accelerometer trace.

This is the Python parity harness. The canonical reference implementation is
research/feasibility-trace/analyse_trace.mjs, and this port exists so that the
ML work and the reporting pipeline have a second implementation to compare
against. The algorithm is the one in the signal processing specification:

    detrend, bandpass 0.1 to 1.0 Hz, project onto the axis of maximum
    respiratory variance, find upward zero crossings with hysteresis at
    plus and minus 0.3 standard deviations and a 0.4 s refractory period,
    take the median cycle interval.

There is no rectification and no envelope. A rectified envelope of a
zero-mean breathing signal turns each trough into a second peak and doubles
the count, which is why decision D-13 removed it.

Usage
    python rate_from_accelerometer.py data/S01-t1.csv --manual 17 --out plots/S01-t1.png
    python rate_from_accelerometer.py --selftest

Requires numpy and scipy. matplotlib is optional and only used for --out.

Status: this file has not been executed in the environment that produced
version 1.2, because Python was not installed there. It is reported as
unverified rather than as passing. The Node harness is the verified one.
"""

from __future__ import annotations

import argparse
import math
import os
import sys

import numpy as np
from scipy import signal

FS = 100.0
BAND = (0.1, 1.0)
HYSTERESIS_SD = 0.3
REFRACTORY_S = 0.4
MIN_WINDOW_S = 25.0
MAX_WINDOW_S = 90.0
MIN_CYCLES = 4


def resample_uniform(t: np.ndarray, x: np.ndarray, fs: float = FS) -> np.ndarray:
    """Resample onto a uniform grid at fs. Returns the resampled signal."""
    if t.size != x.size:
        raise ValueError("time and signal length differ")
    if t.size < 2:
        raise ValueError("not enough samples")
    duration = float(t[-1] - t[0])
    if duration <= 0:
        raise ValueError("time column is not increasing")
    n = int(round(duration * fs)) + 1
    grid = np.linspace(t[0], t[-1], n)
    return np.interp(grid, t, x)


def prepare(sig: np.ndarray, fs: float = FS) -> np.ndarray:
    """Detrend, then bandpass into the respiratory band. No rectification."""
    detrended = signal.detrend(sig)
    nyq = fs / 2.0
    b, a = signal.butter(4, [BAND[0] / nyq, BAND[1] / nyq], btype="band")
    return signal.filtfilt(b, a, detrended)


def trim(sig: np.ndarray, fs: float = FS) -> np.ndarray:
    """Drop the first and last second, where filter edge effects live."""
    edge = int(round(fs))
    if sig.size <= 2 * edge:
        return sig
    return sig[edge:-edge]


def cycles(band: np.ndarray, fs: float = FS) -> np.ndarray:
    """Upward zero crossings with hysteresis and a refractory period."""
    spread = float(np.std(band))
    if spread == 0.0:
        return np.array([], dtype=int)
    high = HYSTERESIS_SD * spread
    low = -HYSTERESIS_SD * spread
    armed = bool(band[0] < low)
    indices: list[int] = []
    last = None
    for i in range(1, band.size):
        if band[i] < low:
            armed = True
        if armed and band[i] > high:
            if last is None or (i - last) / fs >= REFRACTORY_S:
                indices.append(i)
                last = i
            armed = False
    return np.array(indices, dtype=int)


def analyse(sig: np.ndarray, fs: float = FS) -> dict:
    band = trim(prepare(sig, fs), fs)
    idx = cycles(band, fs)

    duration = len(sig) / fs
    analysed = len(band) / fs
    if idx.size >= MIN_CYCLES:
        intervals = np.diff(idx) / fs
        rate = 60.0 / float(np.median(intervals))
        dispersion = float(np.subtract(*np.percentile(intervals, [75, 25])))
    else:
        rate = float("nan")
        dispersion = float("nan")

    detrended_var = float(np.var(signal.detrend(sig)))
    band_var = float(np.var(band))
    ratio = band_var / detrended_var if detrended_var > 0 else 0.0

    quality_ok = bool(
        MIN_WINDOW_S <= duration <= MAX_WINDOW_S
        and idx.size >= MIN_CYCLES
        and ratio >= 0.15
        and math.isfinite(rate)
        and 6.0 <= rate <= 60.0
    )

    return {
        "rate_bpm": rate,
        "cycles": int(idx.size),
        "window_s": duration,
        "analysed_s": analysed,
        "band_power_ratio": ratio,
        "interval_dispersion_s": dispersion,
        "quality_ok": quality_ok,
        "_band": band,
        "_cycles": idx,
    }


def parse_csv(path: str) -> tuple[np.ndarray, np.ndarray]:
    """Load a phyphox-style CSV. Returns (time, three axis array)."""
    raw_rows: list[list[float]] = []
    with open(path, "r", encoding="utf-8", errors="replace") as handle:
        for line in handle:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            parts = [p for p in line.replace(";", ",").split(",")]
            values: list[float] = []
            for part in parts:
                part = part.strip()
                if part == "":
                    continue
                try:
                    values.append(float(part))
                except ValueError:
                    values = []
                    break
            if values:
                raw_rows.append(values)

    if not raw_rows:
        raise ValueError("no numeric rows found in " + path)

    width = min(len(r) for r in raw_rows)
    matrix = np.array([r[:width] for r in raw_rows], dtype=float)
    matrix = matrix[np.all(np.isfinite(matrix), axis=1)]
    if matrix.shape[0] < 10:
        raise ValueError("too few numeric rows")

    first = matrix[:, 0]
    looks_like_time = bool(np.all(np.diff(first) > 0) and (first[-1] - first[0]) < 10_000)

    if looks_like_time:
        t = first - first[0]
        axes = matrix[:, 1:4] if matrix.shape[1] >= 4 else matrix[:, 1:]
    else:
        axes = matrix[:, 0:3] if matrix.shape[1] >= 3 else matrix[:, :1]
        t = np.arange(axes.shape[0]) / FS

    if axes.ndim == 1:
        axes = axes.reshape(-1, 1)
    if axes.shape[1] == 0:
        raise ValueError("no signal columns found")

    return t.astype(float), axes.astype(float)


def pick_axis(t: np.ndarray, axes: np.ndarray) -> np.ndarray:
    """Project onto the axis with the most respiratory-band energy."""
    best = None
    best_score = -1.0
    for index in range(axes.shape[1]):
        uniform = resample_uniform(t, axes[:, index])
        score = float(np.var(prepare(trim(uniform))))
        if score > best_score:
            best_score = score
            best = uniform
    return best


def synthetic(bpm: float, duration: float = 32.0, fs: float = FS, seed: int = 42) -> np.ndarray:
    """A chest trace with breathing, heartbeat, slow drift and sensor noise."""
    rng = np.random.default_rng(seed)
    t = np.arange(int(duration * fs)) / fs
    breath = 0.02 * np.sin(2 * np.pi * (bpm / 60.0) * t + 0.3 * np.sin(2 * np.pi * 0.05 * t))
    cardiac = 0.004 * np.sin(2 * np.pi * 1.2 * t)
    drift = 0.01 * np.sin(2 * np.pi * 0.02 * t)
    noise = 0.003 * rng.standard_normal(t.size)
    return breath + cardiac + drift + noise


def selftest() -> int:
    """Recover known rates, and refuse a trace with no breathing in it."""
    failures = 0
    for bpm in (12.0, 18.0, 30.0, 45.0, 55.0):
        result = analyse(synthetic(bpm))
        rate = result["rate_bpm"]
        ok = math.isfinite(rate) and abs(rate - bpm) <= 1.0 and result["quality_ok"]
        print("  %2.0f bpm -> %s (cycles %d, quality %s) %s"
              % (bpm, "no rate" if not math.isfinite(rate) else "%.1f bpm" % rate,
                 result["cycles"], result["quality_ok"], "pass" if ok else "FAIL"))
        failures += 0 if ok else 1

    flat = np.zeros(int(32 * FS))
    flat_result = analyse(flat)
    refused = not math.isfinite(flat_result["rate_bpm"]) and not flat_result["quality_ok"]
    print("  flat trace -> %s %s"
          % ("refused" if refused else "produced a rate", "pass" if refused else "FAIL"))
    failures += 0 if refused else 1

    print("  RESULT: %s" % ("pass" if failures == 0 else "%d FAIL" % failures))
    return 0 if failures == 0 else 1


def maybe_plot(out_path: str, result: dict) -> None:
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except Exception:
        print("note: matplotlib unavailable, plot skipped")
        return

    directory = os.path.dirname(out_path)
    if directory:
        os.makedirs(directory, exist_ok=True)

    band = result["_band"]
    idx = result["_cycles"]
    t = np.arange(band.size) / FS
    fig, ax = plt.subplots(figsize=(10, 4))
    ax.plot(t, band, linewidth=0.8, label="bandpassed 0.1-1.0 Hz")
    if idx.size:
        ax.plot(t[idx], band[idx], "o", markersize=4, label="detected cycles")
    ax.set_xlabel("seconds")
    ax.set_ylabel("acceleration (arbitrary units)")
    ax.set_title("rate %s bpm, %d cycles, quality %s"
                 % ("%.1f" % result["rate_bpm"] if math.isfinite(result["rate_bpm"]) else "none",
                    result["cycles"], result["quality_ok"]))
    ax.legend(loc="upper right", fontsize=8)
    fig.tight_layout()
    fig.savefig(out_path, dpi=140)
    plt.close(fig)
    print("plot: " + out_path)


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description="Estimate breathing rate from chest accelerometer data.")
    parser.add_argument("csv", nargs="?", help="CSV export, for example a phyphox raw accelerometer file")
    parser.add_argument("--manual", type=float, default=None,
                        help="human breath count over the same window, converted to a rate before comparison")
    parser.add_argument("--out", default=None, help="path for the plot")
    parser.add_argument("--window", type=float, default=30.0, help="analysis window in seconds")
    parser.add_argument("--selftest", action="store_true", help="run the synthetic check and exit")
    args = parser.parse_args(argv)

    if args.selftest:
        return selftest()

    if not args.csv:
        parser.print_help()
        return 2

    t, axes = parse_csv(args.csv)
    uniform = pick_axis(t, axes)

    limit = int(args.window * FS)
    if len(uniform) > limit:
        uniform = uniform[:limit]

    result = analyse(uniform)

    print("file: " + args.csv)
    print("rate_bpm: %s" % ("%.2f" % result["rate_bpm"] if math.isfinite(result["rate_bpm"]) else "refused"))
    print("cycles: %d" % result["cycles"])
    print("window_s: %.2f" % result["window_s"])
    print("analysed_s: %.2f" % result["analysed_s"])
    print("band_power_ratio: %.3f" % result["band_power_ratio"])
    print("quality_ok: %s" % result["quality_ok"])

    if args.manual is not None:
        manual_rate = (args.manual * 60.0) / result["window_s"]
        print("manual_count: %.0f breaths" % args.manual)
        print("manual_rate_bpm: %.2f" % manual_rate)
        if math.isfinite(result["rate_bpm"]):
            print("difference_bpm: %+.2f" % (result["rate_bpm"] - manual_rate))
        else:
            print("difference_bpm: not applicable, no rate produced")

    if args.out:
        maybe_plot(args.out, result)

    return 0 if result["quality_ok"] else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
