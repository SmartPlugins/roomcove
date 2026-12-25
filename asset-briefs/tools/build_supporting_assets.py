"""Package generated illustrations and assemble deterministic brand layouts."""
from pathlib import Path
from io import BytesIO
import base64
import hashlib
import json
import sys
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'.tmp/wordmark-tools'))
import resvg_py
OUT=ROOT/'asset-briefs/outputs'
GEN=OUT/'generated-sources'
INTER=ROOT/'brand/fonts/inter/Inter-Variable.ttf'
NS='http://www.w3.org/2000/svg'
ET.register_namespace('',NS)
SAND='#F3EDE4'

def directory(name):
    p=OUT/name;p.mkdir(parents=True,exist_ok=True);return p
def save_bytes(p,data):
    if p.exists() and p.read_bytes()!=data:
        archive=p.parent/'previous';archive.mkdir(exist_ok=True)
        old=p.read_bytes();(archive/(p.stem+'-'+hashlib.sha256(old).hexdigest()[:12]+p.suffix)).write_bytes(old)
    if not p.exists() or p.read_bytes()!=data:p.write_bytes(data)
def save_image(p,im,**kwargs):
    stream=BytesIO();im.save(stream,format='WEBP' if p.suffix=='.webp' else 'PNG',**kwargs);save_bytes(p,stream.getvalue())
def datauri(path,mime='image/png'):
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
def preview(image,bg=SAND):
    canvas=Image.new('RGBA',image.size,bg);canvas.alpha_composite(image.convert('RGBA'));return canvas.convert('RGB')
def svg_layout(width,height,children,bg=None):
    root=ET.Element(f'{{{NS}}}svg',{'width':str(width),'height':str(height),'viewBox':f'0 0 {width} {height}'})
    if bg:ET.SubElement(root,f'{{{NS}}}rect',{'width':'100%','height':'100%','fill':bg})
    for child in children:root.append(child)
    return ET.tostring(root,encoding='utf-8',xml_declaration=True)
def image_node(path,x,y,w,h):
    return ET.Element(f'{{{NS}}}image',{'href':datauri(path),'x':str(x),'y':str(y),'width':str(w),'height':str(h),'preserveAspectRatio':'xMidYMid meet'})

hero=directory('hero')
for name,size in (('desktop',(1600,900)),('mobile',(900,1200))):
    source=GEN/f'hero-{name}.png'
    image=ImageOps.fit(Image.open(source).convert('RGB'),size,method=Image.Resampling.LANCZOS)
    save_image(hero/f'roomcove-hero-{name}.png',image)
    save_image(hero/f'roomcove-hero-{name}.webp',image,quality=90,method=6)
    overlay=image.copy();draw=ImageDraw.Draw(overlay,'RGBA')
    safe=(0,0,round(size[0]*.35),size[1]) if name=='desktop' else (0,0,size[0],round(size[1]*.35))
    draw.rectangle(safe,fill=(58,111,121,25),outline=(58,111,121,170),width=2)
    font=ImageFont.truetype(str(INTER),28)
    draw.text((28,32),'HTML copy safe area',font=font,fill='#1F2A33')
    save_image(hero/f'roomcove-hero-{name}-crop-preview.png',overlay)
    layout=svg_layout(*size,[image_node(hero/f'roomcove-hero-{name}.png',0,0,*size)])
    save_bytes(hero/f'roomcove-hero-{name}-composition.svg',layout)

