"""Build transparent RoomCove typography from the pinned Eagle Lake font."""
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

FONT = ROOT / 'brand/fonts/eagle-lake/EagleLake-Regular.ttf'
OUT = ROOT / 'asset-briefs/outputs/wordmark'
OUT.mkdir(parents=True, exist_ok=True)
tt = TTFont(FONT)
glyphs = tt.getGlyphSet()
cmap = tt.getBestCmap()
upem = tt['head'].unitsPerEm
size, pad = 300, 48
scale = size / upem
kern = {}
if 'kern' in tt:
    for table in tt['kern'].kernTables:
        kern.update(table.kernTable)
positions, cursor, previous = [], 0, None
for index, char in enumerate('RoomCove'):
    name = cmap[ord(char)]
    cursor += kern.get((previous, name), 0)
    positions.append((char, name, cursor, index < 4))
    cursor += tt['hmtx'][name][0]
    previous = name
bounds = []
for char, name, x, warm in positions:
    pen = BoundsPen(glyphs)
    glyphs[name].draw(pen)
    a, b, c, d = pen.bounds
    bounds.append((a + x, b, c + x, d))
xmin = min(b[0] for b in bounds)
ymin = min(b[1] for b in bounds)
xmax = max(b[2] for b in bounds)
ymax = max(b[3] for b in bounds)
width = round((xmax - xmin) * scale + pad * 2)
height = round((ymax - ymin) * scale + pad * 2)
tx, baseline = pad - xmin * scale, pad + ymax * scale
center_x = positions[4][2]
center_y = (ymin + ymax) / 2
radius_x = width * .25 / scale
radius_y = height * .75 / scale
defs = '''<defs>
<linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#E0825F"/><stop offset="1" stop-color="#C0604A"/></linearGradient>
<linearGradient id="cove" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#4C8A94"/><stop offset="1" stop-color="#2E5560"/></linearGradient>
</defs>'''
defs = defs.replace('</defs>', f'''<radialGradient id="center-warmth" gradientUnits="userSpaceOnUse" cx="{center_x}" cy="{center_y}" r="{radius_x}" gradientTransform="translate({center_x} {center_y}) scale(1 {radius_y / radius_x}) translate({-center_x} {-center_y})"><stop stop-color="#F2A65A" stop-opacity="0.44"/><stop offset="0.55" stop-color="#F2A65A" stop-opacity="0.18"/><stop offset="1" stop-color="#F2A65A" stop-opacity="0"/></radialGradient></defs>''')
paths = []
for char, name, x, warm in positions:
    pen = SVGPathPen(glyphs)
    glyphs[name].draw(pen)
    paths.append(f'<path transform="translate({x} 0)" d="{pen.getCommands()}"/>')
# Group each word so gradients span the word rather than each individual letter.
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="RoomCove">
<title>RoomCove — Eagle Lake wordmark</title>
{defs}
<g transform="translate({tx} {baseline}) scale({scale} {-scale})">
<g fill="url(#room)">{''.join(paths[:4])}</g>
<g fill="url(#cove)">{''.join(paths[4:])}</g>
<defs><clipPath id="center-warmth-clip">{''.join(paths)}</clipPath></defs>
<rect x="{xmin}" y="{ymin}" width="{xmax-xmin}" height="{ymax-ymin}" fill="url(#center-warmth)" clip-path="url(#center-warmth-clip)"/>
</g></svg>'''
# The glyph coordinate transform reverses y; reverse gradient direction to keep light at the top.
svg = svg.replace('x1="0" y1="0" x2="0" y2="1"', 'x1="0" y1="1" x2="0" y2="0"')
(OUT / 'roomcove-wordmark.svg').write_text(svg, encoding='utf-8')
supersample = 3
font = ImageFont.truetype(str(FONT), size * supersample)
image = Image.new('RGBA', (width * supersample, height * supersample))
colors = [((224, 130, 95), (192, 96, 74)), ((76, 138, 148), (46, 85, 96))]
for warm, (top, bottom) in zip((True, False), colors):
    mask = Image.new('L', image.size)
    draw = ImageDraw.Draw(mask)
    selected_bounds = [b for b, p in zip(bounds, positions) if p[3] == warm]
    top_y = baseline - max(b[3] for b in selected_bounds) * scale
    bottom_y = baseline - min(b[1] for b in selected_bounds) * scale
    for char, name, x, is_warm in positions:
        if is_warm == warm:
            draw.text(((tx + x * scale) * supersample, baseline * supersample), char, font=font, fill=255, anchor='ls')
    strip = Image.new('RGBA', (1, image.height))
    pixels = []
    for y in range(image.height):
        t = max(0, min(1, (y / supersample - top_y) / (bottom_y - top_y)))
        pixels.append(tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)) + (255,))
    strip.putdata(pixels)
    layer = strip.resize(image.size)
    layer.putalpha(mask)
    image = Image.alpha_composite(image, layer)
image = image.resize((width, height), Image.Resampling.LANCZOS)
# Apply the same mild amber wash across the center, clipped to the original glyph alpha.
import math
alpha = image.getchannel('A')
warmth = Image.new('RGBA', image.size)
warm_pixels = []
cx = tx + center_x * scale
cy = baseline - center_y * scale
for y in range(height):
    for x in range(width):
        distance = math.hypot((x - cx) / (radius_x * scale), (y - cy) / (radius_y * scale))
        opacity = (.44 + (.18 - .44) * distance / .55) if distance < .55 else .18 * max(0, (1 - distance) / .45)
        warm_pixels.append((242, 166, 90, round(255 * opacity)))
warmth.putdata(warm_pixels)
image = Image.alpha_composite(image, warmth)
image.putalpha(alpha)
image.save(OUT / 'roomcove-wordmark.png')
preview = Image.new('RGBA', image.size, '#F3EDE4')
preview.alpha_composite(image)
preview.convert('RGB').save(OUT / 'roomcove-wordmark-preview.png')
metadata = {'text': 'RoomCove', 'font': 'Eagle Lake Regular 400', 'font_sha256': hashlib.sha256(FONT.read_bytes()).hexdigest(), 'font_size_px': size, 'padding_px': pad, 'dimensions': [width, height], 'palette': {'Room': ['#E0825F', '#C0604A'], 'Cove': ['#4C8A94', '#2E5560']}, 'svg': 'outlined glyphs; no font installation required', 'png': 'transparent RGBA', 'pillow_version': Image.__version__, 'fonttools_version': __import__('fontTools').__version__}
(OUT / 'wordmark-manifest.json').write_text(json.dumps(metadata, indent=2) + '\n', encoding='utf-8')
metadata['center_gradient'] = {'color': '#F2A65A', 'peak_opacity': .44, 'center': 'Room/Cove junction', 'extent': 'elliptical, clipped to glyphs'}
(OUT / 'wordmark-manifest.json').write_text(json.dumps(metadata, indent=2) + '\n', encoding='utf-8')
print(json.dumps(metadata, indent=2))
