"""Render only the workbook pages requested on the command line."""
import argparse
from pathlib import Path

import fitz

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("workbook", type=Path)
parser.add_argument("pages", nargs="+", type=int, help="PDF positions, counting the cover as 1")
args = parser.parse_args()
folder = Path(__file__).resolve().parents[1] / "reference" / "pages"
folder.mkdir(parents=True, exist_ok=True)
with fitz.open(args.workbook) as book:
    if any(n < 1 or n > len(book) for n in args.pages):
        parser.error("A page number is outside the PDF.")
    for number in sorted(set(args.pages)):
        page = book[number - 1]
        scale = 1500 / page.rect.width
        image = page.get_pixmap(matrix=fitz.Matrix(scale, scale), annots=False, alpha=False)
        image.save(str(folder / f"{number}.jpg"), jpg_quality=91)
