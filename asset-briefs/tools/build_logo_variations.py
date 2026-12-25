"""Assemble the three RoomCove lockups without regenerating their artwork."""
from pathlib import Path
from io import BytesIO
import base64
import hashlib
import importlib.metadata
import json
import math
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / '.tmp/wordmark-tools'))
import resvg_py
from PIL import Image, ImageDraw, ImageFont

NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
OUT = ROOT / 'asset-briefs/outputs/logo-variations'
OUT.mkdir(parents=True, exist_ok=True)
sources = {
    'mark': ROOT / 'assets/marks/roomcove-logomark.png',
    'wordmark': ROOT / 'asset-briefs/outputs/wordmark/roomcove-wordmark.svg',
    'tagline': ROOT / 'asset-briefs/outputs/tagline/roomcove-tagline.svg',
}
digest = lambda data: hashlib.sha256(data).hexdigest()
assert digest(sources['mark'].read_bytes()) == '8c3d7c8d0a4475083e86d8c8c2686e555b1f1dca6bc491d2fbff9acc6ec736d7', 'Canonical room mark changed'

def save(path, data):
    if path.exists():
        old = path.read_bytes()
        if old == data:
            return
        archive = OUT / 'previous'
        archive.mkdir(exist_ok=True)
        (archive / f'{path.stem}-{digest(old)[:12]}{path.suffix}').write_bytes(old)
    path.write_bytes(data)

def png_bytes(image):
    stream = BytesIO()
    image.save(stream, format='PNG')
    return stream.getvalue()

bounds = {'mark': Image.open(sources['mark']).getbbox()}
for key in ('wordmark', 'tagline'):
    rendered = Image.open(BytesIO(resvg_py.svg_to_bytes(svg_path=str(sources[key]), skip_system_fonts=True)))
    bounds[key] = rendered.getbbox()

def dimensions(key):
    x0, y0, x1, y1 = bounds[key]
    return x1-x0, y1-y0

H = 592.0
mw = dimensions('mark')[0] * H / dimensions('mark')[1]
ww0, wh0 = dimensions('wordmark')
tw0, th0 = dimensions('tagline')
wh = .36*H
ww = ww0*wh/wh0
tw = .84*ww
th = th0*tw/tw0
gap, pad = .18*H, .12*H
block_h = wh+.08*H+th
stack_ww = mw*1.8
stack_wh = wh0*stack_ww/ww0
layouts = {
    'roomcove-logo-horizontal-tagline': [
        ('mark',0,0,mw,H),
        ('wordmark',mw+gap,(H-block_h)/2,ww,wh),
        ('tagline',mw+gap,(H-block_h)/2+wh+.08*H,tw,th),
    ],
    'roomcove-logo-horizontal': [
        ('mark',0,0,mw,H),
        ('wordmark',mw+gap,(H-wh)/2,ww,wh),
    ],
    'roomcove-logo-stacked': [
        ('mark',(stack_ww-mw)/2,0,mw,H),
        ('wordmark',0,H+.12*H,stack_ww,stack_wh),
    ],
}
manifest = {
    'brief': 'asset-briefs/briefs/logo-variations.md',
    'source_sha256': {str(p.relative_to(ROOT)):digest(p.read_bytes()) for p in sources.values()},
    'visible_source_bounds_px': bounds,
    'reference_mark_height': H,
    'outer_padding': pad,
    'renderer': 'resvg-py ' + importlib.metadata.version('resvg-py'),
    'pillow_version': Image.__version__,
    'raster_settings': {'image_rendering':'optimize_quality','shape_rendering':'geometric_precision','canvas_rounding':'ceil','positions':'fractional'},
    'svg_content': 'Outlined text paths and embedded canonical raster room mark',
    'variations': {},
}
previews = []
for name, elements in layouts.items():
    content_w = max(x+w for key,x,y,w,h in elements)
    content_h = max(y+h for key,x,y,w,h in elements)
    width, height = math.ceil(content_w+2*pad), math.ceil(content_h+2*pad)
    # Split fractional rounding excess equally to retain centered outer margins.
    offset_x, offset_y = (width-content_w)/2, (height-content_h)/2
    svg = ET.Element(f'{{{NS}}}svg', {'width':str(width),'height':str(height),'viewBox':f'0 0 {width} {height}','role':'img','aria-label':'RoomCove' + (' — Your room, reimagined. Live it!' if name.endswith('tagline') else '')})
    ET.SubElement(svg,f'{{{NS}}}title').text = name.replace('roomcove-logo-','RoomCove ').replace('-',' ')
    placements = []
    for key,x,y,w,h in elements:
        x, y = x+offset_x, y+offset_y
        attrs = {'x':str(x),'y':str(y),'width':str(w),'height':str(h)}
        if key == 'mark':
            attrs['href'] = 'data:image/png;base64,'+base64.b64encode(sources[key].read_bytes()).decode('ascii')
            ET.SubElement(svg,f'{{{NS}}}image',attrs)
        else:
            component = ET.parse(sources[key]).getroot()
            x0,y0,x1,y1 = bounds[key]
            component.attrib.update(attrs)
            component.set('viewBox',f'{x0} {y0} {x1-x0} {y1-y0}')
            component.set('overflow','visible')
            svg.append(component)
        placements.append({'component':key,'x':x,'y':y,'width':w,'height':h})
    svg_data = ET.tostring(svg,encoding='utf-8',xml_declaration=True)
    png = resvg_py.svg_to_bytes(svg_string=svg_data.decode('utf-8'),skip_system_fonts=True,image_rendering='optimize_quality',shape_rendering='geometric_precision')
    image = Image.open(BytesIO(png)).convert('RGBA')
    assert image.size == (width,height) and image.getextrema()[3] == (0,255)
    a,b,c,d = image.getbbox()
    assert min(a,b,width-c,height-d) >= math.floor(pad)-1, 'Missing clear space'
    save(OUT/f'{name}.svg',svg_data)
    save(OUT/f'{name}.png',png)
    preview = Image.new('RGBA',image.size,'#F3EDE4')
    preview.alpha_composite(image)
    save(OUT/f'{name}-preview.png',png_bytes(preview.convert('RGB')))
    previews.append((name,preview))
    manifest['variations'][name] = {'dimensions':[width,height],'placements':placements,'svg_sha256':digest(svg_data),'png_sha256':digest(png)}

sheet = Image.new('RGB',(1600,1510),'#F3EDE4')
draw = ImageDraw.Draw(sheet)
font = ImageFont.truetype(str(ROOT/'brand/fonts/baumans/Baumans-Regular.ttf'),28)
titles = ['1. Wordmark right, with tagline','2. Wordmark right, no tagline','3. Wordmark below, no tagline']
for i,((name,preview),title) in enumerate(zip(previews,titles)):
    top = i*490
    draw.text((48,top+24),title,font=font,fill='#1F2A33')
    thumbnail = preview.convert('RGB')
    thumbnail.thumbnail((1504,390),Image.Resampling.LANCZOS)
    sheet.paste(thumbnail,((1600-thumbnail.width)//2,top+82+(390-thumbnail.height)//2))
save(OUT/'roomcove-logo-variations-preview.png',png_bytes(sheet))
save(OUT/'logo-variations-manifest.json',(json.dumps(manifest,indent=2)+'\n').encode())
print(json.dumps({k:v['dimensions'] for k,v in manifest['variations'].items()},indent=2))
print('Verified source hash, transparent output, and padding for all three variations.')
