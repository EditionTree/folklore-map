# Step 3: Compose with Hyperframes

Write `<output-dir>/composition-brief.md`, then build from it.

## The brief

Include the following, and nothing that isn't in the player-safe source:

- **Output:** composition folder, video path, format and pixel size, 30 fps, exact duration.
- **Look:** background, text and accent colours; display and body typefaces; texture. Exact values.
- **Shots:** the beat sheet, with exact text and times.
- **Images:** for each, its file in `images/`, focal point, start and end framing, and whether it needs a scrim behind text.
- **Audio:** track, effects with times, and narration files if any.
- **Must not appear:** `role` labels, anything redacted, note names used as captions unless they are a character's or place's name, image filenames.

## Build

1. Load the Hyperframes skills: `hyperframes` (`references/format.md`, `references/motion.md`), `hyperframes-cli` and `media-use`. If they aren't installed, `npx hyperframes docs` covers the format.
2. This skill replaces their storyline step. Don't read `references/types/*` or `references/story.md`, don't propose storylines and don't write a `SPEC.md`. Skip the `usage`, `history`, `feedback` and `REVIEW.md` steps.
3. Scaffold `<output-dir>/composition/`. Copy in only the images and audio you use. Keep GSAP and the fonts as local files too, since a CDN link fails wherever the network is restricted.
4. Hyperframes' own conventions win over anything here about how to build.
5. Keep everything local. Don't publish, share or upload.

## Visual treatment

**Maps and art (Ken Burns).** Scale a wrapper, not the image. Move 6 to 12% over the shot, slowly and in one direction, towards the thing the line is about. On a map, end on the place being named. Vary direction between shots. Never show an edge of the image, and never enlarge it past about 1.3 times its own pixels.

Match an image that isn't the frame's shape by cropping to the focal point. If cropping would lose the subject, show it whole over a blurred, darkened copy of itself.

**Type.** Serif title cards, in a face Hyperframes bundles (EB Garamond, Playfair Display) or one you put in `assets/fonts/`. Two sizes: lines, and the title. A line that has landed stays still. Over an image, put a gradient scrim behind the text rather than a shadow on it.

**No image.** Set the line on near-black with embers, fog or a slow light. Don't draw a stand-in for the character.

**Embers and fog.** Generate positions from a seeded random function and make every frame a function of timeline time, so that the render repeats exactly. Keep them behind the text and fainter than you first think.

**Transitions.** Cut on the bar. Use black between acts, and keep one bigger move for the threat.

**The title.** Hold on black through the near-silence. Bring in the title on the hit, the date about a second and a half later, and hold both for at least three seconds. Add the music credit from [audio.md](audio.md) in small type at the bottom, if the track needs one.

**Vertical.** Phone apps cover the top 13% and bottom 20% of the frame, and the right-hand 140 px of the lower half. Keep text out of those areas.

## Before moving on

- [ ] Every on-screen line matches the beat sheet word for word, and every row there has a source.
- [ ] Nothing in the composition contains `[REDACTED]`, a role label or a guess.
- [ ] Every line holds for its reading time.
- [ ] `npx hyperframes check` passes, and it actually audited the text (not `0/0`).
- [ ] You have looked at a snapshot of every shot, and at the frames on either side of each cut.
