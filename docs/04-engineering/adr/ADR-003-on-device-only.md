# ADR-003: No network edge exists in the architecture

## Status

Accepted

## Date

2026-12-15

## Context

Health data is sensitive, the deployment environment frequently has no usable connectivity, and the buyers are public health bodies with procurement obligations that include data protection review.

Three architectures were available: cloud inference, hybrid with opportunistic upload, and on-device only.

## Decision

The application performs all capture, inference and storage on the device. It does not declare the network permission in its manifest. There is no server component, no account, and no sync.

## Alternatives Considered

### Cloud inference with an on-device fallback

- Pros: larger models, easier updates, centralised analytics.
- Cons: the fallback path is the one that runs in the field, so the primary path is never exercised where it matters. It also creates a transmission path for health data, a breach notification obligation, and a dependency on connectivity that the setting cannot supply.
- Rejected: it inverts the deployment reality.

### Hybrid with opportunistic upload when connectivity appears

- Pros: data reaches the programme without manual collection.
- Cons: introduces consent complexity, since the worker's consent script now has to describe an upload that happens later, possibly elsewhere. Also reintroduces the transmission path for the sake of reporting convenience.
- Rejected: the reporting need is a Could requirement, and a Could requirement cannot justify a privacy regression.

### On-device only

- Pros: no transmission path, no server to secure, no account, no connectivity dependency, and a verifiable privacy statement.
- Cons: no remote analytics, no model updates without an app release, and the device carries the storage burden.
- Accepted, because every cost falls on the team and every benefit falls on the patient and the buyer.

## Consequences

- The absence of the network permission is a CI-enforced invariant. A pull request that adds it fails the build. This is stated in [data and privacy](../DATA_AND_PRIVACY.md).
- Model updates require an application release. For a triage aid with a fixed threshold table, this is acceptable.
- Programme reporting is limited to an on-device session summary. Any expansion is a scope change requiring a superseding ADR.
- The architecture supports a strong, checkable claim in procurement: the data cannot leave the phone, and a reviewer can verify this in the manifest rather than trusting a policy document.
- The product cannot be remote-monitored during a pilot, which raises the cost of the first field deployment. This is recorded as a delivery risk rather than argued away.
