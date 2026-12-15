# ADR-002: Abstention is a product feature, not an error path

## Status

Accepted

## Date

2026-12-15

## Context

The intended user is untrained in auscultation and works in a noisy room with a child who may be crying. A measurement pipeline will frequently receive inputs it cannot handle.

Two designs are possible. The first always returns a number. The second may decline to answer when input quality or confidence falls below a threshold.

The relevant formal background is selective prediction: a system that is permitted to abstain can achieve higher accuracy on the predictions it does make, at the cost of coverage. In a triage context, an abstention that returns the task to the human is safer than a confident number derived from noise, because the human is already competent at counting.

## Decision

The system may refuse to produce an output. Refusal is a first-class outcome with its own interface, its own logged reason, and its own wording. Every refusal returns the task to the worker with a specific, actionable instruction.

## Alternatives Considered

### Always answer, display a confidence band

- Pros: simpler interface; the user is never blocked.
- Cons: a number is an anchor. A worker under time pressure reads the number and ignores the band. The band becomes decoration.
- Rejected: it assumes a statistical literacy that the user does not have and has no time to acquire.

### Always answer, with a warning when quality is poor

- Pros: no blocked states.
- Cons: warnings are ignored at the same rate as bands; the visual hierarchy cannot fix a cognitive problem.
- Rejected: for the same reason.

### Abstain only on hard technical failure

- Pros: rare, so it never inconveniences the user.
- Cons: sets the threshold so low that marginal captures, the ones that produce confidently wrong numbers, still pass.
- Rejected: it optimises for the metric that looks good in a demo rather than the one that is safe in a camp.

## Consequences

- The quality gate becomes the most safety-critical component in the system, and must itself be validated. Gate performance is tracked as R-03.
- Coverage becomes a reported metric alongside accuracy. A system that refuses half of all captures is unusable even if it is accurate on the half it accepts.
- The refusal taxonomy needs careful wording, because a refusal that reads as an error will be experienced as a failure by the user. This is a design obligation, tested in the usability protocol.
- Two consecutive refusals must fall back to the manual count prompt, so that the product cannot loop.
- Abstention is what distinguishes this product from every phone app that estimates a vital sign without stating its own limits, and it is therefore also the commercial and narrative differentiator. See [competitive landscape](../../02-product/COMPETITIVE_LANDSCAPE.md).
