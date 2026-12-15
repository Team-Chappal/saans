# ADR-001: Motion carries the protocol decision, sound is advisory

## Status

Accepted

## Date

2026-12-15

## Context

The product must output a referral decision for a community health worker using only a phone. Two candidate signals are available:

- Chest wall acceleration, from which respiratory rate can be estimated deterministically.
- Breath sounds, from which wheeze and crackle can be classified statistically.

The decision threshold that determines referral in the field is a breath count, not a sound category. Any signal that is estimated rather than measured, or that depends on a model whose field behaviour is unknown, cannot safely carry that threshold.

A further constraint emerged during design review: an earlier version of the specification claimed that dual-microphone beamforming would reject ambient noise. That claim is physically unsupportable. A 15 cm microphone spacing cannot resolve frequencies around 400 Hz, where the wavelength is roughly 0.86 m. The claim was withdrawn.

## Decision

The accelerometer-derived respiratory rate is the primary output and the only input to the referral decision. The sound classifier is advisory: it annotates the referral card and never changes the decision.

## Alternatives Considered

### Audio as primary, rate derived from breath sounds

- Pros: one sensor, one pipeline.
- Cons: rate from audio is sensitive to ambient noise and to contact quality, and the estimate is itself model-dependent. The acoustic environment of a screening camp is the worst case for this approach.
- Rejected: it makes the clinically load-bearing number depend on the least reliable channel.

### Camera-derived respiratory rate

- Pros: no contact required; a familiar interaction.
- Cons: motion amplification from video is sensitive to lighting and clothing; it requires the patient to be still and framed; and it leaks an image of the patient, which the privacy design deliberately avoids.
- Rejected: higher data sensitivity for no accuracy gain.

### Manual count with an in-app timer

- Pros: simple, explainable, no model.
- Cons: reproduces the existing failure mode, which is observer dependence, and adds no record.
- Rejected as primary, retained as the fallback shown when a capture is refused twice.

## Consequences

- The primary output is explainable without a model, which makes it defensible to a clinician and to a regulator.
- Two sensors must be sampled, which raises capture complexity. The open question on simultaneous capture degradation is tracked as A-01.
- Sound classification still ships, but its failure can no longer damage the protocol decision. This bounds the reputational risk of an under-validated classifier.
- Any future promotion of sound to primary requires a new ADR and field evidence that does not exist today.
