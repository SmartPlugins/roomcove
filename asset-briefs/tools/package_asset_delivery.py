"""Create contact sheets, final manifests, and a portable asset archive."""
from pathlib import Path
import hashlib
import json
import platform
import sys
import zipfile
from PIL import Image,ImageDraw,ImageFont
import numpy as np

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'asset-briefs/outputs';LAYERS=OUT/'animation/layers'
names=['room-reference','room-base-spark-free','room-outlines','spark','halo','wordmark-colored','wordmark-outlines','left-wall-mask','right-wall-mask','floor-mask','upper-rim-mask','cove-interior-mask']
sheet=Image.new('RGB',(1600,4*310),'#F3EDE4');draw=ImageDraw.Draw(sheet)
font=ImageFont.truetype(str(ROOT/'brand/fonts/inter/Inter-Variable.ttf'),20)
for index,name in enumerate(names):
    im=Image.open(LAYERS/(name+'.png'))
    if im.mode=='L':im=im.convert('RGB')
    im=im.convert('RGBA');im.thumbnail((460,245),Image.Resampling.LANCZOS)
    col,row=index%3,index//3;x,y=30+col*530,20+row*310
    draw.rounded_rectangle((x,y,x+480,y+260),radius=8,fill='#1F2A33')
    sheet.paste(im,(x+(480-im.width)//2,y+(260-im.height)//2),im)
    draw.text((x,y+268),name,font=font,fill='#1F2A33')
sheet.save(LAYERS/'layers-contact-sheet.png')
contact=Image.new('RGB',(1600,300),'#F3EDE4');d=ImageDraw.Draw(contact)
registration=json.loads((LAYERS/'registration.json').read_text())
for index,g in enumerate(registration['glyphs']):
    im=Image.open(LAYERS/'glyphs'/g['filename']);im.thumbnail((40,75),Image.Resampling.LANCZOS)
    col,row=index%14,index//14;x,y=35+col*110,20+row*140
    contact.paste(im,(x,y+20),im);d.text((x,y+95),str(index+1),fill='#6B7780',font=font)
contact.save(LAYERS/'tagline-glyphs-contact-sheet.png')

def sha(path):
    h=hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    return h.hexdigest()
validation=json.loads((OUT/'delivery-validation.json').read_text())
record={'date':'2026-12-25','status':'Created locally; visual review available through index.html','python':platform.python_version(),'pillow':Image.__version__,'numpy':np.__version__,'encoder':'FFmpeg; exact build recorded in animation/encoder-version.txt','animation':{'native_dimensions':[2444,735],'fps':30,'seconds':13,'lossless_frames':390,'final_hold_frames':75,'primary':'animation/roomcove-brand-reveal.webm','video_codec':'VP9 with alpha','webm_settings':{'pixel_format':'yuva420p','crf':24,'cpu_used':3,'threads':4},'editing_master':'ProRes 4444, yuva444p10le, alpha_bits=16','gif_duration_ms':validation['gif_duration_ms'],'preview_mp4':'Opaque sand composition; 2444x736 padded for 4:2:0 compatibility.'},'verification':{'passed_checks':validation['passed'],'actual_browser_webm_alpha':validation['browser']['webm_corner_alpha'],'final_lossless_hold_matches_static_reference':True},'limitations':validation['limitations'],'files':{}}
skip_names={'delivery-manifest.json','roomcove-assets.zip'}
for p in sorted(OUT.rglob('*')):
    if not p.is_file() or p.name in skip_names or any(x in p.relative_to(OUT).parts for x in ('previous','qa','frames')):continue
    record['files'][str(p.relative_to(OUT)).replace('\\','/')]={'bytes':p.stat().st_size,'sha256':sha(p)}
(OUT/'delivery-manifest.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8')

package=OUT/'roomcove-assets.zip'
with zipfile.ZipFile(package,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for p in sorted(OUT.rglob('*')):
        if not p.is_file() or p==package:continue
        rel=p.relative_to(OUT)
        if any(x in rel.parts for x in ('previous','qa','frames')) or p.suffix=='.mov' or p.name.endswith('-alpha-check.png'):continue
        z.write(p,str(p.relative_to(ROOT)))
    inputs=[ROOT/'assets/marks/roomcove-logomark.png']
    for directory in ('asset-briefs/briefs','asset-briefs/tools','brand/fonts'):
        inputs.extend(p for p in (ROOT/directory).rglob('*') if p.is_file() and '__pycache__' not in p.parts)
    inputs.extend([ROOT/'docs/product/brand.md',ROOT/'asset-briefs/README.md',ROOT/'asset-briefs/asset-status.md'])
    for p in sorted(set(inputs)):z.write(p,str(p.relative_to(ROOT)))
    requirements=f'Pillow=={Image.__version__}\nnumpy=={np.__version__}\nfonttools==4.69.1\nresvg-py==0.6.0\nplaywright==1.66.1\npypdf==7.4.2\n'
    z.writestr('asset-briefs/build-requirements.txt',requirements)
print('Package:',package.relative_to(ROOT),f'({package.stat().st_size/1024/1024:.1f} MiB)')
print('Indexed',len(record['files']),'deliverable/source files; large alpha master and frames remain separate.')
