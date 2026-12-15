# Data and privacy

| Field | Value |
|---|---|
| Document ID | SAANS-ENG-004 |
| Version | 1.0 |
| Status | Draft |
| Owner | Android lead |
| Audience | Engineering, legal, programme buyers |

## Summary

SAANS processes health data on a device and does not transmit it. That single architectural fact removes most categories of risk that comparable products carry, and it is enforced by the absence of a network permission rather than by policy.

## Data inventory

| Data | Source | Sensitivity | Where it lives | Retention |
|---|---|---|---|---|
| Accelerometer samples | Sensor | Low on its own, health-linked in context | Memory only | Discarded after feature extraction |
| Breath audio | Microphone | High. Biometric and potentially identifying | Encrypted local store | Configurable, default 30 days |
| Derived rate and flags | Computation | High in aggregate | Encrypted local store | Default 30 days |
| Capture metadata (duration, quality, refusals) | Computation | Low | Encrypted local store | Default 90 days |
| Patient pseudonym | Generated locally | Pseudonymous, not anonymous | Encrypted local store | With the record |
| No patient name, phone number or address | Not collected | Not applicable | Not stored | Not applicable |

The pseudonym is generated on the device and is not linked to any identifier held elsewhere. It supports the next-visit comparison requirement without creating a record that can be re-identified from the device alone.

## Consent and disclosure

- The worker obtains verbal consent before capture, in the local language, using a fixed script.
- The screen states, in one line, that the recording stays on the phone.
- Consent is recorded as a boolean on the record. A record without consent is not created.

## Protection

| Control | Implementation |
|---|---|
| Encryption at rest | Platform keystore-backed key, the audio and records encrypted with it |
| Encryption in transit | Not applicable. No transmission path exists |
| Access control | Device screen lock plus an application-level unlock |
| Export | No bulk export by default. Any future export is an explicit, per-record, user-initiated action with a stated warning |
| Deletion | Per-record deletion and a full wipe, both reachable in two taps |
| Backup exclusion | Records excluded from cloud backup |

Cloud backup exclusion matters and is often missed: a device that encrypts locally but allows an automatic backup has effectively transmitted the data.

## Regulatory mapping

| Requirement | How this design meets it |
|---|---|
| Purpose limitation | Records exist for referral comparison, and nothing else consumes them |
| Data minimisation | No names, no contacts, no location, no identifiers beyond a local pseudonym |
| Storage limitation | Default retentions expressed in days, enforced by a scheduled local job |
| Security safeguards | Encryption at rest, no transmission, access control |
| Consent | Obtained and recorded per capture |
| Breach notification burden | Removed by construction while no transmission path exists |

This mapping is a design position, not a legal opinion, and it requires review by counsel before any deployment with a public health body.

## Threat model

| Threat | Vector | Mitigation |
|---|---|---|
| Record theft from a lost device | Physical | Encryption plus screen lock; retention limits exposure |
| Re-identification | Local data | Pseudonym with no external mapping; no names stored |
| Malicious export by an insider | Application | No bulk export; per-record action with visible warning |
| Silent transmission by a future contributor | Code change | Network permission absent; a CI check fails the build if it appears |
| Model or app tampering | Supply chain | Artefact hashes recorded; signed builds for any distribution |

The fourth row is the one that matters in a team setting. A privacy property that lives only in a document decays. A privacy property enforced by a build check does not.

## What would change this document

- Any requirement for cross-device sync.
- Any requirement for remote clinician review of recordings.
- Any deployment inside a hospital information system.

Each would introduce a transmission path, and each would require a new ADR superseding [ADR-003](adr/ADR-003-on-device-only.md), plus a data protection assessment.
