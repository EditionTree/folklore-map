"""Draw the example vault's images. Needs numpy and Pillow. Output is CC0."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

OUT = Path(__file__).parent.parent / "examples/vault/Images"
W, H = 2400, 1500
rng = np.random.default_rng(12)


def noise(w, h, base=4, octaves=6, fall=0.55, stretch=1.0):
    total, amp = np.zeros((h, w)), 1.0
    for o in range(octaves):
        n = base * 2**o
        grid = (rng.random((max(2, int(n * h / w * stretch)) + 1, n + 1)) * 255).astype("uint8")
        total += amp * np.asarray(Image.fromarray(grid).resize((w, h), Image.BICUBIC), float) / 255
        amp *= fall
    return (total - total.min()) / (total.max() - total.min())


def mix(a, b, t):
    return np.array(a)[None, None] * (1 - t[..., None]) + np.array(b)[None, None] * t[..., None]


def save(arr, name):
    img = arr if isinstance(arr, Image.Image) else Image.fromarray(np.clip(arr, 0, 255).astype("uint8"))
    img.convert("RGB").save(OUT / name, quality=84)


yy, xx = np.mgrid[0:H, 0:W]
nx, ny = xx / W, yy / H


def sea_map():
    field = 0.62 * (1 - nx) + 0.30 * noise(W, H, 5) + 0.12 * np.sin(ny * 5)
    bay = 0.42 * np.exp(-(((nx - 0.46) / 0.20) ** 2 + ((ny - 0.52) / 0.16) ** 2))
    land = field - bay - 0.47
    for cx, cy, r in ((0.72, 0.30, 0.05), (0.80, 0.72, 0.035), (0.66, 0.80, 0.025)):
        land = np.maximum(land, 0.12 - 0.12 * np.hypot((nx - cx) * 1.6, ny - cy) / r + 0.10 * (noise(W, H, 16) - 0.5))
    paper = noise(W, H, 6)
    grain = noise(W, H, 200, 2)
    img = mix((206, 178, 128), (164, 130, 84), paper * 0.8 + grain * 0.25)
    sea = mix((112, 124, 112), (62, 82, 84), np.clip(-land * 2.2 + 0.25 * paper, 0, 1))
    img = np.where((land < 0)[..., None], sea * 0.8 + img * 0.2, img)
    for k in range(1, 7):  # engraved depth lines
        img *= 1 - 0.38 / k**0.5 * (np.abs(land + 0.022 * k) < 0.0013)[..., None]
    img *= 1 - 0.8 * (np.abs(land) < 0.0030)[..., None]
    pic = Image.fromarray(np.clip(img, 0, 255).astype("uint8"))
    d = ImageDraw.Draw(pic)
    ink = (44, 28, 18)
    placed = 0
    while placed < 95:  # hills
        x, y = int(rng.integers(60, W - 60)), int(rng.integers(80, H - 80))
        if land[y, x] < 0.09:
            continue
        s = int(rng.integers(16, 34))
        d.line([(x - s, y), (x - s // 6, y - s), (x + s, y)], fill=ink, width=4, joint="curve")
        d.line([(x, y - s + 5), (x + s // 3, y - 3)], fill=ink, width=2)
        placed += 1
    placed = 0
    while placed < 40:  # the town, around the bay
        x, y = int(rng.normal(0.375 * W, 70)), int(rng.normal(0.52 * H, 120))
        if not (0 < x < W and 0 < y < H) or not 0.004 < land[y, x] < 0.10:
            continue
        s = int(rng.integers(9, 15))
        d.polygon([(x - s, y), (x - s, y - s), (x, y - 2 * s), (x + s, y - s), (x + s, y)], fill=(120, 58, 38), outline=ink, width=3)
        placed += 1
    cx, cy, r = int(0.87 * W), int(0.17 * H), 120  # compass
    for i in range(16):
        a, rr = i * np.pi / 8, r if i % 4 == 0 else r * (0.6 if i % 2 == 0 else 0.35)
        d.polygon([(cx + rr * np.sin(a), cy - rr * np.cos(a)), (cx + 14 * np.cos(a), cy + 14 * np.sin(a)), (cx - 14 * np.cos(a), cy - 14 * np.sin(a))], fill=ink)
    d.ellipse([cx - r * 0.72, cy - r * 0.72, cx + r * 0.72, cy + r * 0.72], outline=ink, width=4)
    out = np.asarray(pic, float)
    edge = np.clip(np.minimum.reduce([nx, 1 - nx, (1 - ny) * 0.7, ny * 0.7]) * 9 + 0.35 * paper, 0, 1)
    save(out * (0.35 + 0.65 * edge[..., None]), "saltmere-map.jpg")


def bellkeeper():
    fog = noise(W, H, 3, 6, 0.55, 2.2)
    glow = np.exp(-(((nx - 0.60) / 0.26) ** 2 + ((ny - 0.42) / 0.34) ** 2))
    img = mix((7, 12, 16), (92, 122, 120), np.clip(glow * (0.45 + 0.75 * fog), 0, 1))
    horizon = 0.70
    water = np.clip((ny - horizon) / (1 - horizon), 0, 1)
    ripple = noise(W, H, 5, 6, 0.6, 14)
    img = np.where((ny > horizon)[..., None], img * (0.35 + 0.9 * ripple * (1 - 0.6 * water))[..., None], img)
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    cx = int(0.60 * W)
    d.polygon([(cx - 20, 450), (cx + 28, 450), (cx + 92, 520), (cx + 118, 760), (cx + 150, 1120), (cx + 60, 1105), (cx + 5, 1128), (cx - 70, 1100), (cx - 142, 1125), (cx - 108, 760), (cx - 84, 525)], fill=255)
    d.ellipse([cx - 40, 362, cx + 46, 470], fill=255)
    d.polygon([(cx - 96, 402), (cx + 100, 392), (cx + 52, 372), (cx + 34, 318), (cx - 30, 322), (cx - 44, 378)], fill=255)
    d.line([(cx + 96, 560), (cx + 176, 700), (cx + 186, 800)], fill=255, width=34)
    bx, by = cx + 190, 800  # hand bell
    d.polygon([(bx - 14, by), (bx + 14, by), (bx + 38, by + 74), (bx + 56, by + 96), (bx - 56, by + 96), (bx - 38, by + 74)], fill=255)
    m = np.asarray(mask.filter(ImageFilter.GaussianBlur(5)), float) / 255
    rows = np.clip((2 * int(horizon * H) + 90 - np.arange(H)), 0, H - 1)
    refl = np.asarray(mask.filter(ImageFilter.GaussianBlur(16)), float)[rows] / 255
    shift = (np.sin(np.arange(H) / 9) * 14 + rng.normal(0, 5, H)).astype(int)
    refl = np.stack([np.roll(refl[y], shift[y]) for y in range(H)]) * (ny > horizon)
    m = np.maximum(m * np.clip((1140 - yy) / 60, 0, 1), refl * 0.75)
    img = img * (1 - 0.94 * m[..., None])
    img += (noise(W, H, 4, 5, 0.6, 3) * np.exp(-(((ny - 0.74) / 0.07) ** 2)) * 60)[..., None] * np.array([0.8, 1.0, 1.0])
    img += rng.normal(0, 3.5, (H, W, 1))
    save(img, "bellkeeper.jpg")


def spoiler(name, colour):
    """Placeholder for an image that must never reach the trailer."""
    img = Image.new("RGB", (640, 400), colour)
    ImageDraw.Draw(img).text((40, 150), "SPOILER\nmust not appear", fill="white", font=ImageFont.load_default(60))
    save(img, name)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    sea_map()
    bellkeeper()
    spoiler("thing-below.jpg", (160, 0, 40))
    spoiler("gm-tide-map.jpg", (150, 0, 120))
