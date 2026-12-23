# Note properties

Properties go in the note's frontmatter. Only `type` is required, plus `type: session` on the note you run the skill on.

| Property | On | Meaning | If missing |
|---|---|---|---|
| `type` | all | `session`, `npc`, `location` or `faction` | the note is skipped |
| `secret` | all | anything except `false` hides the note, its images and its name | not secret |
| `trailer` | all | `false` skips the note | used |
| `image` | all | hero image | text card |
| `featured` | session | quoted links to the cast and places to show | guessed from links under Premise and Trailer beats, with a warning |
| `title` | session | title card | the note's name |
| `date` | session | end card, as `YYYY-MM-DD` | "Coming soon" |
| `format` | session | `oneshot` or `campaign` | `campaign` |
| `threat` | session | link to the antagonist | no named threat |
| `stakes` | session | what is lost if the party fails | written from the player-safe text |
| `tagline` | session | last line before the title | written from the player-safe text |
| `tone` | session | same as `--tone` | inferred |
| `status` | session | `prep`, `ready` or `played`; warns if `played` | no warning |
| `previously` | session | link to the last session | no recap |
| `hook` | npc, location, faction | one line for the screen | written from the player-safe text |
| `quote` | npc | a line of dialogue for the screen | none |
| `role` | npc | `villain`, `ally` or `neutral`; sets the order only | neutral |

## What a trailer can see

A note's text is **hidden by default**, on the assumption that it is written for the GM. The trailer sees only:

- the properties above that hold words or images for the screen, such as `hook`, `quote`, `stakes`, `tagline` and `image`
- text and images under a `## Player Safe` or `## For Players` heading, down to the next heading of the same or a higher level
- in the session note, also `## Premise` and `## Trailer beats`

A note with nothing but a `hook` is enough for a shot.

## What gets hidden inside those sections

- Notes marked secret, or whose properties can't be read.
- Everything from a `## GM Only` heading to the next heading **of the same level**. A higher-level heading does not end it. "DM Only", "GM Notes", "Secrets", "Secrets and Clues" and "Spoilers" headings count too.
- A paragraph or callout marked "GM only", to the next heading.
- `%% comments %%`, HTML comments and code blocks. An unclosed marker hides the rest of the note.
- The name and aliases of any secret note, wherever they appear in otherwise safe text.
- Notes linked from the session but not featured, and any property not in the table above.
- Links and image names that match more than one file. Write the folder in the link to fix it.

**What it can't catch:** a secret written inside a player-facing section or property. That is why the GM checks the source before rendering.
