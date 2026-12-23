# D&D session trailer skill

Turns an Obsidian session note into a short cinematic trailer for your players, without spoiling the session. Adapted from [brag](https://github.com/latent-spaces/brag) (MIT).

```
/trailer "path/to/Session 12.md"
```

See [an example](examples/the-drowned-bell/) made from the [example vault](examples/vault/).

## Install

Copy `skills/trailer` (and `skills/trailer-slim`, if you want it on its own) into `~/.claude/skills/`. You need Node.js 22+ and FFmpeg. The full workflow also uses Hyperframes, which `npx hyperframes doctor` checks.

## How spoilers are kept out

A script reads the vault, and the model never does. It writes `player-safe-source.md`, and the trailer is made from that file alone. You check it before anything is rendered. What was held back is listed in `gm-report.md`, which the model is told not to open.

The script can't recognise a secret written as ordinary text. Mark it `secret: true`, put it under `## GM Only`, or wrap it in `%% %%`. The full rules and all the properties are in [note-schema.md](skills/trailer/references/note-schema.md).

## Layout

| Path | What it is |
|---|---|
| `skills/trailer/` | full skill: story, Hyperframes, narration |
| `skills/trailer-slim/` | single-file version for newer models, which `/trailer` switches to on its own |
| `skills/trailer/scripts/prepare_source.mjs` | the spoiler filter |
| `skills/trailer/assets/` | music and sound effects; the default music needs a [credit](skills/trailer/assets/README.md) |
| `scripts/` | tools that made the bundled audio and the example art |
| `tests/` | `node --test tests/*.test.mjs` |

`trailer/slim.md` and the filter script are duplicated into `trailer-slim/`. After changing either, copy it across; a test fails if they differ.
