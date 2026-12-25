"""Build aligned RoomCove layers and a deterministic 390-frame RGBA reveal."""
from pathlib import Path
from io import BytesIO
import copy
import hashlib
import json
import math
import random
import sys
import xml.etree.ElementTree as ET
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'.tmp/wordmark-tools'))
import resvg_py
OUT=ROOT/'asset-briefs/outputs/animation'
LAYERS=OUT/'layers';FRAMES=OUT/'frames'
for p in (OUT,LAYERS,FRAMES,LAYERS/'glyphs'):p.mkdir(parents=True,exist_ok=True)
N='{http://www.w3.org/2000/svg}'
ET.register_namespace('',N[1:-1])
manifest=json.loads((ROOT/'asset-briefs/outputs/logo-variations/logo-variations-manifest.json').read_text())
layout=manifest['variations']['roomcove-logo-horizontal-tagline']
placements={x['component']:x for x in layout['placements']}
W,H=layout['dimensions']
target=Image.open(ROOT/'asset-briefs/outputs/logo-variations/roomcove-logo-horizontal-tagline.png').convert('RGBA')
original=Image.open(ROOT/'assets/marks/roomcove-logomark.png').convert('RGBA')
base_raw=Image.open(ROOT/'asset-briefs/outputs/generated-sources/room-base.png').convert('RGBA').resize(original.size,Image.Resampling.LANCZOS)

def svg_render(root,width=None,height=None):
    return Image.open(BytesIO(resvg_py.svg_to_bytes(svg_string=ET.tostring(root,encoding='unicode'),width=width,height=height,skip_system_fonts=True))).convert('RGBA')
def png(p,im):im.save(p,compress_level=3)
def fade(im,opacity):
    if opacity>=.999:return im
    im=im.copy();im.putalpha(im.getchannel('A').point(lambda a:round(a*max(0,opacity))));return im
def ease(v):
    v=max(0,min(1,v));return v*v*(3-2*v)
def put(canvas,im,x,y,opacity=1):
    if opacity<=0:return
    canvas.alpha_composite(fade(im,opacity),(round(x),round(y)))

# Source-aligned architectural masks retain original image surfaces.
floor=[(40,426),(252,313),(462,426),(252,546)]
geometries={
 'left-wall':[(0,143),(40,166),(252,47),(252,313),(40,426),(0,449),(0,143)],
 'right-wall':[(252,47),(462,166),(504,143),(504,449),(462,426),(252,313)],
 'floor':floor,
 'upper-rim':[(0,143),(252,0),(504,143),(462,166),(252,47),(40,166)],
 'lower-left':[(0,449),(40,426),(252,546),(252,592)],
 'lower-right':[(252,546),(462,426),(504,449),(252,592)],
}
masks={}
for name,points in geometries.items():
    mask=Image.new('L',original.size);ImageDraw.Draw(mask).polygon(points,fill=255)
    mask=Image.fromarray(np.minimum(np.array(mask),np.array(original.getchannel('A'))).astype('uint8'))
    masks[name]=mask;png(LAYERS/f'{name}-mask.png',mask)
cove=Image.new('L',original.size);d=ImageDraw.Draw(cove)
d.rounded_rectangle((178,144,326,404),radius=74,fill=255)
d.rectangle((178,218,326,404),fill=255)
d.polygon(floor,fill=0)
cove=Image.fromarray(np.minimum(np.array(cove),np.array(original.getchannel('A'))).astype('uint8'))
png(LAYERS/'cove-interior-mask.png',cove)
for name in ('left-wall','right-wall'):
    mask=Image.fromarray(np.maximum(np.array(masks[name],dtype=np.int16)-np.array(cove,dtype=np.int16),0).astype('uint8'))
    masks[name]=mask;png(LAYERS/f'{name}-mask.png',mask)
# Reconstruction is restricted to the unlit arch; other room pixels remain original.
base=Image.composite(base_raw,original,cove)
png(LAYERS/'room-base-spark-free.png',base)
png(LAYERS/'room-reference.png',original)

