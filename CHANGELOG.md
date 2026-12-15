# Changelog

Append only. Earlier entries are never edited or collapsed, because the log is the only record of why something changed.

## 1.0, 2026-12-15

**Added**

- Documentation set covering charter, product, clinical, engineering, validation, delivery and operations.
- Three architecture decision records: motion as the protocol signal, abstention as a core design, on-device only.
- Validation protocol defining an agreement study with Bland-Altman analysis and a subject-wise evaluation split.
- Results template, left empty deliberately, so that no number can be quoted before it is recorded.
- Round 1 submission variants with an axis mapping and a prohibited-language check.
- Finale build plan with a thirty hour schedule, role split and a pre-agreed cut order.

**Changed**

- Withdrew the dual-microphone beamforming claim from the signal processing specification. A 15 cm aperture cannot resolve lung-sound frequencies, so the claim was false. Recorded as a closed risk and as decision D-06.
- Removed all tuberculosis framing from product, clinical and submission documents. No public tuberculosis-labelled corpus exists, so the claim could not be supported. Recorded as decision D-07.
- Reordered the product so that accelerometer-derived respiratory rate carries the protocol decision and sound classification is advisory only.

**Known gaps at this version**

- Android application not implemented.
- Validation harness not implemented.
- Preliminary agreement study not run.
- Clinical advisor seat not filled.
- Three references listed but not yet opened, tracked as citation debt in the references document.

## 1.1, 2026-12-15

**Added**

- Reference rate pipeline and stage 0 feasibility harness in `research/feasibility-trace/`, with no dependencies. Synthetic self tests at 12, 18, 30, 45 and 55 breaths per minute each land within 1 breath per minute; 8 breaths per minute is refused for too few cycles.
- ADR-004 (proposed): contactless camera capture for infants, frames never stored.
- ADR-005 (accepted): on-device voice assistant for hands-free control, spoken card and grounded explanation, with an output verifier and no path to the decision.
- ADR-006 (accepted): learned quality gate above a rule floor, shipped disabled until study data exists.
- Requirements FR-13 to FR-17 and NFR-09 to NFR-11, each with a test row, and an adversarial prompt suite for the verifier.
- Stage 0 and paediatric pathway in the validation protocol; matching empty tables in the results template.
- Named comparables (UNICEF ARIDA devices, Swaasa, Google Fit, smartphone inertial sensing research) and references REF-17 to REF-24.
- Risks R-17 to R-21.

**Changed**

- Round 1 submission rewritten. The impact case now leads with childhood pneumonia burden, because the decision SAANS performs is the IMCI childhood breath count (D-11).
- Withdrew the sentence claiming a five-subject study had been reported. The study has not been run (D-12).
- Removed rectification from the rate pipeline in the signal processing specification. A rectified envelope doubles the breath count; cycles are now found by zero crossings with hysteresis (D-13).
- Submission and pitch copy use "never names a disease" in place of the old boundary line, which contained a term on the mechanical prohibited list (D-14).
- Dropped "recording stethoscope" from the README and the submission, because a phone lying flat does not hold its microphone against the chest.
- Demo script extended to two minutes with a voice-started capture and a spoken explanation; finale cut order updated.

**Known gaps at this version**

- Android application not implemented.
- No real chest trace recorded.
- Clinical advisor seat not filled. ADR-005 templates and the submission's mechanism descriptions await advisor review.
- ADR-001 is unchanged, as an accepted ADR. If ADR-004 is accepted, the decision log records the succession.
- REF-13 and the primary source behind REF-24 not yet opened.

## 1.2, 2026-12-15

**Added**

- `tools/check.mjs`: repository checks that execute the documentation rules. Relative links, dash punctuation, prohibited terms, header metadata, the absence of a network permission, and index coverage. It exits non-zero on a failure, so claim discipline is a command rather than a habit.
- `reference/`: an executable reference implementation of the decision layer, the output verifier with its adversarial fixtures, the Bland-Altman agreement analysis, an end-to-end demonstration of the whole path from a synthetic trace to a spoken card, and a test suite on the Node test runner. No dependencies, no install step, no network.
- `design/refusal-taxonomy.md`: the single home for refusal and downgrade codes, their wording, retry behaviour and recorded fields. Three documents already referenced a refusal taxonomy that did not exist.
- Coverage reported as a Wilson score interval, and pooled within-subject repeatability, in the agreement analysis.
- Decision-log entries D-16 and D-17, and reference REF-25 for the interval method.
- `package.json` with test, check and demo scripts, and no dependencies.
- The repository entry point now opens with a five minute route for a reviewer, and a table that maps each event scoring axis to the evidence and to the gap beside it.

**Changed**

- The one-sentence boundary now reads "It never names a disease". The old line used a verb on the prohibited list, inside the document that owns that list, and had survived D-14 in three other files. All four are corrected.
- The rewrite table in claims and boundaries no longer recommends a phrase that version 1.1 withdrew, because a phone lying flat does not hold its microphone against the chest.
- The charter now leads with the childhood pneumonia referral decision instead of adult tuberculosis incidence, in line with D-07 and D-11.
- Removed the NTEP mapping from protocol alignment, the glossary entry that supported it, and the tuberculosis burden row from the market case. Version 1.1 recorded that the framing was gone, but three documents still carried it; this entry finishes the removal. The two sources that supplied it are retained in references as provenance only, marked as used by no current claim.
- The Python analysis harness uses zero-crossing cycle detection with hysteresis, matching D-13, and converts the manual count to a rate before subtracting. It is reported as unverified because Python was not available in the environment that produced this version.
- The PRD, the interface requirements and FR-06 now require the card to state when the confidence band crosses the applied threshold. The decision still follows the point estimate.
- Document standards now state the header exemptions and the filing-text exception to one-fact-one-home, and require the check command before a document is called finished.
- Header metadata added to the glossary, the documentation index, the research readmes, the design readme and the diagrams readme.
- Roadmap status, test plan status and the finale backup-demo hour are corrected.

**Fixed**

- The README, the PRD and the glossary no longer carry the forbidden verb.
- The signal specification no longer uses a claim verb in a gate row, which the mechanical check read as a clinical assertion.
- The finale plan said the backup demo was recorded at hour 20 while its own table said 21 to 22.
- The research readme described its subdirectories at the wrong level relative to the repository map.
- The stage 0 trace row was labelled as a target when the trace had simply not been recorded.
- The README described the triage threshold as 50 breaths per minute under one year, which is not the IMCI band. The band is tabulated in protocol alignment and the README no longer restates it.

**Known gaps at this version**

- Android application not implemented.
- No real chest trace recorded.
- Clinical advisor seat still open. The reference verifier and the refusal strings await review.
- The Python parity harness has not been executed.
- The reference verifier is English-centric and does not handle Devanagari numerals.
- The reference tests constrain arithmetic and rules, not a device, a model or a patient.

## 1.3, 2026-12-15

**Added**

- `film/saans-story/`: "One Breath at a Time", a 96 second story film in the Mid-century Cartoon style of Lemo-Opuscar, with its treatment, source, credits, subtitles and build script. The miscount it shows is an illustrative example, and the phone screens are a concept interface.
- `film/saans-launch/`: an earlier keynote-style cut of the same story.
- `assets/media/`: a looping preview of the film.
- The repository entry point now opens with the film preview, linked to the film on YouTube, and links the pitch deck.
