# Diagrams

| Field | Value |
|---|---|
| Document ID | SAANS-APP-004 |
| Version | 1.1 |
| Status | Live |
| Owner | Project lead |
| Audience | Anyone exporting a diagram from this repository |

Exported source for diagrams referenced in the documentation.

## Naming

`<document-id>-<slug>.<ext>`, for example `SAANS-ENG-001-architecture.svg`. The document identifier makes it possible to find the owner of a diagram without searching the whole repository.

## Status

| Diagram | Source of truth | Exported |
|---|---|---|
| Architecture component map | `docs/04-engineering/ARCHITECTURE.md` (embedded Mermaid) | Not required |
| Capture to decision flow | `docs/04-engineering/ARCHITECTURE.md` (embedded Mermaid) | Not required |
| Signal pipeline stages | `docs/04-engineering/SIGNAL_PROCESSING_SPEC.md` (table) | Not required |

Diagrams are kept as embedded Mermaid inside the owning document wherever possible, because an exported image drifts from the text that describes it and nothing shows the divergence. A separate file is created only when a diagram must be presented outside the repository.

## Rule

If a diagram is exported, the owning document names the file and the export date. A diagram without a stated source is decoration.
