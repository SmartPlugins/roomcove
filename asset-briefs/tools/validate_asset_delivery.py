"""Check the produced asset packages, alpha exports, and local browser proofs."""
from pathlib import Path
import functools
import hashlib
import http.server
import json
import re
import sys
import threading
from PIL import Image

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'.tmp/wordmark-tools'))
from playwright.sync_api import sync_playwright
from pypdf import PdfReader
OUT=ROOT/'asset-briefs/outputs'
QA=OUT/'qa';QA.mkdir(exist_ok=True)
checks=[]
def verify(condition,label):
    assert condition,label
    checks.append(label)
expected={
 'hero/roomcove-hero-desktop.png':(1600,900),
 'hero/roomcove-hero-mobile.png':(900,1200),
 'social/roomcove-social-card.png':(1200,630),
 'results/roomcove-results-empty.png':(800,600),
 'results/roomcove-plan-saved.png':(800,600),
 'icons/apple-touch-icon.png':(180,180),
 'icons/icon-192.png':(192,192),
 'icons/icon-512.png':(512,512),
}
for name,size in expected.items():verify(Image.open(OUT/name).size==size,'Dimensions: '+name)
ico=Image.open(OUT/'icons/favicon.ico')
verify(ico.ico.sizes()=={(16,16),(32,32),(48,48)},'ICO contains 16/32/48 entries')
for name in ('results/roomcove-results-empty.png','results/roomcove-plan-saved.png','animation/webm-alpha-check.png','animation/prores-alpha-check.png'):
    im=Image.open(OUT/name)
    verify(im.mode=='RGBA' and im.getextrema()[3]==(0,255),'Alpha range: '+name)
frames=list((OUT/'animation/frames').glob('frame-*.png'))
verify(len(frames)==390,'Animation contains 390 lossless frames')
target=Image.open(OUT/'logo-variations/roomcove-logo-horizontal-tagline.png').convert('RGBA')
target_hash=hashlib.sha256(target.tobytes()).hexdigest()
for i in range(315,390):verify(hashlib.sha256(Image.open(OUT/f'animation/frames/frame-{i:04d}.png').convert('RGBA').tobytes()).hexdigest()==target_hash,f'Final hold frame {i} matches reference RGBA')
verify(len(list((OUT/'animation/layers/glyphs').glob('*.png')))==27,'27 independent tagline glyphs')
gif=Image.open(OUT/'animation/roomcove-brand-reveal.gif');duration=0
for i in range(gif.n_frames):gif.seek(i);duration+=gif.info.get('duration',0)
verify(13500<=duration<=13550,'GIF preserves 13-second story plus 0.5-second reset')
verify(len(PdfReader(str(OUT/'presentations/roomcove-slide-template-proof.pdf')).pages)==5,'Presentation PDF has five pages')

class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
handler=functools.partial(Handler,directory=str(OUT))
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
base=f'http://127.0.0.1:{server.server_port}'
browser_record={}
try:
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True)
        page=browser.new_page(viewport={'width':1440,'height':1000})
        page.goto(base+'/index.html',wait_until='networkidle')
        verify(page.locator('.card').count()==9,'Gallery includes nine asset groups')
        images=page.locator('img').evaluate_all('(nodes)=>nodes.map(n=>({src:n.getAttribute("src"),ok:n.complete && n.naturalWidth>0}))')
        verify(all(x['ok'] for x in images),'All gallery images load')
        page.screenshot(path=str(OUT/'roomcove-assets-gallery-preview.png'),full_page=True)
        page.goto(base+'/animation/review.html',wait_until='networkidle')
        video=page.locator('video')
        page.wait_for_function('document.querySelector("video").readyState>=2')
        meta=video.evaluate('(v)=>({width:v.videoWidth,height:v.videoHeight,duration:v.duration})')
        verify(meta['width']==2444 and meta['height']==735 and abs(meta['duration']-13)<.1,'WebM browser dimensions and 13-second duration')
        video.evaluate('(v)=>new Promise(resolve=>{v.addEventListener("seeked",resolve,{once:true});v.currentTime=8.6})')
        video.evaluate('(v)=>{v.muted=true;return v.play()}')
        page.wait_for_function('document.querySelector("video").currentTime>8.9')
        video.evaluate('(v)=>v.pause()')
        pixels=video.evaluate('(v)=>{const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;const ctx=c.getContext("2d");ctx.drawImage(v,0,0);const a=ctx.getImageData(0,0,c.width,c.height).data;let visible=0;for(let i=3;i<a.length;i+=4)if(a[i]>20)visible++;return {corner:a[3],visible}}')
        alpha=pixels['corner']
        verify(alpha==0,'WebM preserves transparent corner in actual browser playback')
        verify(pixels['visible']>50000,'WebM browser playback presents visible artwork, not a blank transparent frame')
        video.evaluate('(v)=>{v.controls=false}')
        for theme in ('','dark'):
            page.evaluate('(t)=>setBackground(t)',theme)
            page.locator('#stage').screenshot(path=str(QA/('animation-playback-'+(theme or 'light')+'.png')))
        page.goto(base+'/email/roomcove-email-sample.html')
        page.set_viewport_size({'width':375,'height':850})
        verify(page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'Email sample has no horizontal overflow at 375 px')
        page.goto(base+'/presentations/roomcove-slide-template.html')
        verify(page.locator('.slide').count()==5 and page.locator('[contenteditable=true]').count()>=15,'Five editable HTML slide layouts')
        page.locator('[contenteditable=true]').first.fill('[Edited title for validation]')
        with page.expect_download() as download:
            page.get_by_role('button',name='Save edited template').click()
        saved=QA/'template-save-check.html';download.value.save_as(str(saved))
        verify('[Edited title for validation]' in saved.read_text(encoding='utf-8'),'Template Save button preserves edited text')
        browser_record={'engine':'Headless Microsoft Edge','version':browser.version,'webm':meta,'webm_corner_alpha':alpha}
        browser.close()
finally:server.shutdown();server.server_close()

record={'checks':checks,'passed':len(checks),'browser':browser_record,'gif_duration_ms':duration,'gif_stored_frames':gif.n_frames,'lossless_frames':390,'final_hold_rgba_matches':True,'limitations':['Presentation native source is HTML/CSS, not PPTX.','Email was browser-tested, not tested in Outlook/Gmail.','Generated room-base/spark are reconstructed intermediate layers.','GIF has binary transparency; MP4 preview has an opaque sand background.']}
(OUT/'delivery-validation.json').write_text(json.dumps(record,indent=2)+'\n',encoding='utf-8')
print(f'PASS: {len(checks)} checks; actual WebM alpha playback; saved editable template; 390 frames and 75-frame exact hold.')
