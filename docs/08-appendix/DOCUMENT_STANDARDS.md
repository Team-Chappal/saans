# Document standards

| Field | Value |
|---|---|
| Document ID | SAANS-APP-002 |
| Version | 1.1 |
| Status | Binding |
| Owner | Project lead |
| Audience | Anyone writing or reviewing a document in this repository |

## Summary

Documents here state what is currently true, put the conclusion first, and label the confidence of every factual sentence. A document that sounds authoritative about something unmeasured is a defect, not a draft.

## Required header

Every document opens with a metadata table containing five fields: document identifier, version, status, owner, audience. Nothing else. A document with no owner has no one to correct it.

Which kinds carry it follows from the classification table below. Normative, descriptive and runbook documents open with the table. A historical document is append-only, so a version field means nothing and the date on each entry does the work instead. A reference document is identified by its path, and an accepted ADR carries status and date in its own template.

## Evidence labels

| Label | Use when | Consequence if absent |
|---|---|---|
| [V] | The claim is checkable inside this repository: a file, a test, a measurement | A reviewer cannot distinguish it from an assumption |
| [R] | An external source listed in [references](REFERENCES.md) supports it | The claim is unsourced |
| [A] | It is an assumption whose failure would change a decision | The reader treats a guess as a fact |
| [T] | It is a target, not a measurement | The reader believes a goal has been met |

Unlabelled numbers are treated as defects in review.

## Writing rules

1. **Conclusion first.** Every document, section and paragraph opens with what came out of it, not with how it was approached.
2. **One fact, one home.** A number lives in exactly one document. Everything else links to it. If a figure appears twice, one of the copies will be wrong within a week.
3. **No unverifiable adjectives.** *Fast*, *accurate*, *revolutionary* are removed or replaced with a number and a source.
4. **Name the gap.** "Not measured yet" is a valid sentence. A plausible estimate presented as a measurement is not.
5. **Costs as well as benefits.** Any proposal names what it costs, including support load and review time.
6. **Sentence-case headings.** No title case, no all caps.
7. **No dash punctuation.** Use commas, colons, semicolons, parentheses or a spaced hyphen as an aside marker. Ranges use a plain hyphen.
8. **No narrative delivery status.** Do not describe phases, tickets or plan references in prose. A document states current behaviour; the reason for a change belongs in the change log.
9. **British spelling**, except in quoted material, proper nouns and code identifiers.
10. **Acronyms expanded on first use**, because documents are read out of order.

The one exception to the one-fact-one-home rule is a filing text. A submission is pasted into a form and leaves the repository, so it quotes its figures and names the owning document in its source-check table. The exception is narrow: it covers the submission and the pitch script, not a second internal document.

## Documents are classified before editing

| Kind | Examples here | Edit rule |
|---|---|---|
| Normative | Claims and boundaries, document standards, ADRs | Do not weaken to match practice. Record the deviation instead |
| Descriptive | Architecture, signal processing, protocol alignment | Update to match what the implementation actually does |
| Historical | Change log, accepted ADRs | Never rewritten. Corrections are new entries |
| Runbook | Finale build plan, demo script | Update to what was actually run and worked |
| Reference | References, glossary, this index | Exhaustive, with status for every entry |

## Prohibited language

The prohibited clinical terms are listed in [claims and boundaries](../03-clinical/CLAIMS_AND_BOUNDARIES.md) and are enforced there, not here. That document is the owner. The machine-checkable part is executed by the command below; the review-only part is named in that document.

## Architecture decisions

Significant decisions are recorded as ADRs in `docs/04-engineering/adr/`, numbered sequentially, with status, date, context, decision, alternatives considered and consequences. An accepted ADR is not edited. It is superseded by a new one, and the [decision log](../01-charter/DECISION_LOG.md) records the succession.

## Running the rules

`node tools/check.mjs` executes the mechanical part of this document and of the claims boundary: relative links, dash punctuation, prohibited terms, header metadata, the absence of a network permission, and index coverage. It also asserts that the IMCI thresholds in the decision code match the table in [protocol alignment](../03-clinical/PROTOCOL_ALIGNMENT.md), because that is the one number that cannot be single-sourced and therefore has to be checked instead of trusted. It exits non-zero on a failure, and it prints what failed.

`node --test reference/test/` runs the reference implementation tests. Neither command installs a package or opens a socket.

## Review checklist

Before a document is considered finished:

- [ ] Header metadata present and accurate.
- [ ] Every factual sentence carries an evidence label.
- [ ] Every external source exists in references and has a verification status.
- [ ] No figure appears in two documents, except in a filing text.
- [ ] No prohibited clinical term anywhere.
- [ ] No dash punctuation.
- [ ] Headings in sentence case.
- [ ] Every relative link resolves.
- [ ] `node tools/check.mjs` passes.
- [ ] `node --test reference/test/` passes.
- [ ] The weakest claim in the document is still weaker than the strongest evidence in it.

A document that fails the last box is the most dangerous kind: it is well formatted and wrong.
