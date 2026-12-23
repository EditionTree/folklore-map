# Step 2: Plan the trailer

Work only from `player-safe-source.md`.

## Find the angle

Answer these before writing any copy:

1. What is the one image or sentence that would make a player text the group chat?
2. What question does the trailer leave them with? Write it down. The trailer must not answer it.
3. What is particular to this session? If a line would suit any fantasy game, cut it.
4. What is the tone, and what does it rule out?

## The beats

| Beat | Job | Take it from | Without it |
|---|---|---|---|
| **Previously** (campaign, optional) | one or two short reminders | the `previously` note's text | skip the beat |
| **Hook** | a strange fact, no context | Trailer beats, then Premise | the sharpest sentence in the source |
| **World** | where we are, and what is wrong with it | the location's `hook` and `image` | the place name alone on a text card |
| **Cast** | two to four faces, one shot each | `hook` or `quote`, and `image` | one line about the party's task |
| **Threat** | a presence, not an explanation | the `threat` note | an unnamed menace: a sound, a shadow, darkness |
| **Stakes** | what is lost | `stakes`, verbatim | written from the Premise |
| **Tagline** | one line in near-silence | `tagline`, verbatim | write one of two to six words |
| **Title** | the title, then the date | `title`, `date` | note name, "Coming soon" |

**Order the cast** with allies and neutrals first and villains last. The `threat` appears only in the threat beat.

**A withheld threat:** if the source warns that the threat is withheld, tease a threat with no name, face, pronoun or species.

**One-shot or campaign.** A one-shot sells the premise to people who may not know the world, so give the world beat room and never assume lore. A campaign session sells what happens next, so spend the time on the cast and the threat.

## Writing the lines

- Verbatim first. A line you write must say only what the source says, in fewer words. Tone and framing are yours; names, events, places and claims are not.
- Short declaratives, twelve words at most. Present tense. A long GM line can be split across two shots, but not reworded.
- Banned: "In a world", "nothing will ever be the same", "heroes will rise", "are you ready", "an epic adventure".
- Don't put game terms on screen (levels, classes, DCs, CR) unless the GM did.
- Don't speak for the player characters or say how they will feel.
- Leave out practical notes such as "bring dice". Put them in the invitation text instead.

## Timing

Use the bundled track's sections (`<skill-dir>/assets/music/*.cues.json`). One bar is exactly 3.0 s.

| Beat | `one-shot`, 42 s | `campaign`, 54 s |
|---|---|---|
| Previously | none | 0–6 |
| Hook | 0–6 | 6–12 |
| World | 6–12 | 12–18 |
| Cast | 12–21, a hit every 3 s | 18–30, a hit every 3 s |
| Threat | 21–27 | 30–39 |
| Stakes | 27–33 | 39–45 |
| Tagline, near-silent | 33–36 | 45–48 |
| Title and date | 36–42 | 48–54 |

A campaign session with nothing for "previously" uses the `one-shot` length. For any other `--duration`, or the GM's own `--music`, keep the same proportions, put the title on the track's biggest hit, and cut on its beats.

Reading time is 0.5 s plus 0.3 s per word, counted from when the whole line is on screen. If a line doesn't fit its beat, shorten or split the line. Never shorten the hold.

## `trailer-plan.md`

One page: the angle, the unanswered question, tone and what it rules out, format, duration, track, palette and typefaces with exact values, the warnings from the source, and anything you chose to leave out for spoiler reasons.

Take the palette from the images. If there are none, take it from the tone.

## `beat-sheet.md`

One row per shot:

| Time | Beat | On screen (exact text) | Source | Visual and move | Sound |
|---|---|---|---|---|---|

**Source** is where the line comes from: `Saltmere: hook, verbatim`, or `Premise, shortened`. A line with no source comes out.

With `--voice`, add a **Narration** column. See [audio.md](audio.md).
