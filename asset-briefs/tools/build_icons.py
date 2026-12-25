"""Export the icon package from the current RoomCove mark."""
from pathlib import Path
import hashlib
import json
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT/'asset-briefs/outputs/icons'
OUT.mkdir(parents=True, exist_ok=True)
SOURCE = ROOT/'assets/marks/roomcove-logomark.png'
source = Image.open(SOURCE).convert('RGBA')
def icon(size, opaque=False):
    canvas = Image.new('RGBA',(size,size),'#1F2A33' if opaque else (0,0,0,0))
    mark = source.copy()
    mark.thumbnail((round(size*.75),round(size*.75)),Image.Resampling.LANCZOS)
    # thumbnail does not upscale: use proportional resize for large masters.
    ratio = size*.75/max(source.size)
    mark = source.resize((round(source.width*ratio),round(source.height*ratio)),Image.Resampling.LANCZOS)
    canvas.alpha_composite(mark,((size-mark.width)//2,(size-mark.height)//2))
    if size==16:
        # Small-size optical adjustment: strengthen only the existing sparkle's center.
        sx=round((size-mark.width)/2+252*ratio)
        sy=round((size-mark.height)/2+238*ratio)
        ImageDraw.Draw(canvas).point((sx,sy),fill='#FFE3B8')
    return canvas.convert('RGB') if opaque else canvas
icon(1024).save(OUT/'roomcove-icon-transparent-1024.png')
icon(1024,True).save(OUT/'roomcove-icon-ink-1024.png')
for size in (16,32,48,64,128,192,512):
    icon(size).save(OUT/f'roomcove-icon-transparent-{size}.png')
for size in (192,512):
    icon(size,True).save(OUT/f'icon-{size}.png')
icon(180,True).save(OUT/'apple-touch-icon.png')
icon(48).save(OUT/'favicon.ico',format='ICO',sizes=[(16,16),(32,32),(48,48)],append_images=[icon(16),icon(32)])
sheet=Image.new('RGB',(1200,660),'#F3EDE4')
draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype(str(ROOT/'brand/fonts/inter/Inter-Variable.ttf'),22)
for col,bg in enumerate(('#FFFFFF','#1F2A33')):
    draw.rectangle((col*600,0,(col+1)*600,660),fill=bg)
    text='#1F2A33' if col==0 else '#F3EDE4'
    draw.text((col*600+32,24),'RoomCove · icon exports',fill=text,font=font)
    for i,size in enumerate((16,32,48)):
        im=icon(size)
        x=col*600+70+i*170
        sheet.paste(im,(x,100),im)
        big=im.resize((128,128),Image.Resampling.NEAREST)
        sheet.paste(big,(x-35,210),big)
        draw.text((x-12,370),f'{size} px',fill=text,font=font)
    large=icon(160)
    sheet.paste(large,(col*600+220,440),large)
sheet.save(OUT/'icons-preview.png')
manifest={'source':str(SOURCE.relative_to(ROOT)),'source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'pillow_version':Image.__version__,'resize':'LANCZOS','mark_max_dimension_ratio':.75,'small_size_adjustments':'16 px only: strengthen existing spark center with one #FFE3B8 pixel; larger sizes are direct source derivatives.','formats':{'ICO':[16,32,48],'transparent_png':[16,32,48,64,128,192,512,1024],'opaque_png':[180,192,512,1024]}}
manifest['outputs']={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in OUT.iterdir() if p.suffix in ('.png','.ico')}
(OUT/'icons-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print('Exported',len(manifest['outputs']),'icon files and preview.')
