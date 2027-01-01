"""Race bibs, pure white with the runner's own colour: python3 bibs.py <folder>. Needs Pillow."""
import sys

from PIL import Image, ImageDraw, ImageFont

from cast import CAST

FONTS = ("/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf")


def face(size):
    for path in FONTS:
        try:
            return ImageFont.truetype(path, size)
        except OSError:
            continue
    raise SystemExit("No bold font found for the bibs")


for look in CAST:
    colour = look["top"]["main"] if look["top"]["main"] not in ("#f5f7f8", "#e9f2fb") else look["top"]["trim"]
    bib = Image.new("RGB", (784, 600), "#ffffff")
    draw = ImageDraw.Draw(bib)
    draw.rectangle((0, 0, 784, 118), fill=colour)
    draw.text((392, 60), "TELO RUN", font=face(90), anchor="mm", fill="#ffffff")
    draw.text((392, 350), str(look["number"]), font=face(400), anchor="mm", fill="#14181d")
    bib.save(f"{sys.argv[1]}/bib-{look['name']}.png")
