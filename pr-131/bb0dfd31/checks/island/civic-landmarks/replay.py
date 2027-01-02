"""Build a network-free street atlas from the frames in a completed chain walk."""
import argparse
import base64
import json
from pathlib import Path
from receipt import audit, read

NAMES={'clinic':'醫院','school':'學校','library':'圖書館','air':'機場','port':'港口'}
def collect(root,width,inline):
    run=root/str(width)
    walk=read(run/'walk.json')
    extras=sum(s['tag'].startswith('clinic-') and '-to-' not in s['tag'] for s in walk['motion'])-13
    assert extras in (0,1,2,9,10,11)
    check=audit(run,'chain',width,extras)
    steps={s['tag']:s for s in walk['steps']}
    legs=[]
    for leg in walk['motion']:
        tag=leg['tag']
        path=read(run/tag/'path.json')
        origin,_,destination=tag.partition('-to-')
        if destination:
            label=NAMES[origin]+' → '+NAMES[destination]
            site=destination
        else:
            site,n=tag.split('-')
            label=NAMES[site]+' '+n+'　'+steps[tag]['step']
        shots=[]
        for i,r in enumerate(path['samples'],1):
            if 'photo' not in r:
                continue
            filename=str(r['photo'])+'.jpg'
            file=run/tag/filename
            if inline:
                image='data:image/jpeg;base64,'+base64.b64encode(file.read_bytes()).decode()
            else:
                image=f'final/chain/{width}/{tag}/{filename}'
            shots.append([i,*(round(r[k],5) for k in ('x','z','y','yaw','pitch','light')),image])
        assert len(shots)==leg['images']>0
        legs.append(dict(label=label,key=tag,region=site,shots=shots,count=leg['frames'],
                         step=round(leg['gap'],4),turn=round(leg['spin'],4)))
    assert sum(len(l['shots']) for l in legs)==check['canvasSamples']
    return dict(legs=legs,frames=check['frames'],shots=check['canvasSamples'],peak=check['peak'])

def build(root,out,inline=False):
    rows={str(w):collect(root,w,inline) for w in [1280,390,320]}
    assert all([a['key'] for a in run['legs']]==[a['key'] for a in rows['1280']['legs']] for run in rows.values())
    encoded=json.dumps(rows,separators=(',',':'),ensure_ascii=False).replace('<','\\u003c')
    stops=sum('-to-' not in r['key'] for r in rows['1280']['legs'])
    out.write_text(PAGE.replace('___STOPS___',str(stops)).replace('___DATA___',encoded))
    print(out.name,out.stat().st_size,'bytes',sum(v['shots'] for v in rows.values()),'photos')

