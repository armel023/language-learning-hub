"""Generate the A1 Sprechen Teil 3 picture cards and their data.

Usage:
    python scripts/build_a1_sprechen_teil3_cards.py "<path>/Sprechen_ Teil 3" [--contact-sheet out.png]

Inputs (inside that folder):
  * "Sprechen Teil 3 Q & A Templates.docx": category headings, then per word a heading paragraph
    and a 2-column table of Frage / Antwort 1 / Antwort 2 rows (3 Fragen per word).
  * "FlashCards_w__Names/Teil-3-PC-<n>.1.png": sheets of 2x3 picture cards (green "Sprechen Teil 3"
    band, drawing, green name band). Read row-major, sheet by sheet; blank slots are skipped.

Only the drawing is cropped out of each slot and normalised onto a square white canvas; the green
bands and the name are drawn by the frontend, so the "with names" / "without names" variants are a
UI toggle and every card has the same size.

Outputs:
  * frontend/public/a1/sprechen-teil3/<id>.webp
  * frontend/src/routes/a1/sprechen/teil3Cards.ts

Stdlib + Pillow only.
"""

from __future__ import annotations

import argparse
import html
import json
import re
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMG_OUT = ROOT / "frontend" / "public" / "a1" / "sprechen-teil3"
TS_OUT = ROOT / "frontend" / "src" / "routes" / "a1" / "sprechen" / "teil3Cards.ts"
PUBLIC_PREFIX = "/a1/sprechen-teil3"

# Docx category heading keyword -> label shown in the app.
CATEGORIES = [
    ("FOOD", "Essen & Trinken"),
    ("DEUTSCHKURS", "Deutschkurs"),
    ("HOME", "Zuhause & Alltag"),
    ("SHOPPING", "Einkaufen"),
    ("CITY", "Stadt & Verkehr"),
    ("RULES", "Verbotsschilder"),
    ("FREIZEIT", "Freizeit & Hobby"),
    ("TIME", "Zeit & Termine"),
]

# Article + noun as printed on the named cards (the docx only has the bare word).
ARTICLES = {
    "Kaffee": "der", "Wasser": "das", "Tee": "der", "Pizza": "die", "Brot": "das", "Frühstück": "das",
    "Apfel": "der", "Banane": "die", "Kuchen": "der", "Eis": "das",
    "Stift": "der", "Buch": "das", "Papier": "das", "Handy": "das", "Computer": "der", "Tasche": "die",
    "Wörterbuch": "das", "Hausaufgaben": "die", "Brille": "die", "Uhr": "die",
    "Schlüssel": "der", "Fenster": "das", "Tür": "die", "Licht": "das", "Telefon": "das", "Radio": "das",
    "Fernseher": "der", "Zeitung": "die", "Jacke": "die", "Schuhe": "die",
    "Geld": "das", "Euro": "der", "Milch": "die", "Butter": "die", "Mineralwasser": "das",
    "Hamburger": "der", "Geschenk": "das", "Postkarte": "die", "Kleidung": "die",
    "Bahnhof": "der", "Post": "die", "Fahrrad": "das", "Auto": "das", "Bus": "der", "Ticket": "das",
    "Zug": "der", "Stadtplan": "der", "Hotel": "das", "Restaurant": "das",
    "Rauchen": "das", "Essen": "das", "Trinken": "das", "Fahrrad fahren": "das", "Musik": "die",
    "Schwimmen": "das", "Fotografieren": "das", "Parken": "das", "Hunde": "die",
    "Fußball": "der", "Kino": "das", "Bücher": "die", "Freunde": "die", "Party": "die", "Gitarre": "die",
    "Fotos": "die", "Sport": "der",
    "Termin": "der", "Donnerstag": "der", "Wochenende": "das", "Pause": "die", "Urlaub": "der",
    "Morgen": "der", "Abend": "der", "Mittag": "der", "Sommer": "der", "Winter": "der",
}

# Words in the docx with no picture on the sheets. They are skipped (not part of the deck).
NO_PICTURE = {"Restaurant"}

CANVAS = 512        # output image is CANVAS x CANVAS
DRAWING_MAX = 430   # longest side of the drawing on the canvas


# ---------------------------------------------------------------- docx

