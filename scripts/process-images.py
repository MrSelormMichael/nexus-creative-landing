"""Art-direct the downloaded master photography into named, responsive-ready assets.

Every variant receives the same quiet warm grade so the four builds feel like
one art-directed library. Each output is written twice: WebP (primary) and a
JPEG fallback. Sizes are 2x-friendly without pushing above the page-weight
budget.
"""
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance, ImageDraw
import json

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "assets" / "_raw"
IMG = ROOT / "assets" / "img"

VARIANTS = [
    # --- Build A hero accordion (portrait crops) ---
    ("hero/accordion-photography", "px-12366700", (1200, 1500), (0.50, 0.45)),
    ("hero/accordion-videography", "px-17112938", (1200, 1500), (0.50, 0.50)),
    ("hero/accordion-design", "px-6322363", (1200, 1500), (0.50, 0.35)),
    ("hero/accordion-branding", "px-30635723", (1200, 1500), (0.50, 0.50)),
    ("hero/accordion-advertising", "px-36519146", (1200, 1500), (0.50, 0.50)),

    # --- Build B cinematic hero slides (landscape crops) ---
    ("hero/slide-showreel", "px-32803403", (2160, 1440), (0.50, 0.50)),
    ("hero/slide-deedew", "u-PqG32DYCTM8", (2160, 1440), (0.50, 0.50)),
    ("hero/slide-chef", "px-23483692", (2160, 1440), (0.50, 0.28)),
    ("hero/slide-workshop", "px-6592729", (2160, 1440), (0.55, 0.32)),
    ("hero/slide-nilee", "px-30677710", (2160, 1440), (0.50, 0.50)),

    # --- Build C coverflow cards (4:5) ---
    ("hero/cover-01", "u-PqG32DYCTM8", (1000, 1250), (0.50, 0.50)),
    ("hero/cover-02", "px-23483692", (1000, 1250), (0.50, 0.30)),
    ("hero/cover-03", "px-6592729", (1000, 1250), (0.55, 0.30)),
    ("hero/cover-04", "px-30677710", (1000, 1250), (0.50, 0.50)),
    ("hero/cover-05", "px-12366700", (1000, 1250), (0.50, 0.45)),
    ("hero/cover-06", "px-17112938", (1000, 1250), (0.50, 0.50)),
    ("hero/cover-07", "px-6322363", (1000, 1250), (0.50, 0.35)),

    # --- Build D vertical reel (3:4) ---
    ("hero/reel-01", "u-PqG32DYCTM8", (900, 1200), (0.50, 0.50)),
    ("hero/reel-02", "px-6592729", (900, 1200), (0.60, 0.28)),
    ("hero/reel-03", "px-30688588", (900, 1200), (0.50, 0.40)),
    ("hero/reel-04", "px-23483692", (900, 1200), (0.50, 0.28)),
    ("hero/reel-05", "px-30635723", (900, 1200), (0.50, 0.50)),
    ("hero/reel-06", "px-4011741", (900, 1200), (0.50, 0.50)),
    ("hero/reel-07", "px-39549081", (900, 1200), (0.50, 0.32)),
    ("hero/reel-08", "px-37084132", (900, 1200), (0.50, 0.40)),
    ("hero/reel-09", "px-32477661", (900, 1200), (0.50, 0.50)),
    ("hero/reel-10", "u-lCqrmNYXpPw", (900, 1200), (0.55, 0.50)),

    # --- Project work ---
    ("work/deedew-foods", "u-PqG32DYCTM8", (1600, 1200), (0.50, 0.50)),
    ("work/chef-abby", "px-23483692", (1200, 1500), (0.50, 0.30)),
    ("work/clean-energy-workshop", "px-6592729", (1600, 1200), (0.55, 0.30)),
    ("work/nilee-consult", "px-30677710", (1600, 1200), (0.50, 0.50)),

    # --- Service imagery (4:5) ---
    ("services/photography", "px-39549081", (1400, 1750), (0.50, 0.32)),
    ("services/videography", "px-17112938", (1400, 1750), (0.50, 0.50)),
    ("services/design-branding", "px-6322363", (1400, 1750), (0.50, 0.35)),
    ("services/web-design", "px-7621352", (1400, 1750), (0.50, 0.50)),
    ("services/advertising", "px-36519146", (1400, 1750), (0.50, 0.50)),
    ("services/content-social", "px-30228213", (1400, 1750), (0.50, 0.50)),
    ("services/studio-production", "px-4011741", (1400, 1750), (0.50, 0.50)),

    # --- Supporting editorial image ---
    ("why/why-nexus", "px-30688588", (1600, 1200), (0.50, 0.45)),

    # --- Loader 1 contact sheet ---
    ("loader/loader-01", "u-PqG32DYCTM8", (800, 1000), (0.50, 0.50)),
    ("loader/loader-02", "px-23483692", (800, 1000), (0.50, 0.28)),
    ("loader/loader-03", "px-30677710", (800, 1000), (0.50, 0.50)),
    ("loader/loader-04", "px-30635723", (800, 1000), (0.50, 0.50)),
    ("loader/loader-05", "px-32803403", (800, 1000), (0.50, 0.50)),
    ("loader/loader-06", "px-4011741", (800, 1000), (0.50, 0.50)),
    ("loader/loader-07", "px-37084132", (800, 1000), (0.50, 0.40)),
    ("loader/loader-08", "px-6592729", (800, 1000), (0.58, 0.28)),
]


def grade(im: Image.Image) -> Image.Image:
    """A single consistent grade: gentle contrast, restrained chroma, warm highlights."""
    im = ImageEnhance.Contrast(im).enhance(1.055)
    im = ImageEnhance.Color(im).enhance(0.90)
    im = ImageEnhance.Brightness(im).enhance(0.995)
    r, g, b = im.split()
    r = r.point(lambda v: min(255, int(v * 1.012 + 2.0)))
    g = g.point(lambda v: min(255, int(v * 1.004 + 1.0)))
    b = b.point(lambda v: max(0, int(v * 0.978 - 1.0)))
    return Image.merge("RGB", (r, g, b))


def main():
    made = []
    for name, src_key, size, focus in VARIANTS:
        src = RAW / f"{src_key}.jpg"
        if not src.exists():
            print(f"missing source {src_key} for {name}")
            continue
        with Image.open(src) as im:
            im = ImageOps.exif_transpose(im).convert("RGB")
            im = ImageOps.fit(im, size, method=Image.Resampling.LANCZOS, centering=focus)
            im = grade(im)
            target = IMG / name
            target.parent.mkdir(parents=True, exist_ok=True)
            webp_path = target.with_suffix(".webp")
            jpg_path = target.with_suffix(".jpg")
            im.save(webp_path, "WEBP", quality=79, method=6)
            im.save(jpg_path, "JPEG", quality=82, optimize=True, progressive=True)
            made.append({
                "name": name,
                "source": src_key,
                "size": list(im.size),
                "webp_kb": round(webp_path.stat().st_size / 1024),
                "jpg_kb": round(jpg_path.stat().st_size / 1024),
            })
            print(f"{name:40s} {im.size[0]}x{im.size[1]}  webp {made[-1]['webp_kb']} KB  jpg {made[-1]['jpg_kb']} KB")

    manifest = ROOT / "assets" / "_raw" / "image-manifest.json"
    manifest.write_text(json.dumps(made, indent=2), encoding="utf-8")
    print(f"\n{len(made)} variants written")


if __name__ == "__main__":
    main()