PAGE="""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>五棟連走 · 沿途畫面</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f1f3eb;color:#122f37;font:16px/1.6 system-ui,"Noto Sans TC",sans-serif}
main{max-width:1180px;margin:auto;padding:22px clamp(12px,3vw,40px) 42px}
h1{font-size:clamp(24px,3vw,39px);line-height:1.3;margin:7px 0}p{margin:8px 0}
.head{font-weight:600;color:#20695d;letter-spacing:.1em}
header{padding-bottom:15px}section{padding:clamp(12px,2vw,22px);border-radius:16px;background:#fff;border:1px solid #d5e1d6;margin-bottom:18px}
nav,.pair,.tools,.bar,.label{display:grid;gap:12px;align-items:center}
nav{grid-template-columns:1fr 3fr}.tools{grid-template-columns:auto 1fr auto}
.pair{margin:18px 0;grid-template-columns:1fr 1fr;gap:22px}
select,button,input{font:inherit;max-width:100%;color:inherit;min-height:44px;min-width:0}
label,.pair>div,figure,select,button{min-width:0}
select{border-radius:8px;border:1px solid #678684;padding:7px;background:white;width:100%;margin-top:4px}
button{border:none;border-radius:8px;padding:8px 15px;cursor:pointer;background:#116357;color:#fff;font-weight:bold}
button:disabled{background:#e4e9e2;color:#546963;cursor:default}
button:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #c45626;outline-offset:2px}
nav label{font-size:.95em;font-weight:650}
figure{margin:0}svg{display:block;width:100%;background:#edf1eb;border-radius:12px;overflow:hidden}
.map{font-size:15px;fill:#1a5654;font-weight:650;paint-order:stroke;stroke:#edf1eb;stroke-width:4}
.screen{background:#18353b;border-radius:12px;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;min-height:214px;padding:12px}
img{display:block;max-width:100%;max-height:390px;object-fit:contain;border-radius:4px}
figcaption,.note,small{color:#455d61;font-size:.91rem;margin-top:6px}
.bar{grid-template-columns:1fr auto;margin:10px 0}.bar div:first-child{font-weight:bold}
output{font-variant-numeric:tabular-nums;display:block;padding:9px 0;overflow-wrap:anywhere}
input[type=range]{width:100%;margin:0;accent-color:#c04b18}
.badges{display:flex;gap:10px;flex-wrap:wrap;padding:6px 0}
.badges span{padding:5px 10px;border-radius:14px;background:#e5f0eb;font-weight:600;font-size:.9rem}
@media(max-width:750px){nav,.pair{grid-template-columns:1fr}.pair{gap:6px}.bar{grid-template-columns:1fr;gap:2px}
.tools{gap:6px}.tools button{padding:5px 10px}main{padding-top:14px}.screen{min-height:150px}.screen img{max-height:min(49svh,376px)}.map{font-size:21px}output{font-size:.9rem}}
</style></head>
<body><main>
<header><div class="head">知識島嶼　第三線 ／ 第六批</div>
<h1>五棟連走 · 沿途畫面</h1>
<p>從醫院出發，沿街到學校、圖書館、機場與港口，再循原路回醫院。每個寬度只選一次地圖。</p>
<div class="badges" id="metrics"></div></header>
<section>
<nav>
<label>畫面寬度<select id="width"><option value="1280">1280 · 鍵鼠</option><option value="390">390 · 觸控模擬</option><option value="320">320 · 觸控模擬</option></select></label>
<label>___STOPS___ 站與 8 段跨區路線<select id="leg"></select></label>
</nav>
<div class="bar"><div id="name"></div><div><button id="previous" type="button">上一段</button> <button id="next" type="button">下一段</button></div></div>
<div class="pair">
<figure><div class="screen"><img id="shot" alt="實走時抽樣的遊戲畫面"></div>
<figcaption id="picture"></figcaption>
<div class="tools">
<button id="prevShot" type="button" aria-label="上一張">−</button>
<input id="slider" type="range" step="1" min="0" aria-label="這一段的抽樣畫面">
<button id="nextShot" type="button" aria-label="下一張">＋</button></div>
<output id="status" aria-live="polite"></output>
</figure>
<div>
<svg viewBox="0 0 500 280" role="img" aria-label="實走軌跡與目前抽樣位置">
 <g id="labels" class="map"></g>
 <path fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="#9bbeb1" stroke-width="6" id="island"/>
 <path fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="#096854" stroke-width="5" id="here"/>
 <g id="pin" stroke="white" stroke-width="2"><circle r="8" fill="#d14b12"/><path d="M0 -20L-6 -10L6 -10Z" fill="#d14b12"/></g>
</svg>
<div class="bar"><small>橘點為所在位置，箭頭為朝向。</small><button id="zoom" aria-pressed="false">放大此段</button></div>
</div>
</div>
<div id="summary" class="note"></div>
</section>
<p class="note">路線圖依相機抽樣位置等比例繪製。向右為 X 增加，向下為 Z 增加。移動超過一定距離或角度才抽取畫布，圖片之間的間隔不同。每一段的最大步距和轉角按該段完整的移動紀錄計算。</p>
<p class="note">本機 Chromium / SwiftShader。390 與 320 為 DPR 2 觸控模擬，未驗手機實機。24 MiB 比對遊戲場景資產與暫存用量。</p>
</main>
<script id="data" type="application/json">___DATA___</script>
<script>
'use strict';
const get=id=>document.getElementById(id), data=JSON.parse(get('data').textContent);
get('data').remove();
const width=get('width'),leg=get('leg'),slide=get('slider'),image=get('shot');
let run,row,xy,close=false;
const words={clinic:'醫院',school:'學校',library:'圖書館',air:'機場',port:'港口'};
function plot(){
 const pts=close?row.shots:run.legs.flatMap(r=>r.shots);
 const bounds=k=>pts.reduce(([lo,hi],p)=>[Math.min(lo,p[k]),Math.max(hi,p[k])],[Infinity,-Infinity]);
 const [l,r]=bounds(1),[n,f]=bounds(2);
 const scale=Math.min(412/Math.max(r-l,1.4),182/Math.max(f-n,1.4));
 xy=p=>[(250+(p[1]-(l+r)*.5)*scale).toFixed(3),(140+(p[2]-(n+f)*.5)*scale).toFixed(3)];
 const line=r=>'M'+r.shots.map(xy).join('L');
 get('island').setAttribute('d',close?'':run.legs.map(line).join(' '));
 get('here').setAttribute('d',line(row));
 const labels=get('labels');labels.replaceChildren();
 if(!close)for(const [key,label] of Object.entries(words)){
   const end=run.legs.filter(r=>r.key.startsWith(key+'-')&&!r.key.includes('-to-')).at(-1);
   let [x,z]=xy(end.shots.at(-1)).map(Number);
   const t=document.createElementNS('http://www.w3.org/2000/svg','text');
   t.setAttribute('x',x);t.setAttribute('y',z+(key==='school'?34:key==='air'||key==='port'?32:-25));
   t.setAttribute('text-anchor','middle');t.textContent=label;labels.appendChild(t);
 }
}
function show(){
 const j=Number(slide.value),p=row.shots[j];
 const [sample,x,z,y,yaw,,light,src]=p;
 image.src=src;image.alt=row.label+'，抽樣 '+(j+1);
 get('picture').textContent='第 '+(j+1)+'／'+row.shots.length+' 張　移動樣點 '+sample+'／'+row.count;
 get('status').textContent='X '+x.toFixed(3)+'　Z '+z.toFixed(3)+'　眼高 Y '+y.toFixed(3)+'　亮度 '+light.toFixed(1)+'／255';
 get('pin').setAttribute('transform','translate('+xy(p).join(' ')+') rotate('+(-yaw*180/Math.PI).toFixed(2)+')');
 get('prevShot').disabled=j===0;get('nextShot').disabled=j===row.shots.length-1;
}
function choose(fraction=0){
 const i=leg.selectedIndex;row=run.legs[i];
 slide.max=row.shots.length-1;slide.value=Math.round(fraction*(row.shots.length-1));
 get('previous').disabled=i===0;get('next').disabled=i===run.legs.length-1;
 get('name').textContent=(i+1)+' ／ '+run.legs.length+'　'+row.label;
 get('summary').textContent='本段最大單幀步距 '+row.step.toFixed(4)+'，最大轉角 '+row.turn.toFixed(4)+' 弧度。';
 plot();show();
}
function init(){
 const i=Math.max(0,leg.selectedIndex);
 const fraction=Number(slide.max)?Number(slide.value)/Number(slide.max):0;
 run=data[width.value];
 leg.replaceChildren(...run.legs.map((a,k)=>new Option((k+1)+' · '+a.label,k)));
 leg.selectedIndex=i;
 get('metrics').replaceChildren(...[run.frames.toLocaleString()+' 個移動樣點',run.shots.toLocaleString()+' 張畫布抽樣','峰值 '+run.peak.toLocaleString()+' B'].map(v=>{
   const a=document.createElement('span');a.textContent=v;return a;
 }));
 choose(fraction);
}
width.onchange=init;leg.onchange=()=>choose();slide.oninput=show;
get('previous').onclick=()=>{leg.selectedIndex--;choose()};
get('next').onclick=()=>{leg.selectedIndex++;choose()};
get('prevShot').onclick=()=>{slide.stepDown();show()};
get('nextShot').onclick=()=>{slide.stepUp();show()};
get('zoom').onclick=()=>{
 close=!close;get('zoom').textContent=close?'看全程':'放大此段';
 get('zoom').setAttribute('aria-pressed',String(close));plot();show();
};
init();
</script></body></html>"""

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('folder',type=Path,help='Raw chain directory')
    ap.add_argument('out',type=Path)
    ap.add_argument('--standalone',action='store_true',help='Embed the JPEG samples')
    args=ap.parse_args()
    build(args.folder,args.out,args.standalone)
