# Step 1: Gather the player-safe source

## Run the filter

```bash
node <skill-dir>/scripts/prepare_source.mjs "<session note>" [--vault DIR] [--oneshot|--campaign]
```

It creates `trailer-output/` in the current folder, or `trailer-output-YYYY-MM-DD-HHmmss/` if that already has files in it, and prints the path. Use that path as `<output-dir>` from here on.

| File | For | Contents |
|---|---|---|
| `player-safe-source.md` | you and the GM | everything the trailer may know |
| `player-safe-source.json` | you | the same, structured |
| `images/` | you | the images the trailer may show, under neutral names |
| `gm-report.md` | **the GM only** | what was withheld and why |

If it exits with an error, pass the message on and stop. Don't work around it by reading the note.

The property names are in [note-schema.md](note-schema.md).

If a character or place has no hook and no player-safe text, ask the GM for a one-line `hook`. Don't look in the note for one.

To set up a new vault, or add properties to imported notes, see `setup_vault.mjs` in the same folder. It writes to the vault, so run it only when the GM asks.

## Read what came through

Read `player-safe-source.md`, then look at every file in `images/`. For each image note the subject, where the focal point is, how large it is, and which way a slow move should travel. An image narrower than the frame can't be zoomed far without going soft.

Look for spoilers the filter can't see: a map with a label like "secret entrance" or a GM key, or art with text on it. Ask the GM about any you find.

## Stop for the GM

Unless the user passed `--yes`, stop here. Tell them:

- to check `player-safe-source.md`, since anything in it could end up on screen
- that `gm-report.md` lists what was withheld, and that you haven't read it
- which notes and how many images came through
- each warning the script printed, in plain words
- if the session is marked `played`, ask whether they want a trailer anyway

If they correct a note, run the filter again and use the new folder. Don't edit the source file by hand: the next run would lose the change.
