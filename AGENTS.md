# Repository guide for agents

Conventions for any AI agent working in this repository. Human contributors follow the same rules.

## Before writing anything

1. Read [document standards](docs/08-appendix/DOCUMENT_STANDARDS.md).
2. Read [claims and boundaries](docs/03-clinical/CLAIMS_AND_BOUNDARIES.md). It is binding on all copy, including code strings, slides and demo scripts.
3. Check whether the fact you are about to write already lives somewhere. If it does, link to it instead of restating it.

## Hard rules

- **Never state an unmeasured result as a measurement.** Use the evidence labels: [V], [R], [A], [T].
- **Never introduce a prohibited clinical term.** The list is in the claims document.
- **Never add a network permission** or any transmission path. This would void a core architectural claim and requires a superseding ADR first.
- **Never edit an accepted ADR.** Write a new one that supersedes it.
- **Never rewrite changelog history.** Append a dated entry.
- **No dash punctuation** in prose. Use commas, colons, parentheses, or a spaced hyphen as an aside.
- **Sentence-case headings.**

## Where things belong

| If you are writing | It goes in |
|---|---|
| A new requirement | `docs/02-product/PRD.md`, with a matching test row in the test plan |
| A clinical assertion | `docs/03-clinical/`, and it needs clinical advisor review before it appears in any artefact |
| A measurement | `docs/05-validation/RESULTS_TEMPLATE.md` first, then quoted elsewhere |
| A design decision with alternatives | A new ADR in `docs/04-engineering/adr/`, plus a row in the decision log |
| A new external source | `docs/08-appendix/REFERENCES.md`, with verification status |
| A schedule change | `docs/06-delivery/ROADMAP.md` |

## Commands

The application is not implemented. Once the Android module exists, the intended commands are `./gradlew :app:assembleDebug`, `adb install -r app-debug.apk`, and a device soak script. Do not document commands as working until they have been run.

## Verification before claiming completion

Run both, and paste the output rather than the conclusion:

```text
node tools/check.mjs
node --test reference/test/
```

`tools/check.mjs` resolves every relative link, rejects dash punctuation and headerless documents, searches for prohibited terms, fails on a network permission, and fails on a document that the index does not route. The test command runs the reference implementation tests.

Then confirm by hand what the machine cannot see:

- Every figure labelled.
- Any claim about behaviour traceable to a file that exists.

If a check cannot be run, say so. An unchecked claim is not a passed check.
