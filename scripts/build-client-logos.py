"""Generate the eleven transparent grayscale client wordmarks.

PNGs are the production placeholders used in the pages. Matching SVG sources
are included so the client's real logos can be dropped in later without
touching layout. Every mark is deliberately generic and does not imitate a
real trademark.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import math

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img" / "clients"
OUT.mkdir(parents=True, exist_ok=True)
FONTS = Path("C:/Windows/Fonts")

W, H = 900, 240
SCALE = 2

CLIENTS = [
    dict(slug="deedew-foods", name="Deedew Foods Gh", font="georgiab.ttf", size=78, mark="leaf", family="Georgia, 'Times New Roman', serif", weight="700"),
    dict(slug="cafe-kwae", name="Café Kwae", font="georgiai.ttf", size=92, mark="ring", family="Georgia, 'Times New Roman', serif", weight="400", style="italic"),
    dict(slug="kwae-terrace", name="Kwae Terrace", display="KWAE TERRACE", font="trebucbd.ttf", size=66, mark="arch", family="'Trebuchet MS', Arial, sans-serif", weight="700"),
    dict(slug="mefss-juice", name="Mefss Juice", font="calibrib.ttf", size=84, mark="fruit", family="Calibri, Arial, sans-serif", weight="700"),
    dict(slug="yim-supermarket", name="YIM Supermarket", display="YIM SUPERMARKET", font="impact.ttf", size=78, mark="basket", family="Impact, 'Arial Narrow', sans-serif", weight="700"),
    dict(slug="the-ghana-insider", name="The Ghana Insider", font="georgiab.ttf", size=72, mark="bars", family="Georgia, 'Times New Roman', serif", weight="700"),
    dict(slug="nilee-consult", name="Nilee Consult", font="segoeuib.ttf", size=76, mark="diamond", family="'Segoe UI', Arial, sans-serif", weight="700"),
    dict(slug="ministry-of-health-giz-relp", lines=["Ministry of Health,", "GIZ & RELP"], name="Ministry of Health, GIZ & RELP", font="arial.ttf", size=57, bold="arialbd.ttf", mark="emblem", family="Arial, Helvetica, sans-serif", weight="400"),
    dict(slug="gentle-aide-homecare", lines=["Gentle Aide", "Homecare LLC"], name="Gentle Aide Homecare LLC", font="segoeuil.ttf", size=66, mark="heart", family="'Segoe UI', Arial, sans-serif", weight="300"),
    dict(slug="my-hotflash-md", name="My Hotflash MD", font="georgiab.ttf", size=75, mark="spark", family="Georgia, 'Times New Roman', serif", weight="700"),
    dict(slug="a-and-m-epc", lines=["A&M", "EPC"], name="A&M EPC", font="impact.ttf", size=96, mark="trio", family="Impact, 'Arial Narrow', sans-serif", weight="700"),
]


def fnt(name, size):
    return ImageFont.truetype(str(FONTS / name), size * SCALE)


def draw_true_type(draw, xy, text, font, fill, spacing=0):
    """Draw letterspaced text, left aligned, and return its width in canvas pixels."""
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=font, fill=fill)
        x += draw.textlength(ch, font=font) + spacing * SCALE
    return x - xy[0] - spacing * SCALE


def text_width(text, font, spacing=0):
    return sum(font.getlength(ch) + spacing * SCALE for ch in text) - (spacing * SCALE if text else 0)


def donut(draw, cx, cy, r_outer, r_inner, fill, bg):
    draw.ellipse((cx - r_outer, cy - r_outer, cx + r_outer, cy + r_outer), fill=fill)
    draw.ellipse((cx - r_inner, cy - r_inner, cx + r_inner, cy + r_inner), fill=bg)


def rotated_layer(base, size, draw_fn, angle=0):
    layer = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    draw_fn(d)
    if angle:
        layer = layer.rotate(angle, resample=Image.Resampling.BICUBIC, expand=False)
    base.alpha_composite(layer)


def draw_mark(img, kind, color):
    s = SCALE
    d = ImageDraw.Draw(img)
    cx, cy = 88 * s, 120 * s
    c = (color[0], color[1], color[2], 255)
    c70 = (color[0], color[1], color[2], 175)

    if kind == "leaf":
        def leaf(dd):
            dd.ellipse((cx - 36 * s, cy - 24 * s, cx + 38 * s, cy + 26 * s), fill=c)
            dd.line((cx - 28 * s, cy + 20 * s, cx + 30 * s, cy - 21 * s), fill=(0, 0, 0, 0), width=4 * s)
        rotated_layer(img, img.size, leaf, 34)
    elif kind == "ring":
        d.ellipse((cx - 32 * s, cy - 32 * s, cx + 32 * s, cy + 32 * s), outline=c, width=5 * s)
        d.ellipse((cx - 13 * s, cy - 13 * s, cx + 13 * s, cy + 13 * s), fill=c)
    elif kind == "arch":
        d.arc((cx - 40 * s, cy - 40 * s, cx + 40 * s, cy + 40 * s), 180, 360, fill=c, width=7 * s)
        d.line((cx - 40 * s, cy, cx - 40 * s, cy + 34 * s), fill=c, width=7 * s)
        d.line((cx + 40 * s, cy, cx + 40 * s, cy + 34 * s), fill=c, width=7 * s)
        d.arc((cx - 17 * s, cy - 17 * s, cx + 17 * s, cy + 17 * s), 180, 360, fill=c70, width=5 * s)
    elif kind == "fruit":
        for ox, oy, rr in [(-18, 10, 17), (16, 16, 14), (3, -15, 15)]:
            d.ellipse((cx + (ox - rr) * s, cy + (oy - rr) * s, cx + (ox + rr) * s, cy + (oy + rr) * s), fill=c)
        d.arc((cx - 22 * s, cy - 50 * s, cx + 24 * s, cy - 6 * s), 205, 330, fill=c70, width=4 * s)
    elif kind == "basket":
        d.arc((cx - 29 * s, cy - 42 * s, cx + 29 * s, cy + 16 * s), 180, 360, fill=c, width=5 * s)
        d.polygon([(cx - 38 * s, cy - 3 * s), (cx + 38 * s, cy - 3 * s), (cx + 27 * s, cy + 36 * s), (cx - 27 * s, cy + 36 * s)], outline=c)
        for xx in (-18, 0, 18):
            d.line((cx + (xx - 2) * s, cy + 4 * s, cx + (xx + 1) * s, cy + 28 * s), fill=c70, width=3 * s)
    elif kind == "bars":
        for i, (ww, yy) in enumerate([(54, -25), (38, 0), (54, 25)]):
            d.rectangle((cx - 30 * s, cy + (yy - 5) * s, cx - 30 * s + ww * s, cy + (yy + 5) * s), fill=c if i != 1 else c70)
    elif kind == "diamond":
        outer = [(cx, cy - 40 * s), (cx + 40 * s, cy), (cx, cy + 40 * s), (cx - 40 * s, cy)]
        inner = [(cx, cy - 20 * s), (cx + 20 * s, cy), (cx, cy + 20 * s), (cx - 20 * s, cy)]
        d.polygon(outer, outline=c, width=5 * s)
        d.polygon(inner, fill=c70)
    elif kind == "emblem":
        d.ellipse((cx - 38 * s, cy - 38 * s, cx + 38 * s, cy + 38 * s), outline=c, width=5 * s)
        d.ellipse((cx - 22 * s, cy - 22 * s, cx + 22 * s, cy + 22 * s), outline=c70, width=3 * s)
        d.line((cx - 10 * s, cy, cx + 10 * s, cy), fill=c, width=4 * s)
        d.line((cx, cy - 10 * s, cx, cy + 10 * s), fill=c, width=4 * s)
    elif kind == "heart":
        d.ellipse((cx - 33 * s, cy - 27 * s, cx + 1 * s, cy + 7 * s), fill=c)
        d.ellipse((cx - 1 * s, cy - 27 * s, cx + 33 * s, cy + 7 * s), fill=c)
        d.polygon([(cx - 32 * s, cy), (cx + 32 * s, cy), (cx, cy + 37 * s)], fill=c)
    elif kind == "spark":
        points = []
        for i in range(8):
            ang = -math.pi / 2 + i * math.pi / 4
            rr = 40 if i % 2 == 0 else 16
            points.append((cx + math.cos(ang) * rr * s, cy + math.sin(ang) * rr * s))
        d.polygon(points, fill=c)
        d.ellipse((cx - 8 * s, cy - 8 * s, cx + 8 * s, cy + 8 * s), fill=(255, 255, 255, 0) if False else c70)
    elif kind == "trio":
        d.ellipse((cx - 35 * s, cy - 35 * s, cx - 5 * s, cy - 5 * s), fill=c)
        d.ellipse((cx + 5 * s, cy - 35 * s, cx + 35 * s, cy - 5 * s), fill=c70)
        d.rectangle((cx - 14 * s, cy + 4 * s, cx + 14 * s, cy + 32 * s), fill=c)


def render(wordmark, color, label_color=None):
    s = SCALE
    img = Image.new("RGBA", (W * s, H * s), (0, 0, 0, 0))
    draw_mark(img, wordmark["mark"], color)
    d = ImageDraw.Draw(img)
    text_color = label_color or color
    lc = (text_color[0], text_color[1], text_color[2], 245)
    available = 690 * s
    available_x = 160 * s
    lines = wordmark.get("lines")
    if lines:
        # Long institutional names: two stacked lines, with the first line slightly stronger.
        size = wordmark["size"]
        font1 = fnt(wordmark.get("bold") or wordmark["font"], size)
        font2 = fnt(wordmark.get("bold") or wordmark["font"], size)
        widths = [text_width(ln, f) for ln, f in zip(lines, [font1, font2])]
        if max(widths) > available:
            shrink = available / max(widths)
            size = int(size * shrink)
            font1 = fnt(wordmark.get("bold") or wordmark["font"], size)
            font2 = fnt(wordmark.get("bold") or wordmark["font"], size)
            widths = [text_width(ln, f) for ln, f in zip(lines, [font1, font2])]
        gap = 16 * s
        y1 = (H * s - (size * 2.1 * s + gap)) / 2
        draw_true_type(d, (available_x, y1), lines[0], font1, lc)
        draw_true_type(d, (available_x, y1 + size * 1.05 * s + gap), lines[1], font2, (text_color[0], text_color[1], text_color[2], 190))
    else:
        text = wordmark.get("display", wordmark["name"])
        size = wordmark["size"]
        font = fnt(wordmark["font"], size)
        spacing = 3.5 if wordmark.get("display") else 0
        if text_width(text, font, spacing) > available:
            shrink = available / text_width(text, font, spacing)
            size = int(size * shrink)
            font = fnt(wordmark["font"], size)
        # Optical vertical centring using the actual glyph bounds.
        bbox = font.getbbox(text)
        y = (H * s - (bbox[3] - bbox[1])) / 2 - bbox[1]
        draw_true_type(d, (available_x, y), text, font, lc, spacing if wordmark.get("display") else 1.0)
    return img.resize((W, H), Image.Resampling.LANCZOS)


def svg_for(wordmark, color):
    fill = f"rgb({color[0]},{color[1]},{color[2]})"
    slug = wordmark["slug"]
    font_family = wordmark["family"]
    weight = wordmark["weight"]
    style = f' font-style="{wordmark["style"]}"' if wordmark.get("style") else ""
    if wordmark.get("lines"):
        size = wordmark["size"]
        lines = wordmark["lines"]
        text = f'<text x="160" y="104" font-family="{font_family}" font-weight="{weight}"{style} font-size="{size}" fill="{fill}">{lines[0]}</text>'
        text += f'<text x="160" y="170" font-family="{font_family}" font-weight="{weight}"{style} font-size="{size}" fill="{fill}" opacity=".76">{lines[1]}</text>'
    else:
        content = wordmark.get("display", wordmark["name"])
        size = wordmark["size"]
        ls = ' letter-spacing="3"' if wordmark.get("display") else ""
        text = f'<text x="160" y="150" font-family="{font_family}" font-weight="{weight}"{style} font-size="{size}"{ls} fill="{fill}">{content}</text>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="{wordmark['name']} logo placeholder">
  <title>{wordmark['name']}</title>
  <g fill="{fill}" opacity=".92">{generic_mark_svg(wordmark["mark"])}</g>
  {text}
</svg>
'''


def generic_mark_svg(kind):
    # A clean, generic secondary mark for the editable SVG lockup.
    shapes = {
        "leaf": '<path d="M58 150 C58 90 112 58 158 64 C154 114 120 156 58 150 Z"/><path d="M70 142 L140 80" stroke="#fff" stroke-opacity=".35" stroke-width="4" fill="none"/>',
        "ring": '<circle cx="98" cy="120" r="36" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="98" cy="120" r="14"/>',
        "arch": '<path d="M66 158 V112 A32 32 0 0 1 130 112 V158" fill="none" stroke="currentColor" stroke-width="8"/>',
        "fruit": '<circle cx="82" cy="130" r="19"/><circle cx="114" cy="138" r="16" opacity=".8"/><circle cx="100" cy="104" r="16" opacity=".9"/>',
        "basket": '<path d="M60 112 H136 L124 160 H72 Z"/><path d="M74 112 A26 26 0 0 1 122 112" fill="none" stroke="currentColor" stroke-width="6"/>',
        "bars": '<rect x="60" y="90" width="66" height="10"/><rect x="60" y="115" width="46" height="10" opacity=".7"/><rect x="60" y="140" width="66" height="10"/>',
        "diamond": '<path d="M98 78 L140 120 L98 162 L56 120 Z" fill="none" stroke="currentColor" stroke-width="7"/><path d="M98 100 L120 120 L98 140 L76 120 Z" opacity=".7"/>',
        "emblem": '<circle cx="98" cy="120" r="40" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="98" cy="120" r="23" fill="none" stroke="currentColor" stroke-width="3"/><path d="M88 120 H108 M98 110 V130" stroke="currentColor" stroke-width="5"/>',
        "heart": '<path d="M98 156 C54 128 58 86 80 86 C90 86 98 94 98 102 C98 94 106 86 116 86 C138 86 142 128 98 156 Z"/>',
        "spark": '<path d="M98 72 L108 110 L146 120 L108 130 L98 168 L88 130 L50 120 L88 110 Z"/>',
        "trio": '<circle cx="78" cy="88" r="16"/><circle cx="118" cy="88" r="16" opacity=".75"/><rect x="84" y="128" width="28" height="30"/>',
    }
    return shapes.get(kind, '<circle cx="98" cy="120" r="34"/>')


def main():
    for client in CLIENTS:
        for variant, color in [("dark", (58, 58, 58)), ("light", (232, 229, 222))]:
            img = render(client, color)
            img.save(OUT / f"{client['slug']}-{variant}.png", optimize=True)
            (OUT / f"{client['slug']}-{variant}.svg").write_text(svg_for(client, color), encoding="utf-8")
        print("logo", client["slug"])


if __name__ == "__main__":
    main()
