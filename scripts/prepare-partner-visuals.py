"""Prepare metadata-stripped, responsive AVIF & WebP brand and engineering visuals."""
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCES = ROOT / "scripts/visual-sources"
ASSETS = SOURCES / "assets"
BRAND = ROOT / "public/brand"
ENG = ROOT / "public/images/engineering"
BRAND.mkdir(parents=True, exist_ok=True)
ENG.mkdir(parents=True, exist_ok=True)

HERO_SIZES = [(480, 270), (768, 432), (1024, 576)]
SERVICES_HERO_SIZES = [(640, 360), (1024, 576), (1376, 768)]
VECTOR_DESKTOP_HERO_SIZES = [(640, 280), (1024, 448), (1600, 700)]
VECTOR_MOBILE_HERO_SIZES = [(640, 800)]
CARD_SIZES = [(480, 270), (800, 450)]
FEATURE_SIZES = [(480, 300), (768, 480), (1200, 750)]
VECTOR_PREVIEWS = SOURCES / "vectors/previews"


def export_responsive(
    source_path: Path, folder: Path, stem: str, sizes, centering=(0.5, 0.5)
) -> Image.Image:
    raw = ImageOps.exif_transpose(Image.open(source_path)).convert("RGB")
    clean = Image.new("RGB", raw.size)
    clean.paste(raw)  # Strip EXIF/XMP/IPTC metadata.

    for width, height in sizes:
        fitted = ImageOps.fit(
            clean,
            (width, height),
            method=Image.Resampling.LANCZOS,
            centering=centering,
        )
        fitted.save(folder / f"{stem}-{width}.webp", quality=86, method=6)
        fitted.save(folder / f"{stem}-{width}.avif", quality=62, speed=4)

    return clean


hero_bg = export_responsive(
    SOURCES / "partner-hero-bg-master.png", BRAND, "partner-hero-bg", HERO_SIZES
)
hero_bg.save(BRAND / "partner-network.webp", quality=86, method=6)

export_responsive(
    SOURCES / "services-hero-illustration-master.png",
    BRAND,
    "services-hero-bg",
    SERVICES_HERO_SIZES,
)

VECTOR_HERO_DESKTOP_MAP = [
    ("about-coordination-ltr.png", "about-hero-bg-ltr"),
    ("about-coordination-rtl.png", "about-hero-bg-rtl"),
    ("contact-handoff-ltr.png", "contact-hero-bg-ltr"),
    ("contact-handoff-rtl.png", "contact-hero-bg-rtl"),
    ("projects-experience-ltr.png", "projects-hero-bg-ltr"),
    ("projects-experience-rtl.png", "projects-hero-bg-rtl"),
]
for src_name, out_stem in VECTOR_HERO_DESKTOP_MAP:
    export_responsive(
        VECTOR_PREVIEWS / src_name,
        BRAND,
        out_stem,
        VECTOR_DESKTOP_HERO_SIZES,
    )

VECTOR_HERO_MOBILE_MAP = [
    ("about-coordination-mobile-ltr.png", "about-hero-bg-mobile-ltr"),
    ("about-coordination-mobile-rtl.png", "about-hero-bg-mobile-rtl"),
    ("contact-handoff-mobile-ltr.png", "contact-hero-bg-mobile-ltr"),
    ("contact-handoff-mobile-rtl.png", "contact-hero-bg-mobile-rtl"),
    ("projects-experience-mobile.png", "projects-hero-bg-mobile"),
]
for src_name, out_stem in VECTOR_HERO_MOBILE_MAP:
    export_responsive(
        VECTOR_PREVIEWS / src_name,
        BRAND,
        out_stem,
        VECTOR_MOBILE_HERO_SIZES,
    )

export_responsive(
    VECTOR_PREVIEWS / "services-environmental-studies.png",
    ENG,
    "services-environmental-studies",
    CARD_SIZES,
)

for stem in [
    "district-heating-pipes",
    "boiler-plant-room",
    "plate-heat-exchangers",
    "buried-storage-tanks",
    "mep-ducting",
]:
    export_responsive(ASSETS / f"{stem}.png", ENG, stem, CARD_SIZES)

export_responsive(ASSETS / "dubai-mep-skyline.png", ENG, "dubai-mep-skyline", FEATURE_SIZES)
export_responsive(ASSETS / "blueprint-pump-hall.png", ENG, "blueprint-pump-hall", [(480, 690), (800, 1150)])

print("Prepared metadata-stripped AVIF/WebP sets for hero, brand, and engineering assets.")
