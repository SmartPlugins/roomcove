"""Build the original RoomCove room-to-room background study (no external media)."""
from pathlib import Path
import json
import hashlib

ROOT = Path(__file__).resolve().parent

def room(x, kind, wall):
    shell = f'''<path d="M{x} 460h440v330l-220 95-220-95z" fill="url(#wall)"/>
    <path d="M{x} 790l220-80 220 80-220 95z" fill="#EADDC4"/>
    <path d="M{x+220} 460v250l220 80V460z" fill="{wall}" opacity=".24"/>
    <path d="M{x} 790l220-80V460M{x+220} 710l220 80" fill="none" stroke="#B9B2A7" stroke-width="1.5"/>
    <path d="M{x+45} 675V557a65 65 0 0 1 130 0v118z" fill="url(#window)"/>
    <path d="M{x+110} 493v182M{x+45} 595h130" stroke="#F7F0E2" stroke-width="5"/>
    <path d="M{x+47} 677l230 99-104 39-125-92z" fill="#F7F0E2" opacity=".35"/>'''
    base = f'<ellipse cx="{x+230}" cy="790" rx="155" ry="49" fill="#1F2A33" opacity=".07"/>'
    if kind == 'living':
        furnishing = f'''<ellipse cx="{x+242}" cy="796" rx="156" ry="47" fill="#C9735A" opacity=".33"/>
        <path d="M{x+143} 716q0-24 24-24h150q24 0 24 24v61H{x+143}z" fill="#3A6F79"/>
        <rect x="{x+126}" y="737" width="232" height="52" rx="17" fill="#4C8A94"/>
        <rect x="{x+151}" y="710" width="83" height="42" rx="12" fill="#F7F0E2"/>
        <rect x="{x+240}" y="710" width="78" height="42" rx="12" fill="#E0825F"/>
        <path d="M{x+146} 784v20m192-20v20" stroke="#2E5560" stroke-width="8"/>
        <ellipse cx="{x+249}" cy="808" rx="60" ry="18" fill="#C9735A"/>
        <path d="M{x+249} 811v32" stroke="#975C48" stroke-width="7"/>
        <path d="M{x+372} 756V626" stroke="#1F2A33" stroke-width="4"/>
        <path d="M{x+338} 644l18-43h32l18 43z" fill="#F7F0E2"/>
        <ellipse cx="{x+372}" cy="759" rx="24" ry="6" fill="#1F2A33"/>
        <circle cx="{x+372}" cy="651" r="35" fill="url(#light)"/>'''
    elif kind == 'bedroom':
        furnishing = f'''<ellipse cx="{x+240}" cy="804" rx="151" ry="46" fill="#3A6F79" opacity=".2"/>
        <rect x="{x+145}" y="652" width="196" height="118" rx="45" fill="#C9735A"/>
        <path d="M{x+144} 721h195l30 80H{x+116}z" fill="#F7F0E2"/>
        <path d="M{x+133} 756h219l17 45H{x+116}z" fill="#3A6F79"/>
        <rect x="{x+160}" y="700" width="72" height="35" rx="10" fill="#EADDC4"/>
        <rect x="{x+242}" y="700" width="72" height="35" rx="10" fill="#EADDC4"/>
        <path d="M{x+121} 801v18m242-18v18" stroke="#975C48" stroke-width="7"/>
        <path d="M{x+376} 736v45m-22-22h44" stroke="#C9735A" stroke-width="5"/>
        <ellipse cx="{x+376}" cy="731" rx="27" ry="10" fill="#EADDC4"/>
        <path d="M{x+376} 727v-37" stroke="#1F2A33" stroke-width="3"/>
        <path d="M{x+355} 695l8-28h26l8 28z" fill="#F2A65A"/>
        <circle cx="{x+376}" cy="696" r="42" fill="url(#light)"/>'''
    else:
        furnishing = f'''<ellipse cx="{x+232}" cy="801" rx="146" ry="43" fill="#C9735A" opacity=".22"/>
        <path d="M{x+112} 724h250l-18 21H{x+130}z" fill="#C9735A"/>
        <path d="M{x+134} 741v65m200-65v65" stroke="#975C48" stroke-width="8"/>
        <path d="M{x+216} 778v53m-25 0h50" stroke="#1F2A33" stroke-width="6"/>
        <rect x="{x+177}" y="747" width="81" height="50" rx="19" fill="#3A6F79"/>
        <path d="M{x+202} 714h78l-10-44h-58z" fill="#2E5560"/>
        <path d="M{x+205} 715h81" stroke="#1F2A33" stroke-width="5"/>
        <path d="M{x+317} 719v-66l-30-20" fill="none" stroke="#1F2A33" stroke-width="4"/>
        <path d="M{x+271} 637l19-25 22 23z" fill="#F2A65A"/>
        <path d="M{x+365} 793l-8-45h41l-8 45z" fill="#C9735A"/>
        <path d="M{x+378} 752v-79m0 37q-43-6-35-43 38 0 35 43m0 18q36-6 37-39-36-1-37 39" fill="#3A6F79"/>
        <circle cx="{x+294}" cy="646" r="42" fill="url(#light)"/>'''
    return f'''<g class="room" id="room-{kind}">{shell}{base}
    <g class="finished" id="finish-{kind}">
    <path d="M{x} 460h220v250l-220 80z" fill="{wall}" opacity=".18"/>{furnishing}</g>
    <g class="sketch" id="sketch-{kind}" fill="none" stroke="#6B7780" stroke-width="1.4" opacity=".45">
    <path d="M{x+130} 725h210v66H{x+130}zM{x+145} 725v-32h180v32M{x+145} 791v15m180-15v15"/>
    <ellipse cx="{x+239}" cy="808" rx="132" ry="35"/></g></g>'''

svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" fill="none">
<defs>
<linearGradient id="wall" x2="0" y2="1"><stop stop-color="#F7F0E2"/><stop offset="1" stop-color="#EADDC4"/></linearGradient>
<linearGradient id="window" x2="0" y2="1"><stop stop-color="#B9D2CE"/><stop offset="1" stop-color="#F7F0E2"/></linearGradient>
<radialGradient id="light"><stop stop-color="#F2A65A" stop-opacity=".6"/><stop offset="1" stop-color="#F2A65A" stop-opacity="0"/></radialGradient>
<linearGradient id="veil" x2="0" y2="1"><stop stop-color="#F3EDE4"/><stop offset=".43" stop-color="#F3EDE4"/><stop offset=".62" stop-color="#F3EDE4" stop-opacity="0"/></linearGradient>
<filter id="blur"><feGaussianBlur stdDeviation="10"/></filter>
</defs>
<path fill="#F3EDE4" d="M0 0h1600v900H0z"/>
<ellipse cx="830" cy="835" rx="660" ry="70" fill="#C9735A" opacity=".06"/>
<g id="architecture">''' + room(110,'living','#E0825F') + room(580,'bedroom','#3A6F79') + room(1050,'work','#E0825F') + '''</g>
<path fill="url(#veil)" d="M0 0h1600v900H0z"/>
<g id="spark" transform="translate(170 660)">
<circle r="48" fill="url(#light)"/>
<path d="M0-14Q2-2 14 0 2 2 0 14-2 2-14 0-2-2 0-14Z" fill="#F2A65A"/>
<circle r="3" fill="#F7F0E2"/>
</g></svg>'''

css = '''*{box-sizing:border-box}html,body{margin:0;background:#F3EDE4;width:100%;height:100%;overflow:hidden}
[data-composition-id]{position:relative;width:1600px;height:900px;overflow:hidden}svg{display:block;width:100%;height:100%}'''
js = '''window.__timelines=window.__timelines||{};
const tl=gsap.timeline({paused:true});
tl.from('#architecture',{opacity:0,duration:1.8,ease:'sine.out'},.2);
tl.set('.finished',{opacity:0},0);
tl.from('#spark',{opacity:0,scale:.3,transformOrigin:'center',duration:1,ease:'power2.out'},.3);
const points=[[170,660],[300,625],[410,700],[660,665],[815,615],[950,700],[1160,650],[1320,635],[1450,680]];
points.slice(1).forEach(([x,y],i)=>tl.to('#spark',{attr:{transform:`translate(${x} ${y})`},duration:1.6,ease:'sine.inOut'},.8+i*1.6));
['living','bedroom','work'].forEach((room,i)=>{
const at=2+i*4.8;
tl.to('#finish-'+room,{opacity:1,duration:2.2,ease:'sine.inOut'},at);
tl.to('#sketch-'+room,{opacity:0,duration:1.6,ease:'power1.out'},at);
});
tl.to('#spark',{opacity:0,duration:1,ease:'sine.in'},14);
tl.to('.finished',{opacity:0,duration:2,ease:'sine.inOut'},17);
tl.to('.sketch',{opacity:.45,duration:2,ease:'sine.inOut'},17);
tl.to('#architecture',{opacity:0,duration:1,ease:'sine.inOut'},19);
window.__timelines['roomcove-spark-rooms-v1']=tl;'''

html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>RoomCove — A spark of possibility</title><style>{css}</style></head>
<body><div id="background" data-composition-id="roomcove-spark-rooms-v1" data-start="0" data-duration="20" data-width="1600" data-height="900" data-track-index="0" data-layout-ignore>{svg}</div>
<script src="gsap.min.js"></script><script>{js}</script></body></html>'''
(ROOT/'index.html').write_text(html,encoding='utf-8')
poster=svg.replace('<g id="spark"','<g opacity="0" id="spark"')
import re
poster=re.sub(r'<g class="sketch"', '<g style="display:none" class="sketch"', poster)
(ROOT/'poster.svg').write_text(poster,encoding='utf-8')
manifest={'concept':'A spark of possibility','duration_seconds':20,'size':[1600,900],'audio':False,'artwork':'Original procedural SVG; no generated or stock media','palette_source':'DESIGN.md','beats':{'living':2,'bedroom':6.8,'work':11.6,'return':17},'outputs':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in [ROOT/'index.html',ROOT/'poster.svg']}}
(ROOT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print('Built index.html, poster.svg, manifest.json')
