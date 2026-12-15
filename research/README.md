# Research and evidence

| Field | Value |
|---|---|
| Document ID | SAANS-RES-000 |
| Version | 1.1 |
| Status | Live |
| Owner | ML lead |
| Audience | ML lead, Android lead, reviewers |

Source extracts, measured data and working notes that support claims made in the documentation.

## Purpose

Documents in this repository are not allowed to assert what they cannot trace. This directory holds the trace: dataset extracts, study outputs, and notes recording what was checked and what was not.

## What lives where

| Path | Holds | Produced by |
|---|---|---|
| `evidence/agreement-study/` | Raw tallies, subject metadata, analysis output from the validation protocol | ML lead |
| `evidence/dataset-manifests/` | SHA-256 manifests for each corpus used, plus split files | ML lead |
| `evidence/device-soak/` | Thermal, battery and latency logs from each measured device | Android lead |
| `evidence/source-extracts/` | Quoted extracts from references, with the page or section named | Project lead |
| `feasibility-trace/` | The stage 0 harness and any real chest traces | ML lead |
| `analysis/` | A Python parity harness for the rate pipeline | ML lead |

The reference implementations in `../reference/` are code and tests, not measurements. They do not satisfy a row in this directory, and a passing test there is not a study result.

## Rules

- No participant identifiers. Pseudonyms only, and the mapping is never stored here.
- Every file is accompanied by the device, build hash and date it was produced with.
- A number quoted in a document must be findable here. If it is not, the document is wrong.

## Current state

`evidence/` is empty. No study has been run and no measurement has been taken. The directory exists so that outputs have an obvious home rather than being scattered.

What does exist is code: the stage 0 harness in `feasibility-trace/`, the parity harness in `analysis/`, and the reference implementations in `../reference/`. Their tests are reported in the [test and validation plan](../docs/04-engineering/TEST_AND_VALIDATION_PLAN.md), with the scope of each stated.
