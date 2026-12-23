# Step 4: Render and deliver

## Render

```bash
cd <output-dir>/composition
npx hyperframes check
npx hyperframes render --quality draft --output ../draft.mp4
```

Pull a still from the middle of every shot in the draft and look at them. Then render the final and delete the draft:

```bash
npx hyperframes render --quality delivery --output ../trailer.mp4
```

Check the finished file: its duration, that it has audio, its loudness, and that the title lands on the hit.

## Last spoiler check

Read the text of every shot once more against `player-safe-source.md`, as a player would. Would two shots side by side suggest something neither says alone, such as an ally cut straight against the threat? If so, reorder them.

## Poster

Pick a settled frame that would work as an invitation. The title card is usually right. Save it, and make it the video's first frame, because chat apps use that as the thumbnail:

```bash
cd <output-dir>
ffmpeg -y -ss 39.5 -i trailer.mp4 -frames:v 1 -q:v 2 trailer.jpg
ffmpeg -y -i trailer.mp4 -i trailer.jpg -filter_complex "[0:v][1:v]overlay=0:0:enable='eq(n,0)'[v]" \
  -map "[v]" -map "0:a?" -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a copy \
  -movflags +faststart poster.mp4 && mv poster.mp4 trailer.mp4
```

Fog and film grain make large files, and many chat apps reject anything over about 10 MB. If the result is bigger than that, raise `-crf` a step or two and look at the dark areas for banding.

## Invitation text

Write `<output-dir>/invite.txt`, ready to paste into the group chat: the tagline or hook, the title and the date, then anything practical the GM wrote for players. Three lines at most, plus the music credit if the track needs one.

## Output folder

```
trailer-output/
  trailer.mp4             the video
  trailer.jpg             the poster
  invite.txt              message for the group chat
  player-safe-source.md   what the trailer was allowed to know
  player-safe-source.json
  gm-report.md            what was withheld. Spoilers: don't share
  trailer-plan.md
  beat-sheet.md
  composition-brief.md
  images/
  composition/            the Hyperframes project
```

## Tell the GM

Where the video is, the angle in one sentence, any line you wrote yourself instead of quoting, and any warnings that still apply. Remind them to share `trailer.mp4` and not the folder, because `gm-report.md` contains spoilers. Offer to change a shot or the tone.