room_paths='''<svg xmlns="http://www.w3.org/2000/svg" width="504" height="592" viewBox="0 0 504 592"><g fill="none" stroke="#6B7780" stroke-width="2.4" stroke-linejoin="round"><path d="M252 1 503 143V449L252 591 1 449V143Z"/><path d="M1 143 40 166 252 47 462 166 503 143M40 166V426L252 546 462 426V166M1 449 40 426 252 313 462 426 503 449M252 47V144M252 546V591"/><path d="M178 352V218A74 74 0 0 1 326 218V352"/></g></svg>'''
(LAYERS/'room-outlines.svg').write_text(room_paths,encoding='utf-8')
room_outline=svg_render(ET.fromstring(room_paths))
png(LAYERS/'room-outlines.png',room_outline)
spark_raw=Image.open(ROOT/'asset-briefs/outputs/generated-sources/spark.png').convert('RGBA')
spark=spark_raw.crop(spark_raw.getchannel('A').point(lambda a:255 if a>10 else 0).getbbox())
spark.thumbnail((103,112),Image.Resampling.LANCZOS)
spark_layer=Image.new('RGBA',original.size)
put(spark_layer,spark,252-spark.width/2,238-spark.height/2)
png(LAYERS/'spark.png',spark_layer)

word_source=ET.parse(ROOT/'asset-briefs/outputs/wordmark/roomcove-wordmark.svg').getroot()
word_bounds=manifest['visible_source_bounds_px']['wordmark']
wp=placements['wordmark'];tp=placements['tagline'];mp=placements['mark']
word_source.set('viewBox',f'{word_bounds[0]} {word_bounds[1]} {word_bounds[2]-word_bounds[0]} {word_bounds[3]-word_bounds[1]}')
word_source.set('width',str(round(wp['width'])))
word_source.set('height',str(round(wp['height'])))
word=svg_render(word_source,round(wp['width']),round(wp['height']))
png(LAYERS/'wordmark-colored.png',word)
main=next(g for g in word_source.findall(N+'g'))
outline_root=ET.Element(N+'svg',{'width':str(round(wp['width'])),'height':str(round(wp['height'])),'viewBox':word_source.get('viewBox')})
og=ET.SubElement(outline_root,N+'g',{'transform':main.get('transform'),'fill':'none','stroke':'#6B7780','stroke-width':'13','stroke-linejoin':'round'})
for group in list(main)[:2]:
    for path in group.findall(N+'path'):og.append(copy.deepcopy(path))
(LAYERS/'wordmark-outlines.svg').write_bytes(ET.tostring(outline_root,encoding='utf-8',xml_declaration=True))
word_outline=svg_render(outline_root,round(wp['width']),round(wp['height']))
png(LAYERS/'wordmark-outlines.png',word_outline)

tag_source=ET.parse(ROOT/'asset-briefs/outputs/tagline/roomcove-tagline.svg').getroot()
tag_group=tag_source.find(N+'g')
tag_paths=tag_group.findall(N+'path')
text='Your room, reimagined. Live it!'
chars=[(i,c) for i,c in enumerate(text) if c!=' ']
assert len(chars)==len(tag_paths)==27
tb=manifest['visible_source_bounds_px']['tagline'];ts=tp['width']/(tb[2]-tb[0])
randomizer=random.Random(20261225)
order=list(range(27));randomizer.shuffle(order)
scatter_order=list(range(27));randomizer.shuffle(scatter_order)
glyphs=[]
for j,(path,(index,char)) in enumerate(zip(tag_paths,chars)):
    root=ET.Element(N+'svg',dict(tag_source.attrib))
    g=ET.SubElement(root,N+'g',dict(tag_group.attrib));g.append(copy.deepcopy(path))
    image=svg_render(root);bbox=image.getbbox();image=image.crop(bbox)
    image=image.resize((max(1,round(image.width*ts)),max(1,round(image.height*ts))),Image.Resampling.LANCZOS)
    filename=f'{j+1:02d}-{ord(char):04x}.png';png(LAYERS/'glyphs'/filename,image)
    (LAYERS/'glyphs'/filename.replace('.png','.svg')).write_bytes(ET.tostring(root,encoding='utf-8',xml_declaration=True))
    x=tp['x']+(bbox[0]-tb[0])*ts;y=tp['y']+(bbox[1]-tb[1])*ts
    glyphs.append({'character':char,'sentence_index':index,'filename':filename,'source_path_transform':path.get('transform'),'source_group_transform':tag_group.get('transform'),'source_bounds':bbox,'x':x,'y':y,'width':image.width,'height':image.height,'release':3.04+order[j]/27*.95,'scatter_x':tp['x']+scatter_order[j]/27*tp['width'],'scatter_y':tp['y']+randomizer.uniform(-8,55),'angle':randomizer.uniform(-34,34),'arrange_delay':randomizer.uniform(0,.4),'image':image})

