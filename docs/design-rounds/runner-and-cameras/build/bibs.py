"""Race bibs for the runners: python3 bibs.py <folder>"""
import sys
from PIL import Image,ImageDraw,ImageFont
F='/System/Library/Fonts/Supplemental/Arial Narrow Bold.ttf'
for n in ('7','12','31','48'):
    im=Image.new('RGBA',(760,580),(250,248,242,255)); d=ImageDraw.Draw(im); d.rectangle((0,0,760,120),fill=(255,90,70,255)); f=lambda z:ImageFont.truetype(F,z)
    d.text((380,60),'TELO RUN',font=f(92),anchor='mm',fill='white'); d.text((380,345),n,font=f(390),anchor='mm',fill=(18,30,38)); im.save(f'{sys.argv[1]}/bib{n}.png')
