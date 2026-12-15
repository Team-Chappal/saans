# Architecture

| Field | Value |
|---|---|
| Document ID | SAANS-ENG-001 |
| Version | 1.1 |
| Status | Draft |
| Owner | Android lead |
| Audience | Engineering, reviewers |

## Summary

Four core components, one constraint. Capture reads two sensors, the quality gate decides whether either reading is usable, the estimators produce a rate and advisory flags, and the decision layer applies protocol arithmetic to produce a referral card. A voice assistant speaks the card and answers the worker's questions, but it sits downstream of the decision and cannot change it. No component has a network edge.

## Component map

```mermaid
flowchart TB
    subgraph Device
        S1[Accelerometer 100 Hz]
        S2[Microphone 16 kHz]
        S3[Camera, infant mode, ADR-004 proposed]
        C[Capture controller]
        Q[Rule gate]
        LG[Learned gate, ADR-006]
        R1[Rate estimator]
        R2[Sound classifier int8]
        D[Decision layer]
        UI[Referral card]
        VA[Voice assistant, ADR-005]
        VF[Output verifier]
        ST[(Encrypted local store)]
    end
    S1 --> C
    S2 --> C
    S3 -.-> C
    C --> Q
    Q -->|accept| LG
    Q -->|reject| UI
    LG -->|accept| R1
    LG -->|accept| R2
    LG -->|reject| UI
    R1 --> D
    R2 --> D
    R1 --> ST
    R2 --> ST
    D --> UI
    ST --> UI
    UI --> VA
    VA --> VF
    VF -->|pass| UI
```

The decision layer has no inbound edge from the voice assistant. That missing arrow is the safety property of [ADR-005](adr/ADR-005-on-device-voice-assistant.md).

## Components

| Component | Responsibility | Owns | Depends on |
|---|---|---|---|
| Capture controller | Acquire 30 s of accelerometer and 15 s of audio, timestamp, abort on artefact | Sampling policy, buffer management | Platform sensor APIs |
| Quality gate | Score motion artefact, clipping, contact noise, duration; accept or refuse | Thresholds, [refusal taxonomy](../../design/refusal-taxonomy.md) | Capture controller |
| Learned gate | Predict whether the rate estimate is trustworthy; refuse when it is not; never overturn a rule refusal | Gate model, operating point | Quality gate |
| Rate estimator | Bandpass, cycle detection, mean rate, confidence band | Signal processing | Quality gate |
| Sound classifier | Log-mel features, int8 inference, per-class confidence | Model artefact, preprocessing parity | Quality gate |
| Decision layer | Apply protocol thresholds; assemble the referral card | Threshold table, wording | Rate estimator, classifier |
| Local store | Persist capture metadata, outputs, encrypted audio | Encryption, retention | All |
| UI | Placement guidance, capture, decision, history | Interaction and visual hierarchy | Decision layer |
| Voice assistant | Hands-free commands, spoken card, grounded explanation | Speech recogniser, language model, approved templates | Referral card, threshold table, claims list |
| Output verifier | Reject any generated sentence with a prohibited term, a mismatched number or action, or a disease name; substitute the fixed template | Verifier rules | Decision layer output |

The decision layer and the output verifier exist as tested reference code in [reference/](../../reference/README.md). That code is the porting target for the Android build and the fixture for the tests listed in the [test and validation plan](TEST_AND_VALIDATION_PLAN.md); it is not the application.

## The deployment constraint

There is no network edge. This is not a mode, an offline fallback, or a privacy setting. It is the shape of the system, and it is enforced by not declaring the network permission in the manifest. A future contributor who wants to add sync must first supersede [ADR-003](adr/ADR-003-on-device-only.md).

## Runtime profile

| Path | Budget | Notes |
|---|---|---|
| Cold start to ready | 3 s | Model loaded lazily on first capture, not at launch |
| Capture | 30 s motion, 15 s audio | Recording runs in a foreground service so a screen lock does not interrupt |
| Rate estimation | 10 ms | Pure signal processing, no model |
| Sound inference | 300 to 800 ms | Single window, int8, NPU delegate where available |
| Decision and render | 50 ms | Template rendering |
| Spoken card | Under 1 s to first word | Pre-approved template through on-device text to speech |
| Explanation | Under 2 s to first word, output capped at about 60 words | Quantised language model on the NPU where available, loaded after capture, unloaded after 60 s idle |
| Learned gate | Under 5 ms | Small model over about twenty signal statistics |
| Store write | 20 ms | Encrypted, asynchronous |

The sound inference runs once per capture, not continuously. This is deliberate: sustained inference is the thermal risk, and a triage tool does not need a streaming classifier. The language model follows the same rule. It never runs during sampling, so a thermal event from generation cannot corrupt a capture.

## Accelerator use

Each model is assigned to an accelerator by measurement on the device, not by assumption. The measured assignment is recorded per device in the [results template](../05-validation/RESULTS_TEMPLATE.md).

| Model | Candidate accelerators | Selection rule |
|---|---|---|
| Sound classifier, int8 | NPU, GPU, CPU with XNNPACK | Lowest p95 latency without a thermal status change in the soak |
| Speech recogniser | Platform on-device recogniser, or a quantised model on the NPU | Command accuracy in 60 dB background noise, then latency |
| Language model, 4 bit or 8 bit | NPU or GPU | Time to first word and tokens per second at a fixed 60 word answer |
| Learned gate | CPU | Too small to benefit from an accelerator |

## Device targets

| Target | Why | Status |
|---|---|---|
| The event handset | The finale build runs on a loaned device | Unverified until handover, see [finale build plan](../06-delivery/FINALE_BUILD_PLAN.md) |
| One mid-range Android from a second vendor | Fragmentation is a known risk | Required before any field claim |
| One older device, four years or more | Real deployments use older hardware | Recommended |

Every accuracy statement carries the device list it was measured on. A number without a device list is not a result.

## Failure modes

| Failure | Detection | Behaviour |
|---|---|---|
| Sensor unavailable or permission revoked | Capability check at start | Explain and stop; never attempt a degraded measurement silently |
| Motion artefact mid-capture | Acceleration variance exceeds gate | Terminate, refuse, offer retry |
| Microphone blocked or muted | Energy floor plus spectral flatness | Refuse audio, continue with rate only, state the downgrade |
| Model load failure | Integrity check on the artefact | Refuse sound flags, continue with rate only |
| Storage full | Write error | Keep the session in memory, warn once, do not lose the decision |
| Thermal throttling | Platform thermal status callback | Reduce to audio-free mode, surface a warning |
| Language model load failure or verifier rejection | Integrity check; verifier result | Speak the fixed template; the card is unaffected |
| Speech recogniser misses a command | No command within timeout | Show the on-screen button; never act on a low-confidence command |

Each row ends in a visible degradation, never a silent one. A tool that lies quietly is worse than a tool that fails loudly.

## Open architectural questions

| ID | Question | Blocking |
|---|---|---|
| A-01 | Does simultaneous capture degrade the accelerometer stream on the target device? | Capture design |
| A-02 | Which inference delegate is fastest on the event handset: NNAPI, QNN, or CPU with XNNPACK? | Performance budget |
| A-03 | Is a foreground service required for capture under the target platform version? | Capture reliability |