neutral=ImageOps.grayscale(base).convert('RGBA');neutral.putalpha(base.getchannel('A'))
neutral=fade(neutral,.16)
yy,xx=np.mgrid[0:original.height,0:original.width]
distance=np.sqrt(((xx-252)/530)**2+((yy-238)/450)**2)
room_reveal=np.clip(distance,0,1)
word_columns=np.linspace(0,1,word.width)[None,:]
glow_size=(1000,600)
gy,gx=np.mgrid[0:glow_size[1],0:glow_size[0]]
radial=np.sqrt(((gx-500)/490)**2+((gy-300)/285)**2)
halo_array=np.zeros((600,1000,4),dtype=np.uint8)
warm=np.array([242,166,90]);coral=np.array([224,130,95]);teal=np.array([76,138,148])
mix=np.clip(radial/.55,0,1)[:,:,None]
halo_rgb=warm*(1-mix)+coral*mix
edge=np.clip((radial-.55)/.45,0,1)[:,:,None]
halo_rgb=halo_rgb*(1-edge)+teal*edge
halo_array[:,:,:3]=halo_rgb.astype('uint8')
halo_array[:,:,3]=(np.clip(1-radial,0,1)**2*100).astype(np.uint8)
halo=Image.fromarray(halo_array)
png(LAYERS/'halo.png',halo)
sx,sy=mp['x']+252,mp['y']+238

registration={'canvas':[W,H],'room_transform':mp,'wordmark_transform':wp,'tagline_transform':tp,'fps':30,'duration':13,'seed':20261225,'glyphs':[{k:v for k,v in g.items() if k!='image'} for g in glyphs],'reconstruction_note':'Generated base is a reviewed reconstruction; it is composited only inside the arch mask. Original mark is used for the exact final frame.','mask_note':'Masks trace current source architectural boundaries; anti-aliased outline geometry is an animation derivative.'}
(LAYERS/'registration.json').write_text(json.dumps(registration,indent=2)+'\n',encoding='utf-8')