def _text(xml: str) -> str:
    return html.unescape("".join(re.findall(r"<w:t[^>]*>([^<]*)</w:t>", xml))).strip()


def parse_docx(path: Path) -> list[dict]:
    xml = zipfile.ZipFile(path).read("word/document.xml").decode("utf-8")
    items: list[dict] = []
    category: str | None = None
    current: dict | None = None  # item whose Fragen tables are being read (one or more tables)
    for block in re.finditer(r"<w:tbl>.*?</w:tbl>|<w:p[ >].*?</w:p>", xml, re.S):
        chunk = block.group(0)
        if not chunk.startswith("<w:tbl>"):
            text = _text(chunk)
            if not text:
                continue
            upper = text.upper()
            matched = next((label for key, label in CATEGORIES if key in upper and not text[:1].isalpha()), None)
            if matched:  # category headings start with an emoji
                category = matched
                current = None
            elif category and text[:1].isalpha() and len(text) < 40:
                current = {"category": category, "word": text, "requests": []}
                items.append(current)
            continue
        if current is None:
            continue  # tables before the first word heading
        requests = current["requests"]
        for row in re.findall(r"<w:tr[ >].*?</w:tr>", chunk, re.S):
            cells = [_text(c) for c in re.findall(r"<w:tc>.*?</w:tc>", row, re.S)]
            if len(cells) != 2:
                continue
            key, value = cells
            if key.startswith("Frage"):
                requests.append({"frage": value, "antworten": []})
            elif key.startswith("Antwort") and requests:
                requests[-1]["antworten"].append(value)
    return items


# ---------------------------------------------------------------- sheets

def _is_green(r: int, g: int, b: int) -> bool:
    return g > 200 and g - r > 25 and g - b > 10


def _runs(flags: list[bool], min_len: int) -> list[tuple[int, int]]:
    out, start = [], None
    for i, f in enumerate(flags + [False]):
        if f and start is None:
            start = i
        elif not f and start is not None:
            if i - start >= min_len:
                out.append((start, i))
            start = None
    return out


def _split_column(img: Image.Image) -> int:
    """x of the dark vertical divider near the middle."""
    w, h = img.size
    gray = img.convert("L")
    best_x, best = w // 2, -1
    for x in range(int(w * 0.4), int(w * 0.6)):
        dark = sum(1 for y in range(0, h, 4) if gray.getpixel((x, y)) < 100)
        if dark > best:
            best_x, best = x, dark
    return best_x


def _picture_regions(col: Image.Image) -> list[tuple[int, int]]:
    """Vertical runs of the column that are not green bands (i.e. the drawing areas)."""
    w, h = col.size
    rgb = col.convert("RGB")
    xs = range(int(w * 0.1), int(w * 0.9), 6)
    green = []
    for y in range(h):
        hits = sum(1 for x in xs if _is_green(*rgb.getpixel((x, y))))
        green.append(hits > len(xs) * 0.6)
    regions = _runs([not g for g in green], min_len=int(h * 0.12))
    if len(regions) != 3:
        raise ValueError(f"expected 3 picture regions, found {len(regions)}: {regions}")
    return regions