results=directory('results')
for name,source_name,alt in (
    ('results-empty','results-empty','An outlined room and blank plan card, ready for your first makeover.'),
    ('plan-saved','results-saved','A furnished room beside a plan card with a completion tick.')):
    image=ImageOps.contain(Image.open(GEN/f'{source_name}.png').convert('RGBA'),(680,480),Image.Resampling.LANCZOS)
    canvas=Image.new('RGBA',(800,600));canvas.alpha_composite(image,((800-image.width)//2,(600-image.height)//2))
    save_image(results/f'roomcove-{name}.png',canvas)
    save_image(results/f'roomcove-{name}.webp',canvas,lossless=True,method=6)
    comparison=Image.new('RGB',(1600,600),SAND)
    comparison.paste(preview(canvas),(0,0));comparison.paste(preview(canvas,'#1F2A33'),(800,0))
    save_image(results/f'roomcove-{name}-preview.png',comparison)
    composition=svg_layout(800,600,[image_node(results/f'roomcove-{name}.png',0,0,800,600)])
    save_bytes(results/f'roomcove-{name}-raster-composition.svg',composition)

social=directory('social')
logo=OUT/'logo-variations/roomcove-logo-horizontal-tagline.svg'
lockup=ET.parse(logo).getroot();lockup.set('x','100');lockup.set('y','66');lockup.set('width','1000');lockup.set('height',str(1000*735/2444))
card=ET.Element(f'{{{NS}}}svg',{'width':'1200','height':'630','viewBox':'0 0 1200 630'})
ET.SubElement(card,f'{{{NS}}}rect',{'width':'1200','height':'630','fill':SAND})
card.append(lockup)
# Actual font outlines for supporting copy; no dependence on image-generated lettering.
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
tt=TTFont(INTER);glyphs=tt.getGlyphSet();cmap=tt.getBestCmap();unit=tt['head'].unitsPerEm
copy='Upload a photo. Set a budget. Get a plan.'
group=ET.SubElement(card,f'{{{NS}}}g',{'fill':'#1F2A33','transform':f'translate(76 449) scale({29/unit} {-29/unit})'})
x=0
for char in copy:
    name=cmap[ord(char)];pen=SVGPathPen(glyphs);glyphs[name].draw(pen)
    if pen.getCommands():ET.SubElement(group,f'{{{NS}}}path',{'transform':f'translate({x} 0)','d':pen.getCommands()})
    x+=tt['hmtx'][name][0]
thumb=ImageOps.fit(Image.open(hero/'roomcove-hero-desktop.png'),(240,135),Image.Resampling.LANCZOS,centering=(.85,.5))
save_image(social/'roomcove-room-thumbnail.png',thumb)
card.append(image_node(social/'roomcove-room-thumbnail.png',884,412,240,135))
svg=ET.tostring(card,encoding='utf-8',xml_declaration=True)
save_bytes(social/'roomcove-social-card.svg',svg)
png=resvg_py.svg_to_bytes(svg_string=svg.decode(),skip_system_fonts=True)
save_bytes(social/'roomcove-social-card.png',png)
im=Image.open(BytesIO(png))
for size in ((600,315),(300,158)):save_image(social/f'roomcove-social-card-preview-{size[0]}.png',im.resize(size,Image.Resampling.LANCZOS))

email=directory('email')
logo_path=OUT/'logo-variations/roomcove-logo-horizontal.png'
logo_im=Image.open(logo_path);logo_im=logo_im.crop(logo_im.getbbox())
logo_im=logo_im.resize((560,round(560*logo_im.height/logo_im.width)),Image.Resampling.LANCZOS)
save_image(email/'roomcove-email-logo-2x.png',logo_im)
html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RoomCove email template</title></head>
<body style="margin:0;background:#F3EDE4;color:#1F2A33;font-family:Inter,Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F3EDE4"><tr><td align="center" style="padding:32px 12px">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#fff;border-radius:18px;overflow:hidden">
<tr><td align="center" style="padding:32px 24px;background:#F7F0E2"><img src="{{LOGO_PNG_URL}}" alt="RoomCove" width="280" height="{{LOGO_HEIGHT}}" style="display:block;width:280px;max-width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:32px 28px 16px"><h1 style="margin:0 0 16px;font-size:26px;line-height:1.25">{{HEADLINE}}</h1><p style="margin:0;font-size:16px;line-height:1.6;color:#6B7780">{{BODY}}</p></td></tr>
<tr><td style="padding:12px 28px 36px"><a href="{{CTA_URL}}" style="display:inline-block;background:#C9735A;color:#fff;text-decoration:none;font-size:16px;font-weight:600;padding:14px 24px;border-radius:999px">{{CTA_LABEL}}</a></td></tr>
<tr><td style="padding:20px 28px;background:#F7F0E2;color:#6B7780;font-size:12px;line-height:1.6">RoomCove · Your space, your possibilities.<br><a href="{{UNSUBSCRIBE_URL}}" style="color:#3A6F79">Unsubscribe</a></td></tr>
</table></td></tr></table></body></html>'''.replace('{{LOGO_HEIGHT}}',str(round(logo_im.height/2)))
save_bytes(email/'roomcove-email-template.html',html.encode())
sample=html.replace('{{LOGO_PNG_URL}}','roomcove-email-logo-2x.png').replace('{{HEADLINE}}','[Your email headline]').replace('{{BODY}}','[Add your message here. This editable sample is a template, not a scheduled campaign.]').replace('{{CTA_LABEL}}','[Your call to action]').replace('{{CTA_URL}}','#sample-cta').replace('{{UNSUBSCRIBE_URL}}','#sample-unsubscribe')
save_bytes(email/'roomcove-email-sample.html',sample.encode())
blocked=sample.replace('<img src="roomcove-email-logo-2x.png"','<img src="image-intentionally-blocked.png"')
save_bytes(email/'roomcove-email-image-blocked.html',blocked.encode())

for folder in (hero,results,social,email):
    manifest={'brief':str((ROOT/'asset-briefs/briefs'/({'hero':'hero-image','results':'results-illustration','social':'social-share-card','email':'email-branding'}[folder.name]+'.md')).relative_to(ROOT)),'generation':'Built-in image_gen for original illustrations; deterministic layout/type composition for brand elements.','pillow_version':Image.__version__,'generated_source_sha256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in GEN.glob('*.png')},'outputs':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in folder.iterdir() if p.is_file() and p.suffix in ('.png','.webp','.svg','.html')}}
    if folder==results:manifest['editable_source_note']='Composition SVGs embed selected raster illustrations; no claim of editable vector scene geometry.'
    save_bytes(folder/(folder.name+'-manifest.json'),(json.dumps(manifest,indent=2)+'\n').encode())
print('Created hero, results, social, and email packages.')
