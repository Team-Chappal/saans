# ADR-004: Contactless camera capture for infants

## Status

Proposed. This ADR does not take effect until a feasibility measurement on the event handset and clinical advisor review are recorded below. If accepted, it supersedes the camera alternative rejected in [ADR-001](ADR-001-imu-primary-audio-advisory.md).

## Date

2026-12-15

## Context

The referral rule SAANS implements is the IMCI fast-breathing threshold, which applies to children from 2 to 59 months, with a separate threshold under 2 months [R]. The accelerometer method in ADR-001 needs the phone to rest still on the sternum for 30 seconds. On a calm adult that works. On an unsettled infant it often will not, and the quality gate will refuse most attempts. The population the rule exists for is therefore the one the primary capture mode serves worst.

ADR-001 rejected camera-derived rate on three grounds: sensitivity to lighting and clothing, the need for the patient to be still and framed, and the privacy cost of capturing an image. The first two are measurement questions. The third depends on whether frames are stored, which is a design choice.

## Proposed decision

Add a second capture mode for children who cannot tolerate the phone on the chest. The phone is held or propped about 50 cm from the child's chest. The rear camera records 30 seconds. On-device optical flow over a chest region of interest produces a motion signal, which then follows the same band-pass, cycle detection, confidence band and quality gate as the accelerometer path.

Privacy rules for this mode:

- Frames are processed in memory and discarded frame by frame. No image or video is written to storage.
- Only the derived one-dimensional motion signal and the outputs are stored, under the existing rules in [data and privacy](../DATA_AND_PRIVACY.md).
- The screen shows a live outline of the region of interest, not a recording indicator, so that the caregiver sees what is analysed.

The referral decision function is unchanged. It receives a rate and a capture mode, and the card states which mode produced the rate.

## Alternatives considered

### Accelerometer only, accept high refusal rates in infants

- Pros: one capture path; no camera code.
- Cons: the product fails silently on its own target population, because refusal hands every infant back to the manual count.
- Rejected if the feasibility check below passes.

### Camera with stored video for clinician review

- Pros: a clinician could recount from the recording.
- Cons: stores identifiable images of children, which the privacy design exists to avoid.
- Rejected.

## Acceptance conditions

| Condition | Evidence required | Status |
|---|---|---|
| Camera optical flow recovers a known rate from a breathing mannequin or a seated adult on the event-class handset | Within 2 breaths per minute on five captures | [T] not measured |
| Processing sustains 30 frames per second for 30 seconds without a thermal status change | Soak log | [T] not measured |
| Clinical advisor reviews the infant handling and consent wording | Written approval | Pending, advisor seat open |

## Consequences if accepted

- The camera and its image pipeline become part of the product, which uses more of the handset's capability and adds a second, independent rate source for cross-checking in adults.
- A paediatric agreement study becomes mandatory before any claim about children. The reference standard follows the approach used in UNICEF's ARIDA studies: an expert panel counting from a separate chest video, recorded only for the study under its own consent [R].
- Build effort rises by an estimated two to three days. That is why this mode is a Could requirement and sits after the rate path, the gate and the card in every plan.