def _drawing(cell: Image.Image) -> Image.Image | None:
    """Crop to the drawing's bounding box and centre it on a square canvas; None if the slot is blank."""
    gray = cell.convert("L")
    w, h = gray.size
    m = 8  # ignore divider lines / anti-aliasing at the slot edges
    inner = gray.crop((m, m, w - m, h - m))
    ink = inner.point(lambda v: 255 if v < 140 else 0)
    bbox = ink.getbbox()
    if not bbox or (bbox[2] - bbox[0]) * (bbox[3] - bbox[1]) < (w * h) * 0.01:
        return None
    x0, y0, x1, y1 = bbox
    art = cell.convert("RGB").crop((x0 + m, y0 + m, x1 + m, y1 + m))
    art = ImageOps.contain(art, (DRAWING_MAX, DRAWING_MAX), Image.LANCZOS)
    canvas = Image.new("RGB", (CANVAS, CANVAS), "white")
    canvas.paste(art, ((CANVAS - art.width) // 2, (CANVAS - art.height) // 2))
    return canvas


def extract_pictures(folder: Path) -> list[Image.Image]:
    sheets = sorted(folder.glob("Teil-3-PC-*.png"), key=lambda p: int(re.search(r"PC-(\d+)", p.name).group(1)))
    pictures: list[Image.Image] = []
    for sheet in sheets:
        img = Image.open(sheet).convert("RGB")
        w, h = img.size
        mid = _split_column(img)
        cols = [img.crop((0, 0, mid, h)), img.crop((mid + 1, 0, w, h))]
        regions = [_picture_regions(c) for c in cols]
        for row in range(3):  # row-major: left then right
            for c, col in enumerate(cols):
                y0, y1 = regions[c][row]
                pic = _drawing(col.crop((0, y0, col.width, y1)))
                if pic is not None:
                    pictures.append(pic)
    return pictures


# ---------------------------------------------------------------- main

def slugify(text: str) -> str:
    text = text.lower().replace("ä", "ae").replace("ö", "oe").replace("ü", "ue").replace("ß", "ss")
    return re.sub(r"[^a-z0-9]+", "-", text).strip("-")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("folder", type=Path)
    ap.add_argument("--contact-sheet", type=Path, help="write a labelled overview of all crops for review")
    args = ap.parse_args()

    items = parse_docx(args.folder / "Sprechen Teil 3 Q & A Templates.docx")
    for it in items:
        if len(it["requests"]) != 3 or any(len(r["antworten"]) != 2 for r in it["requests"]):
            raise SystemExit(f"{it['word']}: expected 3 Fragen with 2 Antworten each")
        if it["word"] not in ARTICLES:
            raise SystemExit(f"{it['word']}: missing article in ARTICLES")

    with_picture = [it for it in items if it["word"] not in NO_PICTURE]
    pictures = extract_pictures(args.folder / "FlashCards_w__Names")
    if len(pictures) != len(with_picture):
        raise SystemExit(f"{len(pictures)} pictures on the sheets but {len(with_picture)} docx items need one")

    IMG_OUT.mkdir(parents=True, exist_ok=True)
    for old in IMG_OUT.glob("*.webp"):
        old.unlink()

    cards = []
    for it, pic in zip(with_picture, pictures):
        cid = slugify(f"{it['category']}-{it['word']}")
        pic.save(IMG_OUT / f"{cid}.webp", "WEBP", quality=82, method=6)
        cards.append({
            "id": cid,
            "category": it["category"],
            "word": it["word"],
            "name": f"{ARTICLES[it['word']]} {it['word']}",
            "image": f"{PUBLIC_PREFIX}/{cid}.webp",
            "requests": it["requests"],
        })

    if args.contact_sheet:
        cols, size = 10, 160
        rows = -(-len(cards) // cols)
        sheet = Image.new("RGB", (cols * size, rows * (size + 18)), "white")
        draw = ImageDraw.Draw(sheet)
        for i, (card, pic) in enumerate(zip(cards, pictures)):
            x, y = (i % cols) * size, (i // cols) * (size + 18)
            sheet.paste(pic.resize((size - 8, size - 8)), (x + 4, y + 4))
            draw.text((x + 6, y + size - 2), card["name"], fill="black")
        sheet.save(args.contact_sheet)

    TS_OUT.write_text(
        "// GENERATED by scripts/build_a1_sprechen_teil3_cards.py from\n"
        "// \"Sprechen Teil 3 Q & A Templates.docx\" and the FlashCards_w__Names sheets. Do not edit by hand.\n\n"
        "export interface Teil3Request {\n  frage: string;\n  antworten: string[];\n}\n\n"
        "export interface Teil3Card {\n  id: string;\n  category: string;\n  word: string;\n"
        "  /** Article + noun, as printed on the named card. */\n  name: string;\n  image: string;\n"
        "  requests: Teil3Request[];\n}\n\n"
        f"export const TEIL3_CATEGORIES = {json.dumps([label for _, label in CATEGORIES], ensure_ascii=False)} as const;\n\n"
        f"export const TEIL3_CARDS: Teil3Card[] = {json.dumps(cards, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
        newline="\n",
    )
    skipped = [it["word"] for it in items if it["word"] in NO_PICTURE]
    print(f"{len(items)} docx items, {len(cards)} cards written, skipped (no picture): {skipped}")


if __name__ == "__main__":
    main()
