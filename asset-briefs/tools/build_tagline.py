"""Render the RoomCove tagline from the actual Baumans font."""
from pathlib import Path
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / '.tmp/wordmark-tools'))
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from PIL import Image, ImageDraw, ImageFont

TEXT = 'Your room, reimagined. Live it!'
FONT = ROOT / 'brand/fonts/baumans/Baumans-Regular.ttf'
OUT = ROOT / 'asset-briefs/outputs/tagline'
OUT.mkdir(parents=True, exist_ok=True)
tt = TTFont(FONT)
glyphs, cmap = tt.getGlyphSet(), tt.getBestCmap()
size, pad, factor = 160, 40, 3
scale = size / tt['head'].unitsPerEm
kern = {}
if 'kern' in tt:
    for table in tt['kern'].kernTables:
        kern.update(table.kernTable)
positions, cursor, previous, bounds = [], 0, None, []
for char in TEXT:
    name = cmap[ord(char)]
    cursor += kern.get((previous, name), 0)
    positions.append((char, name, cursor))
    pen = BoundsPen(glyphs)
    glyphs[name].draw(pen)
    if pen.bounds:
        a, b, c, d = pen.bounds
        bounds.append((a + cursor, b, c + cursor, d))
    cursor += tt['hmtx'][name][0]
    previous = name
xmin, ymin = min(b[0] for b in bounds), min(b[1] for b in bounds)
xmax, ymax = max(b[2] for b in bounds), max(b[3] for b in bounds)
width, height = round((xmax-xmin)*scale+pad*2), round((ymax-ymin)*scale+pad*2)
tx, baseline = pad-xmin*scale, pad+ymax*scale
paths = []
for char, name, x in positions:
    pen = SVGPathPen(glyphs)
    glyphs[name].draw(pen)
    if pen.getCommands():
        paths.append(f'<path transform="translate({x} 0)" d="{pen.getCommands()}"/>')
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="{TEXT}">
<title>RoomCove tagline — Baumans Regular</title>
<g fill="#6B7780" transform="translate({tx} {baseline}) scale({scale} {-scale})">{''.join(paths)}</g>
</svg>'''
(OUT/'roomcove-tagline.svg').write_text(svg, encoding='utf-8')
mask = Image.new('L', (width*factor, height*factor))
draw = ImageDraw.Draw(mask)
font = ImageFont.truetype(str(FONT), size*factor)
for char, name, x in positions:
    draw.text(((tx+x*scale)*factor,baseline*factor),char,font=font,fill=255,anchor='ls')
mask = mask.resize((width,height),Image.Resampling.LANCZOS)
image = Image.new('RGBA',(width,height),'#6B7780')
image.putalpha(mask)
image.save(OUT/'roomcove-tagline.png')
preview = Image.new('RGBA',image.size,'#F3EDE4')
preview.alpha_composite(image)
preview.convert('RGB').save(OUT/'roomcove-tagline-preview.png')
wordmark = Image.open(ROOT/'asset-briefs/outputs/wordmark/roomcove-wordmark.png')
# Pair the visible outlines, without inheriting padding from either standalone asset.
wordmark = wordmark.crop(wordmark.getbbox())
tag = image.crop(image.getbbox())
target_width = round(wordmark.width*.84)
tag = tag.resize((target_width,round(tag.height*target_width/tag.width)),Image.Resampling.LANCZOS)
margin, gap = 80, 48
lockup = Image.new('RGBA',(wordmark.width+margin*2,wordmark.height+gap+tag.height+margin*2))
lockup.alpha_composite(wordmark,(margin,margin))
lockup.alpha_composite(tag,(margin+(wordmark.width-tag.width)//2,margin+wordmark.height+gap))
lockup.save(OUT/'roomcove-wordmark-tagline.png')
pair_preview = Image.new('RGBA',lockup.size,'#F3EDE4')
pair_preview.alpha_composite(lockup)
pair_preview.convert('RGB').save(OUT/'roomcove-wordmark-tagline-preview.png')
manifest = {'text':TEXT,'font':'Baumans Regular 400','font_sha256':hashlib.sha256(FONT.read_bytes()).hexdigest(),'font_size_px':size,'color':'#6B7780','dimensions':[width,height],'padding_px':pad,'visible_glyphs':len(paths),'pillow_version':Image.__version__,'fonttools_version':__import__('fontTools').__version__,'pair_layout':{'tagline_visible_width_ratio':.84,'gap_px':gap,'margin_px':margin}}
(OUT/'tagline-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print(json.dumps(manifest,indent=2))
