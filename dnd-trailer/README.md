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

Note text is hidden unless you put it under a `## Player Safe` heading or in a property meant for the screen, such as `hook`. A session's `## Premise` and `## Trailer beats` also count as player-facing. The full rules and all the properties are in [note-schema.md](skills/trailer/references/note-schema.md).

## Set up a vault

```bash
node skills/trailer/scripts/setup_vault.mjs new "My Vault"
```

This makes folders and a template for each kind of note. It never overwrites a file.

## Coming from OneNote

Use Obsidian's official [Importer](https://obsidian.md/help/import/onenote) plugin. It reads a signed-in Microsoft account, or `.onepkg` and `.one` files with no account. Then:

1. Sort the imported notes into folders by kind, then add the properties to a whole folder at once. Without `--write` it only shows what would change.

   ```bash
   node skills/trailer/scripts/setup_vault.mjs tag "My Vault/NPCs" --type npc --write
   ```

   Characters, places and factions start as `secret: true`. Your text isn't touched.
2. For each note you want in a trailer, set `secret` to `false` and fill in `hook`. Leave the rest alone.
3. Check long page titles, because imported titles have been [reported cut short](https://github.com/obsidianmd/obsidian-importer/issues/710). A secret note's name can only be redacted if the title is complete.
4. Read `gm-report.md` on the first run to see what was held back.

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