def frame(t):
    if t>=10.5:return target.copy()
    im=Image.new('RGBA',(W,H))
    fade_in=ease(t/.8)
    progress=ease((t-7)/3.4)
    put(im,neutral,mp['x'],mp['y'],fade_in*(1-progress))
    put(im,room_outline,mp['x'],mp['y'],fade_in*(1-progress))
    put(im,word_outline,wp['x'],wp['y'],fade_in*(1-progress))
    if progress>0:
        # A soft front expands from the cove over the original colored artwork.
        amount=np.clip((progress-room_reveal)*7+progress*.6,0,1)
        colored=original.copy();colored.putalpha(Image.fromarray((np.array(original.getchannel('A'))*amount).astype('uint8')))
        put(im,colored,mp['x'],mp['y'])
        fill=np.broadcast_to(np.clip((progress-word_columns)*5+.25,0,1),(word.height,word.width))
        colored_word=word.copy();colored_word.putalpha(Image.fromarray((np.array(word.getchannel('A'))*fill).astype('uint8')))
        put(im,colored_word,wp['x'],wp['y'])
    if 1.5<t<10.3:
        appear=ease((t-1.5)/1.0)
        glow_strength=.18*appear if t<6 else (.7+math.sin((t-6)*5)*.12)*(1-ease((t-8)/2.3))
        scale_halo=.3 if t<6 else .3+ease((t-6)/1.1)*.3
        hg=halo.resize((round(1000*scale_halo),round(600*scale_halo)),Image.Resampling.BILINEAR)
        put(im,hg,sx-hg.width/2,sy-hg.height/2,glow_strength)
        angle=0
        if 3<t<3.6:angle=-360*ease((t-3)/.6)
        elif 3.6<=t<4.2:angle=math.sin((t-3.6)/.6*4*math.pi)*12*(1-(t-3.6)/.6)
        size=.24+.76*appear
        star=spark.resize((max(1,round(spark.width*size)),max(1,round(spark.height*size))),Image.Resampling.LANCZOS)
        star=star.rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
        put(im,star,sx-star.width/2,sy-star.height/2,appear*(1-ease((t-9.7)/.6)))
    for g in glyphs:
        if t<g['release']:continue
        fly=ease((t-g['release'])/.86)
        x=sx+(g['scatter_x']-sx)*fly
        y=sy+(g['scatter_y']-sy)*fly-170*math.sin(math.pi*fly)
        angle=g['angle']*fly
        if fly>=1:
            bounce=max(0,1-(t-g['release']-.86)/.7)
            y-=abs(math.sin((t-g['release']-.86)*12))*14*bounce
        arrange=ease((t-7-g['arrange_delay'])/2.6)
        x=x+(g['x']-x)*arrange;y=y+(g['y']-y)*arrange
        angle*=1-arrange
        sprite=g['image']
        if abs(angle)>.1:sprite=sprite.rotate(angle,resample=Image.Resampling.BICUBIC,expand=True)
        put(im,sprite,x-(sprite.width-g['width'])/2,y-(sprite.height-g['height'])/2,ease((t-g['release'])/.12))
    # Fade into the exact approved static composition before the final still hold.
    settle=ease((t-10.05)/.45)
    if settle>0:im=Image.blend(im,target,settle)
    return im

if '--skip-frames' not in sys.argv:
    for i in range(390):
        png(FRAMES/f'frame-{i:04d}.png',frame(i/30))
        if i%60==0:print(f'Rendered {i}/390 frames',flush=True)
png(OUT/'roomcove-brand-poster.png',target)
assert np.array_equal(np.array(Image.open(FRAMES/'frame-0315.png')),np.array(target))
assert all(hashlib.sha256((FRAMES/f'frame-{i:04d}.png').read_bytes()).digest()==hashlib.sha256((FRAMES/'frame-0315.png').read_bytes()).digest() for i in range(315,390))
story=Image.new('RGB',(1440,7*250),'#F3EDE4')
draw=ImageDraw.Draw(story)
for row,t in enumerate((.9,2.6,3.7,5.2,6.7,8.6,11.8)):
    f=frame(t);f.thumbnail((1360,215),Image.Resampling.LANCZOS)
    story.paste(f,((1440-f.width)//2,row*250+25),f)
    draw.text((20,row*250+8),f'{t:.1f} s',fill='#1F2A33')
png(OUT/'roomcove-brand-storyboard.png',story)
# Transparent GIF with binary alpha; reserved palette index 255 represents transparency.
gif_frames=[]
for i in range(195+8):
    t=i/15
    im=frame(min(t,12.99)).resize((1222,368),Image.Resampling.LANCZOS)
    if i>=195:im=fade(im,1-(i-195)/7)
    alpha=im.getchannel('A');pal=im.convert('RGB').quantize(colors=255)
    pal.paste(255,mask=alpha.point(lambda a:255 if a<128 else 0));pal.info['transparency']=255
    gif_frames.append(pal)
gif_durations=[round((i+1)*100/15)*10-round(i*100/15)*10 for i in range(len(gif_frames))]
gif_frames[0].save(OUT/'roomcove-brand-reveal.gif',save_all=True,append_images=gif_frames[1:],duration=gif_durations,loop=0,transparency=255,disposal=2,optimize=False)
registration['checks']={'frame_count':390,'final_hold_frames':75,'final_hold_matches_target_rgba':True,'gif_note':'Binary alpha; soft halo intentionally thresholded.'}
(OUT/'animation-manifest.json').write_text(json.dumps(registration,indent=2)+'\n',encoding='utf-8')
print('Completed lossless frame sequence, glyph package, storyboard and GIF.',flush=True)
