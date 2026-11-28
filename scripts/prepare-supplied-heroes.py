"""Prepare metadata-stripped, palette-remapped AVIF & WebP heroes from owner-supplied wireframes.

Reads 1.jpeg (Contact/pylons), 2.jpeg (About/factory), 3.jpeg (Projects/plant) from
scripts/visual-sources/supplied/, normalizes luminance to map background -> #0B1930
and linework -> cool blue-grey (#5C6A80, ~32% white on #0B1930), applies a gentle edge
vignette, crops 16:7 desktop (640x280, 1024x448) and hand-chosen 4:5 mobile (460x576)
without upscaling past the 1024x576 sources, and exports WebP/AVIF to public/brand/.
"""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SUPPLIED = ROOT / "scripts/visual-sources/supplied"
BRAND = ROOT / "public/brand"
PREVIEWS = SUPPLIED / "previews"
BRAND.mkdir(parents=True, exist_ok=True)
PREVIEWS.mkdir(parents=True, exist_ok=True)

BG_RGB = (11, 25, 48)      # #0B1930 site navy
LINE_RGB = (92, 106, 128)  # #5C6A80 cool light blue-grey (~32% white on #0B1930)

DESKTOP_SIZES = [(640, 280), (1024, 448)]
MOBILE_SIZE = (460, 576)   # Max non-upscaled 4:5 from 1024x576 source


def remap_to_site_palette(img: Image.Image) -> Image.Image:
    """Convert to luminance, normalize per-image line range, map #0B1930 -> #5C6A80, apply vignette."""
    lum = ImageOps.exif_transpose(img).convert("L")
    w, h = lum.size
    px = lum.load()

    # Measure background floor (median) and 99.5th percentile line brightness
    vals = sorted(px[x, y] for y in range(h) for x in range(w))
    bg_l = vals[len(vals) // 2] + 2
    hi_l = max(vals[int(len(vals) * 0.995)], bg_l + 16)
    span = float(hi_l - bg_l)

    out = Image.new("RGB", (w, h), BG_RGB)
    out_px = out.load()

    # Precompute gentle edge vignette multipliers (soft fade near outer 8% of frame)
    vx_lut = [1.0] * w
    vy_lut = [1.0] * h
    margin_x = max(1, int(w * 0.06))
    margin_y = max(1, int(h * 0.08))
    for x in range(margin_x):
        t = x / margin_x
        vx_lut[x] = t * t * (3.0 - 2.0 * t)
        vx_lut[w - 1 - x] = vx_lut[x]
    for y in range(margin_y):
        t = y / margin_y
        vy_lut[y] = t * t * (3.0 - 2.0 * t)
        vy_lut[h - 1 - y] = vy_lut[y]

    dr = LINE_RGB[0] - BG_RGB[0]
    dg = LINE_RGB[1] - BG_RGB[1]
    db = LINE_RGB[2] - BG_RGB[2]

    for y in range(h):
        vy = vy_lut[y]
        for x in range(w):
            v = (px[x, y] - bg_l) / span
            if v <= 0.0:
                continue
            if v > 1.0:
                v = 1.0
            # Slight gamma lift for crisp thin wireframe lines, attenuated by edge vignette
            t = (v ** 0.88) * vx_lut[x] * vy
            out_px[x, y] = (
                int(BG_RGB[0] + dr * t),
                int(BG_RGB[1] + dg * t),
                int(BG_RGB[2] + db * t),
            )

    return out


def save_variants(cropped: Image.Image, stem: str, sizes) -> None:
    clean = Image.new("RGB", cropped.size)
    clean.paste(cropped)  # Strip all metadata
    for width, height in sizes:
        resized = (
            clean
            if clean.size == (width, height)
            else clean.resize((width, height), Image.Resampling.LANCZOS)
        )
        resized.save(BRAND / f"{stem}-{width}.webp", quality=86, method=6)
        resized.save(BRAND / f"{stem}-{width}.avif", quality=62, speed=4)


# Hand-chosen crops from 1024x576 sources:
# - desktop_box: (x0, y0, x1, y1) at 16:7 (1024x448)
# - mobile_box:  (x0, y0, x1, y1) at 4:5  (460x576)
SPECS = [
    {
        "file": "1.jpeg",
        "out_stem": "contact-hero-bg",
        "desktop_box": (0, 48, 1024, 496),   # Pylons in lower part, cables running toward right
        "mobile_box": (440, 0, 900, 576),    # Foreground pylon + receding tower + cables
        "mirror_rtl": True,
    },
    {
        "file": "2.jpeg",
        "out_stem": "about-hero-bg",
        "desktop_box": (0, 72, 1024, 520),   # Factory on right, left side clear for EN/RU text
        "mobile_box": (505, 0, 965, 576),    # Factory facade, chimney, and smoke plume
        "mirror_rtl": True,
    },
    {
        "file": "3.jpeg",
        "out_stem": "projects-hero-bg",
        "desktop_box": (0, 85, 1024, 533),   # Plant in lower half, top 40% clear for text
        "mobile_box": (360, 0, 820, 576),    # Tall central column, pipe racks, and storage tanks
        "mirror_rtl": False,
    },
]

for spec in SPECS:
    src = Image.open(SUPPLIED / spec["file"])
    remapped = remap_to_site_palette(src)

    desk = remapped.crop(spec["desktop_box"])
    mob = remapped.crop(spec["mobile_box"])

    if spec["mirror_rtl"]:
        save_variants(desk, f"{spec['out_stem']}-ltr", DESKTOP_SIZES)
        save_variants(ImageOps.mirror(desk), f"{spec['out_stem']}-rtl", DESKTOP_SIZES)
        save_variants(mob, f"{spec['out_stem']}-mobile-ltr", [MOBILE_SIZE])
        save_variants(ImageOps.mirror(mob), f"{spec['out_stem']}-mobile-rtl", [MOBILE_SIZE])
    else:
        save_variants(desk, spec["out_stem"], DESKTOP_SIZES)
        save_variants(mob, f"{spec['out_stem']}-mobile", [MOBILE_SIZE])

    # Save PNG previews for visual inspection
    desk.save(PREVIEWS / f"{spec['out_stem']}-desktop.png")
    mob.save(PREVIEWS / f"{spec['out_stem']}-mobile.png")
    print(f"Processed {spec['file']} -> {spec['out_stem']} (desktop={desk.size}, mobile={mob.size})")
