# Audio

## Bundled music

| Track in `assets/music/` | Length | Shape |
|---|---|---|
| `magistar-one-shot.mp3` (default) | 42 s | choir, drums building, full orchestra, near-silence, title hit |
| `magistar-campaign.mp3` (default) | 54 s | the same, with a quiet recap at the start and a longer cast and threat |
| `one-shot.mp3`, `campaign.mp3` | 42 s, 54 s | synthesised drone, strings, drums and brass; darker, and needs no credit |

Both versions of a length share one cue sheet, `one-shot.cues.json` or `campaign.cues.json`: 80 BPM, with the sections, every beat, and `strongCues`, the hits worth landing a cut on. The `drop_to_silence` cue starts the tagline and `title_hit` lands the title.

**Credit.** The Magistar tracks are CC BY 4.0, so the credit has to travel with the video. Put this in small type at the bottom of the title card, and at the end of `invite.txt`:

> Music: "Magistar" by Kevin MacLeod (incompetech.com), CC BY 4.0, edited

If the GM doesn't want a credit on screen, use the synthesised track.

**The GM's own track (`--music`).** Copy it into the composition and run `npx hyperframes beats` to find its beats. Put the title on its biggest hit, using `data-media-start` to choose the excerpt, and make the near-silence before it by fading the track down. Tell the GM that sharing a copyrighted track in public can get the video muted.

## Bundled sound effects

| File in `assets/sfx/` | Use for |
|---|---|
| `boom.ogg` | the biggest cut that the music doesn't already hit |
| `braam.ogg` | the first sight of the threat |
| `hit-drum.ogg` | a face or a name landing |
| `bell-toll.ogg` | a bell, an omen, a chapter mark |
| `whoosh-in.ogg` | into a cut; it peaks at its end, so finish it on the cut |
| `whoosh-by.ogg` | a map move or a wipe |
| `riser.ogg` | 3 s, ending on a cut |
| `heartbeat.ogg` | near-silence |
| `drone.ogg` | 12 s of low bed under silence, or with `--no-music` |

The music already has hits, a riser and a heartbeat in it. Use three to six effects in total, only where they mark something on screen, and don't double a hit the track already makes.

## Levels

Music 0.7, or 0.25 under narration. Effects 0.4 to 0.7. Aim for about −16 LUFS overall with peaks under −1 dBTP, and measure the finished file:

```bash
ffmpeg -hide_banner -i trailer.mp4 -af ebur128=peak=true -f null - 2>&1 | tail -12
```

## The narrator (`--voice`)

Off unless asked for. Uses Kokoro through Hyperframes, which needs Python with `kokoro-onnx` and `soundfile`. If they are missing, ask before installing them, and put them in a virtual environment:

```bash
uv venv <output-dir>/work/venv
uv pip install --python <output-dir>/work/venv/bin/python kokoro-onnx soundfile
export HYPERFRAMES_PYTHON=<output-dir>/work/venv/bin/python
```

Generate one file per line, so that each can be placed on its own beat:

```bash
npx hyperframes tts "Six nights running, a bell has tolled." --voice bm_george --speed 0.85 -o line-01.wav
```

`bm_george` is the default. `am_adam` is the American option. Kokoro has no gravel of its own, so add it: pitch down about 12%, warm the chest, roughen it a little and put it in a room.

```bash
ffmpeg -y -i line-01.wav -af "aresample=48000,asetrate=48000*0.88,aresample=48000,atempo=1.06,\
highpass=f=55,equalizer=f=130:t=q:w=1:g=5,equalizer=f=3200:t=q:w=1.2:g=2.5,\
asoftclip=type=tanh:threshold=0.7,acompressor=threshold=-20dB:ratio=4:attack=5:release=120:makeup=2,\
aecho=0.8:0.5:45|90:0.12|0.07,loudnorm=I=-16:TP=-2" -ar 48000 line-01-gravel.wav
```

Writing for the narrator:

- Fewer words than the screen: 35 to 50 for the whole trailer.
- Don't read the screen aloud. Either the voice says it or the type does.
- Leave the threat's first shot and the title hit to the music.
- The voice may take the tagline, alone in the near-silence, with the text landing after it.
- Check each file's length with `ffprobe`. If a line overruns its beat, cut words rather than speeding it up.
