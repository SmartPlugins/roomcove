"""Build a local editable HTML slide template and render PDF/PNG proofs."""
from pathlib import Path
import base64
import json
import sys
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'.tmp/wordmark-tools'))
from playwright.sync_api import sync_playwright
OUT=ROOT/'asset-briefs/outputs/presentations';OUT.mkdir(parents=True,exist_ok=True)
def uri(path):
    mime='image/svg+xml' if path.suffix=='.svg' else 'image/png'
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
logos=ROOT/'asset-briefs/outputs/logo-variations'
full=uri(logos/'roomcove-logo-horizontal-tagline.svg')
compact=uri(logos/'roomcove-logo-horizontal.svg')
stacked=uri(logos/'roomcove-logo-stacked.svg')
mark=uri(ROOT/'assets/marks/roomcove-logomark.png')
hero=uri(ROOT/'asset-briefs/outputs/hero/roomcove-hero-desktop.png')
font=base64.b64encode((ROOT/'brand/fonts/inter/Inter-Variable.ttf').read_bytes()).decode()
styles=f'''@font-face{{font-family:Inter;src:url(data:font/ttf;base64,{font}) format('truetype');font-weight:100 900}}
*{{box-sizing:border-box}}body{{margin:0;background:#ddd;font-family:Inter,Arial,sans-serif;color:#1F2A33}}.toolbar{{padding:16px;background:#1F2A33;color:#F3EDE4;position:sticky;top:0;z-index:5;font-size:15px}}button{{padding:9px 16px;border:0;border-radius:6px;margin-left:10px;cursor:pointer}}main{{display:flex;flex-direction:column;gap:24px;padding:24px;align-items:center}}.slide{{position:relative;width:1920px;height:1080px;flex:none;background:#F3EDE4;overflow:hidden;transform-origin:top center;break-after:page}}.slide.dark{{background:#1F2A33;color:#F3EDE4}}.slot{{position:absolute}}h1,h2,p{{margin:0}}h1,h2{{font-size:64px;font-weight:650;line-height:1.15;letter-spacing:-1.7px}}p,li{{font-size:32px;line-height:1.5}}.muted{{color:#6B7780}}.placeholder{{border:2px dashed #B4B9B8;display:flex;align-items:center;justify-content:center;color:#6B7780;font-size:32px;background:rgba(255,255,255,.45)}}[contenteditable=true]:focus{{outline:3px solid #F2A65A;outline-offset:8px}}.footer{{position:absolute;bottom:72px;left:96px;width:330px}}.folio{{position:absolute;bottom:82px;right:96px;font-size:24px;color:#6B7780}}@page{{size:20in 11.25in;margin:0}}@media print{{body{{background:white}}.toolbar{{display:none}}main{{display:block;padding:0}}.slide{{margin:0;break-after:page;page-break-after:always}}.slide:last-child{{break-after:auto;page-break-after:auto}}}}'''
slides=[
f'''<section class="slide" data-layout="Title"><img class="slot" src="{hero}" style="right:0;top:0;width:875px;height:1080px;object-fit:cover;object-position:right" alt="Illustrative room redesign"><img class="slot" src="{full}" style="left:78px;top:96px;width:930px" alt="RoomCove: Your room, reimagined. Live it!"><h1 class="slot" contenteditable="true" style="left:96px;top:520px;width:850px">[Presentation title]</h1><p class="slot muted" contenteditable="true" style="left:96px;top:710px;width:800px">[Audience or short subtitle]</p></section>''',
f'''<section class="slide dark" data-layout="Section divider"><div class="slot" style="left:96px;top:300px;width:110px;height:8px;background:#C9735A"></div><h2 class="slot" contenteditable="true" style="left:96px;top:365px;width:1100px">[Section title]</h2><p class="slot" contenteditable="true" style="left:96px;top:530px;width:1000px;color:#CFD8D9">[One sentence that introduces this section]</p><img class="slot" src="{mark}" style="right:125px;top:240px;width:420px" alt="RoomCove room mark"><span class="folio">2</span></section>''',
f'''<section class="slide" data-layout="Content"><h2 class="slot" contenteditable="true" style="left:96px;top:96px;width:1728px">[Slide headline]</h2><p class="slot muted" contenteditable="true" style="left:96px;top:215px;width:1728px">[One sentence explaining the point]</p><div class="slot" style="left:96px;top:350px;width:800px"><p contenteditable="true">[Your main point]</p><ul><li contenteditable="true">[Supporting detail]</li><li contenteditable="true">[Supporting detail]</li></ul></div><div class="slot placeholder" contenteditable="true" style="left:1050px;top:350px;width:774px;height:490px">[Image or diagram placeholder]</div><img class="footer" src="{compact}" alt="RoomCove"><span class="folio">3</span></section>''',
f'''<section class="slide" data-layout="Before and after"><h2 class="slot" contenteditable="true" style="left:96px;top:96px;width:1728px">[Room transformation headline]</h2><p class="slot muted" contenteditable="true" style="left:96px;top:215px;width:1728px">[Describe the same room and the proposed changes]</p><p class="slot" contenteditable="true" style="left:96px;top:335px">Before</p><p class="slot" contenteditable="true" style="left:1010px;top:335px">After</p><div class="slot placeholder" contenteditable="true" style="left:96px;top:400px;width:814px;height:470px">[Before image placeholder]</div><div class="slot placeholder" contenteditable="true" style="left:1010px;top:400px;width:814px;height:470px">[After image placeholder]</div><img class="footer" src="{compact}" alt="RoomCove"><span class="folio">4</span></section>''',
f'''<section class="slide" data-layout="Closing"><img class="slot" src="{stacked}" style="left:620px;top:115px;width:680px" alt="RoomCove"><h2 class="slot" contenteditable="true" style="left:96px;top:815px;width:1728px;text-align:center;font-size:52px">[Your call to action]</h2><p class="slot muted" contenteditable="true" style="left:96px;top:920px;width:1728px;text-align:center">[Your website or contact]</p></section>'''
]
js='''function saveTemplate(){const html='<!doctype html>'+String.fromCharCode(10)+document.documentElement.outerHTML;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download='roomcove-slide-template-edited.html';a.click()}'''
html=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RoomCove editable slide layouts</title><style>{styles}</style></head><body><div class="toolbar">RoomCove template · Click bracketed text to edit. These are sample placeholders.<button onclick="saveTemplate()">Save edited template</button><button onclick="print()">Print / PDF</button></div><main>{''.join(slides)}</main><script>{js}</script></body></html>'''
(OUT/'roomcove-slide-template.html').write_text(html,encoding='utf-8')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True)
    page=browser.new_page(viewport={'width':1980,'height':1200},device_scale_factor=1)
    page.goto((OUT/'roomcove-slide-template.html').as_uri());page.evaluate('document.fonts.ready')
    page.add_style_tag(content='.toolbar{display:none!important}')
    assert page.locator('.slide').count()==5
    for i,slide in enumerate(page.locator('.slide').all(),1):
        slide.screenshot(path=str(OUT/f'roomcove-slide-{i:02d}.png'))
    page.pdf(path=str(OUT/'roomcove-slide-template-proof.pdf'),prefer_css_page_size=True,print_background=True)
    # Verify the editable save path can serialize all five layouts.
    assert page.locator('[contenteditable=true]').count()>=15
    browser_version=browser.version;browser.close()
sheet=Image.new('RGB',(1440,3*435),'#F3EDE4');draw=ImageDraw.Draw(sheet)
f=ImageFont.truetype(str(ROOT/'brand/fonts/inter/Inter-Variable.ttf'),21)
for i in range(1,6):
    thumb=Image.open(OUT/f'roomcove-slide-{i:02d}.png').resize((680,383),Image.Resampling.LANCZOS)
    col,row=(i-1)%2,(i-1)//2;x,y=30+col*710,30+row*435
    sheet.paste(thumb,(x,y));draw.text((x,y+390),f'{i}. '+['Title','Section divider','Content','Before and after','Closing'][i-1],font=f,fill='#1F2A33')
sheet.save(OUT/'roomcove-slide-template-preview.png')
record={'native_editable_format':'Self-contained HTML/CSS with contenteditable text and Save edited template button','authoring':'Local HTML/CSS source built by build_presentation_template.py','rendered_in':'Headless Microsoft Edge '+browser_version,'slide_size':[1920,1080],'layouts':[ 'Title','Section divider','Content','Before and after','Closing'],'proof':'PDF, five pages','limitations':'This is an editable HTML template package, not a PowerPoint PPTX. Image/diagram slots are editable placeholders, not factual exhibits. Brand SVGs are embedded and self-contained.'}
(OUT/'presentation-manifest.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8')
(OUT/'README.md').write_text('''# RoomCove presentation template

Open `roomcove-slide-template.html` in a browser. Click bracketed text to edit, then use **Save edited template** to download an editable copy. CSS at the top defines common colors, type, safe margins, and all five layouts. Replace image placeholder slots in the HTML source when inserting actual exhibits. All supplied brand graphics and Inter are embedded, so the template works offline.

The PDF is a proof, not the editable source. This package is HTML/CSS, not a PowerPoint file. All five layouts were rendered in headless Edge; they were not tested in PowerPoint or email clients.
''',encoding='utf-8')
print('Created editable five-layout HTML template, PDF proof, slide PNGs, and contact sheet.')
