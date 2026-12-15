# SAANS launch film: treatment

| Field | Value |
|---|---|
| Document ID | SAANS-FILM-001 |
| Version | 1.0 |
| Status | In production |
| Owner | Project lead |
| Audience | Hackathon reviewers, team |

## Brief

| Item | Decision |
|---|---|
| Style | Dark Tech Keynote (Lemo-Opuscar library). Chosen because a reviewer must understand a problem and a software answer in about ninety seconds, and this style tells a story with one number, one phone screen and one accent colour, the grammar of a large technology launch |
| Length | About 95 s, 1920 by 1080, 24 fps |
| Language | English voice, English burned captions, `subtitles_en.srt` |
| Voice | Kokoro, offline, one calm narrator |
| Music | Original score, marimba, vibraphone, pad and a low sine pulse; subtle, ducked under the voice |
| Accent | Teal `#2EE6C5`, reserved for SAANS. Problem colour: a soft red, used only before the turn |
| Honesty rule | The Android app is not built. Every phone screen carries a small label, "Concept interface". The spoken card, the refusal and the blocked sentence are the exact strings printed by `node reference/demo.mjs` in this repository. No accuracy, no validation, no disease claim |

## Three candidate structures

1. **A countdown.** Sixty seconds of a manual count tick down on screen while the problem is told, then thirty seconds of SAANS replace them. Clear, but the whole film would sit on one timer.
2. **Before and after, side by side.** Split screen, a stopwatch on the left, the phone on the right. Strong comparison, but two moving halves are hard to read in a first viewing, and the reviewer needs one thing at a time.
3. **The number first, then one breath.** Open on the giant burden number on black. Reveal that the whole decision rests on one small number, a breath count, counted by hand. Freeze on the miscount. Then SAANS: one breath wave, one card, one refusal, one blocked sentence. Close on the phone alone, then the wordmark.

**Chosen: 3.** It gives one hook in the first three seconds, one turn (the freeze), and one element at a time, which is what a non-technical reviewer needs. The breath wave is the visual thread from the problem to the answer.

## Logline and arc

A child's referral depends on a breath count that a health worker takes by hand and never records; SAANS lets the phone in her hand count it, refuse a bad reading, and speak the decision, with nothing leaving the device.

- Setup: the burden, and the single number that decides referral.
- Turn: the manual count goes wrong, everything freezes, silence.
- Ending: SAANS counts, decides, refuses, guards, and the film closes on the phone alone.

## Benchmark

| | |
|---|---|
| Learn from | Large software launch films: black stage, light sweeps, one line per screen, a lone giant number, snap-grid motion, hairline borders, one accent colour, process music that adds one note at a time |
| Do not take | Any company's names, logos, interfaces, fonts, system controls, melodies or shots |

## Shot list

| # | Time | Framing and move | Content | Why |
|---|---|---|---|---|
| 1 | 0.0 to 9.0 | Locked, then slow push | Giant number 725,000 builds from glyph noise; source label | Hook: the stake before the story |
| 2 | 9.0 to 16.5 | Dive into one digit, match cut to a small number | The decision rests on one number: a breath count | From a nation to one child |
| 3 | 16.5 to 27.0 | Close on a stopwatch card, tally marks spawn | Manual count over sixty seconds | The current method, shown not told |
| 4 | 27.0 to 34.0 | Insert storm, then freeze | Tallies scatter, red miscount badge, an empty register row; everything stops, sound to zero | The turn |
| 5 | 34.0 to 40.0 | Light reveal | SAANS wordmark in the accent | The answer arrives |
| 6 | 40.0 to 52.0 | Phone screen, near locked, push in | Phone on the chest, progress ring, live breath wave, each breath ticks | The mechanism, simply |
| 7 | 52.0 to 61.0 | Number from glyph noise, threshold line | 54 breaths a minute against the threshold of 50, card reads Refer today, spoken toast | The decision |
| 8 | 61.0 to 70.0 | Card collapses, wave goes wild | The phone moved: refusal card with the retry instruction | The core design: refuse rather than guess |
| 9 | 70.0 to 79.0 | Typed line, strike, swap | "The child has pneumonia." is typed, blocked, replaced by the fixed template | The guard on the voice assistant |
| 10 | 79.0 to 87.0 | Whip pull out, top down plan | Phone in a ring of crossed out cloud, server and upload icons; "Nothing leaves the phone" | Offline and private |
| 11 | 87.0 to 96.0 | Put away, one element left | Everything retracts to the phone, then the wordmark and the closing line | Echo of the opening: one number, now measured |

## Beat sheet

| Time | Voice line |
|---|---|
| 0.6 | Every year, more than seven hundred and twenty-five thousand children under five die of pneumonia. |
| 9.6 | For a child with a cough, the first decision often rests on one number. |
| 16.8 | A health worker counts the breaths by hand, for one full minute. |
| 22.2 | Miscount by a few, and a child who needs care can be sent home. |
| 27.4 | And the count is never written down. |
| 34.4 | This is SAANS. |
| 40.4 | She rests her phone on the child's chest for thirty seconds. |
| 45.6 | The motion sensor follows every breath. |
| 52.4 | The phone applies the World Health Organization threshold, and gives a clear answer. |
| 57.6 | Spoken aloud, in her own language. |
| 61.4 | If the phone moves, SAANS refuses to guess, and tells her how to check again. |
| 70.4 | Its voice assistant can explain the decision, but it can never change it, and never names a disease. |
| 79.4 | No network. No server. Nothing leaves the phone. |
| 87.4 | SAANS. It decides who is seen first. |

## Cue map

| Section | Time | Tempo and grid | Instruments | Lands on the beat |
|---|---|---|---|---|
| A Number | 0 to 16.5 | 96 bpm, 0.625 s beat | Low sine pulse, sparse vibraphone, one note added per bar | Each digit locks on a sixteenth |
| B Count | 16.5 to 27 | 96 bpm | Marimba ostinato in the problem family, detuned, panned wide | Tally marks on eighths |
| C Freeze | 27 to 34 | Accelerates by dividing the beat, then digital zero at 31.2 | Shaker, rising whine, then nothing | Freeze at 31.2, first sound after is the reveal shimmer |
| D Answer | 34 to 79 | 96 bpm, in key, centred | Felt piano, marimba in one mode, pad | Breath ticks on beats, card on a downbeat, refusal on a downbeat |
| E Close | 79 to 96 | Subtractive, notes removed one per bar | Pad and one vibraphone note | Last chord on the wordmark |

## Sound design

| Section | Ambience | Foley | Music |
|---|---|---|---|
| A | Quiet room | Digit grain ticks | Pulse and vibraphone |
| B | Room, faint distant voices | Stopwatch ticks, pencil tally scratches | Detuned marimba |
| C | Coil whine rises | Glitch accents, red badge thuds, then silence | Builds, then digital zero |
| D | Near silence | Light sweep shimmer, soft breath ticks, card press, refusal low thud, keyboard ticks, strike glitch | In-key marimba and piano |
| E | Room | Retract clicks, final glass tap | Subtractive pad |

## Subtitle and title design

Captions are the style's bottom-centre toast, Inter 500, with a teal speaking dot. Titles are one line per screen in Inter, the giant number in Inter Tight 600, labels in JetBrains Mono. The giant number carries no caption over it; the toast sits below. The "Concept interface" label sits in the top left of every phone shot in JetBrains Mono at small size.
