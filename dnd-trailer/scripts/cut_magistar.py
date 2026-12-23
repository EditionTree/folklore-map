"""Cut Kevin MacLeod's "Magistar" to the trailer's two section layouts. Maintainer tool.

    uv run --with numpy python scripts/cut_magistar.py path/to/Magistar.mp3

Download the original from https://incompetech.com/music/royalty-free/ (CC BY 4.0).
It is 79 BPM; it is sped up about 1% so that one bar lasts exactly 3.0 s, which
makes the sections match the cue sheets written by make_audio.py.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

SR, BAR = 48000, 3.0
SOURCE_BAR = 4 * 60 / 79
DOWNBEAT = 24.90  # seconds into the original: first full-orchestra hit, called bar 0 here
ASSETS = Path(__file__).parent.parent / "skills/trailer/assets"

# (first bar in the original, number of bars, gain in dB); None is near-silence.
QUIET_CHOIR, BUILD, LOUD = 8, 4, 0
CUTS = {
    "one-shot": [(-8, 4, QUIET_CHOIR), (25, 3, BUILD), (28, 4, LOUD), None, (44, 2, LOUD)],
    "campaign": [(38, 2, QUIET_CHOIR), (-8, 4, QUIET_CHOIR), (24, 4, BUILD), (28, 5, LOUD), None, (44, 2, LOUD)],
}


def load(path, *filters):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), *filters, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, "f4").reshape(-1, 2).astype(float)


def main(source):
    speed = SOURCE_BAR / BAR
    song = load(source, "-af", f"atempo={speed:.6f}")
    fx = {n: load(ASSETS / f"sfx/{n}.ogg") for n in ("boom", "bell-toll", "heartbeat", "whoosh-in", "riser")}
    for name, cuts in CUTS.items():
        cues = json.loads((ASSETS / f"music/{name}.cues.json").read_text())
        start = {s["beat"]: s["start"] for s in cues["sections"]}
        mix = np.zeros((int(cues["duration"] * SR), 2))

        def add(x, sec, gain):
            i = int(sec * SR)
            x = x[: len(mix) - i]
            mix[i : i + len(x)] += x * gain

        at, lead = 0.0, int(0.02 * SR)
        for cut in cuts:
            if cut is None:
                at += BAR
                continue
            bar, bars, db = cut
            i = int((DOWNBEAT + bar * SOURCE_BAR) / speed * SR)
            # Start 20 ms early so that the attack on the downbeat survives the fade-in.
            pre = lead if at else 0
            part = song[i - pre : i + int(bars * BAR * SR)].copy()
            if pre:
                part[:pre] *= np.linspace(0, 1, pre)[:, None]
            tail = int(0.03 * SR)
            part[-tail:] *= np.linspace(1, 0, tail)[:, None]
            add(part, at - pre / SR, 10 ** (db / 20))
            at += bars * BAR
        assert abs(at - cues["duration"]) < 1e-6

        add(fx["bell-toll"], start["hook"], 0.5)
        add(fx["boom"], start["hook"], 0.45)
        add(fx["boom"], start["world"], 0.45)
        add(fx["riser"], start["tagline"] - 3, 0.35)
        add(fx["heartbeat"], start["tagline"] + 0.75, 0.45)
        add(fx["boom"], start["title"], 0.7)
        add(fx["bell-toll"], start["title"], 0.5)
        fade = int(3.2 * SR)
        mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 1.6

        peak = np.percentile(np.abs(mix), 99.95)
        pcm = (np.tanh(mix / peak * 1.1) * 0.72 * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "192k",
                        "-metadata", "title=Magistar (trailer edit)", "-metadata", "artist=Kevin MacLeod",
                        "-metadata", "copyright=CC BY 4.0, incompetech.com", str(ASSETS / f"music/magistar-{name}.mp3")], input=pcm, check=True)


if __name__ == "__main__":
    main(sys.argv[1])
