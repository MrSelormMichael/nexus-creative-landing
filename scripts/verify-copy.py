"""Verify that every substantive paragraph of the supplied client copy appears
in each landing page. Text includes visible copy plus alt/title/aria-label
attributes, so logos and image descriptions count.
Run: python scripts/verify-copy.py
"""
from pathlib import Path
import html
import json
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
raw = json.loads((ROOT / "assets" / "_raw" / "client-copy.json").read_text(encoding="utf-8"))
pages = ["index-a.html", "index-b.html", "index-c.html", "index-d.html"]

CTA_NAMES = {
    "[Let’s Work Together]": "Let’s Work Together",
    "[Explore Our Services]": "Explore Our Services",
    "[View Our Work]": "View Our Work",
    "[Discuss Your Project]": "Discuss Your Project",
    "[View Our Portfolio]": "View Our Portfolio",
    "[Start a Project]": "Start a Project",
}
SOCIAL_PREFIXES = ("Email:", "Location:", "Instagram:", "LinkedIn:", "TikTok:")
SKIP = {"NEXUS CREATIVE AGENCY", "Footer"}


def normalise(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def page_text(text: str) -> str:
    text = re.sub(r"<script[\s\S]*?</script>", " ", text)
    text = re.sub(r"<style[\s\S]*?</style>", " ", text)
    attributes = " ".join(re.findall(r'(?:alt|title|aria-label)="([^"]*)"', text))
    text = f"{text} {attributes}"
    text = re.sub(r"<[^>]+>", " ", text)
    return normalise(html.unescape(text))


ok = True
for filename in pages:
    body = page_text((ROOT / filename).read_text(encoding="utf-8"))
    missing = []
    for paragraph in raw:
        for piece in (line.strip() for line in paragraph.split("\n") if line.strip()):
            for old, new in CTA_NAMES.items():
                piece = piece.replace(old, new)
            piece = normalise(piece)
            if not piece or piece in SKIP or piece.startswith(SOCIAL_PREFIXES):
                continue
            # Section labels and footer meta are design chrome, verified by the
            # renderer and QA scripts instead.
            if re.match(r"^\d\d\. ", piece) or piece == "Footer":
                continue
            if piece not in body:
                missing.append(piece)
    missing = list(dict.fromkeys(missing))
    if missing:
        ok = False
        print(f"FAIL {filename}: {len(missing)} missing")
        for item in missing:
            print("  -", item[:180])
    else:
        print(f"PASS {filename}: every substantive client paragraph is present")

# The brief asks for LinkedIn to be withheld until a real URL exists.
for filename in pages:
    markup = (ROOT / filename).read_text(encoding="utf-8")
    if "linkedin.com" in markup.lower():
        ok = False
        print(f"FAIL {filename}: LinkedIn URL should be withheld")

sys.exit(0 if ok else 1)
