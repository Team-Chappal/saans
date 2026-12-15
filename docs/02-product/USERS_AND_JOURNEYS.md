# Users and journeys

| Field | Value |
|---|---|
| Document ID | SAANS-PRD-002 |
| Version | 1.0 |
| Status | Draft |
| Owner | Project lead |
| Audience | Team, design, clinical advisor |

## The constraint that shapes everything

The primary user has roughly ninety seconds per patient and pays for her own mobile data. Anything that adds a step will be deleted from her practice regardless of how well it scores. Every design decision in this document is subordinate to that sentence.

## Primary user: the community health worker

**Profile.** Community health worker, government or NGO cadre, visits eight to fifteen households a day, carries a paper register and her own Android phone, often a mid-range device two to three generations old. Works in rooms with no reliable connectivity and considerable ambient noise.

**What she is already required to do.** Count breaths over a full minute, look for chest indrawing, and refer if the count crosses the protocol threshold. Record the visit in a paper register at the end of the day, from memory.

**What she does not need.** A dashboard, a report generator, a training course, or a second device.

**What she needs.** A decision in under thirty seconds that she can defend if a supervisor asks, and a record she did not have to write twice.

## Journey: one visit

| Step | Time | What happens | Design obligation |
|---|---|---|---|
| Arrive, explain | 20 s | Greeting, consent, the child is settled | No app interaction yet |
| Place the phone | 5 s | Phone rests on the sternum or upper chest, guided by an on-screen placement overlay | Placement must be correctable in one attempt |
| Capture | 30 s | Motion and audio captured together; a progress ring shows remaining time. Started and stopped by voice, because one hand holds the phone and the other the child | Must be abortable, must not freeze the screen, must not need a tap |
| Decide | 5 s | Rate, band, referral instruction, spoken aloud in her language. Advisory sound flags sit below, visually quieter | The decision must be readable at arm's length in sunlight, and audible without looking |
| Ask, if needed | 10 s | She says "explain" and hears why, and which danger signs to check by hand | Optional; never required to complete the visit |
| Record | 10 s | Stored automatically with a pseudonymous identifier | No typing, no form, no report |
| Move on | | Next patient | Nothing to remember |

Total app time: under 50 seconds. The claim we must be able to prove is that this replaces the 60 second manual count rather than adding to it.

## Journey: when the capture is refused

The refusal path is the test of whether this product is trustworthy.

| Situation | System response | Must not happen |
|---|---|---|
| Movement artefact | Refusal, "hold still and try again", one-tap retry | A number produced from noise |
| Poor acoustic contact | Refusal naming the likely cause, placement hint | A silent downgrade of confidence |
| Ambient noise above threshold | Advisory-only mode: rate returned, sound flags suppressed | Suppression presented as a negative finding |
| Two consecutive refusals | Fall back to the manual count prompt with a timer | An endless retry loop |

The last row matters: the product's failure mode is to hand the task back to the human, visibly, rather than to guess.

## Secondary user: the PHC clinician

**Profile.** Sees a queue of forty, examines perhaps a third of them, relies on the health worker's account for the rest.

**What they need.** A ranked queue and a five second listen. Not a chart, not a summary paragraph.

**Design obligation.** The referral card must be legible without explanation, and the recording must be playable in one tap. If the clinician has to read a chart, we have handed them paperwork.

## Tertiary user: the programme manager

**Profile.** District or NGO manager accountable for coverage and referral completion.

**What they need.** Counts: patients seen, referrals issued, referrals completed. Not narratives.

**Design obligation.** The offline session summary exists only for this user, and it is explicitly a Could requirement. Any expansion of reporting is a scope decision, not a user need, and is recorded in the [risk register](../01-charter/RISK_REGISTER.md) as R-10.

## Anti-personas

| Anti-persona | Why they are not the user |
|---|---|
| A patient self-measuring at home | Different accuracy requirements, different consent model, different regulatory path |
| A hospital pulmonologist | Needs spirometry and imaging, not a triage flag |
| A researcher collecting a corpus | Needs provenance and annotation tooling, which is a different product |

Designing for any of these three would break the ninety-second constraint.

## Usability tests to run

| Test | Method | Pass criterion |
|---|---|---|
| Placement without training | Five first-time users, no instruction, observe first attempt | Four of five place correctly within two attempts |
| Decision legibility | Show the decision screen at one metre in sunlight | All five users read the referral instruction aloud correctly |
| Time neutrality | Time a paper visit and a tool-assisted visit | Tool-assisted visit no longer than paper, target 10 percent shorter |
| Refusal comprehension | Trigger a refusal, ask what happened | All five users describe it as a retry, not a failure |
