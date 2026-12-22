import asyncio,subprocess,sys
from playwright.async_api import async_playwright
SOLVE='''async n=>{const R=window.__st||(window.__st=window.setTimeout);window.setTimeout=(f,m,...a)=>R(f,(m||0)/25,...a);say=async(i,o)=>{hush();return true};
const l=LEVELS[n-1];const sleep=ms=>new Promise(r=>R(r,ms));S.name=n==2?'':'Asha';S.nomic=1;const kinds=new Set();play(l);const t0=performance.now();const ev=(el,t,x,y)=>el.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,bubbles:true}));const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
while(performance.now()-t0<50000){await sleep(25);const s=[...document.querySelectorAll('.play-s')].pop();if(!s)return'left';if(s.querySelector('.win'))return 'ok '+Math.round(performance.now()-t0)+'ms stars '+S.stars[n]+' '+[...kinds].join(',');
const st=s.querySelector('.st0');const K=[...st.classList].find(c=>c.startsWith('k-'));K&&kinds.add(K.slice(2));st.querySelectorAll('.nav:not(.l)').forEach(b=>b.click());
const nf=st.querySelector('.nameq');if(nf){nf.querySelector('input').value='Asha';nf.requestSubmit()}
const sv=st.querySelector('svg.tr');if(sv&&sv.onpointerdown){const m=sv.getScreenCTM();for(const p of [...sv.querySelectorAll('path[fill=none]')]){if(!sv.onpointerdown)break;const N=p.getTotalLength();let f=1;for(let k=0;k<=N;k+=4){const q=new DOMPoint(p.getPointAtLength(k).x,p.getPointAtLength(k).y).matrixTransform(m);ev(sv,f?'pointerdown':'pointermove',q.x,q.y);f=0}ev(sv,'pointerup',0,0)}}
const cv=st.querySelector('canvas');if(cv&&cv.onpointerdown){const r=cv.getBoundingClientRect();let f=1;for(let y=8;y<r.height;y+=r.height/22)for(let x=0;x<r.width;x+=14){ev(cv,f?'pointerdown':'pointermove',r.left+x,r.top+y);f=0;if(!cv.onpointermove)break}ev(cv,'pointerup',0,0)}
const D1=(e,z)=>{const [a,b]=mid(e),[c,d]=mid(z);ev(e,'pointerdown',a,b);ev(e,'pointermove',(a+c)/2,(b+d)/2);ev(e,'pointermove',c,d);ev(e,'pointerup',c,d)};
const chips=[...st.querySelectorAll('.chip:not(.gone)')];if(chips.length)for(const e of chips)for(const z of st.querySelectorAll('.home:not(.full)')){if(e.dataset.done)break;D1(e,z);await sleep(20)}
const tr=[...st.querySelectorAll('.tray .tile')];if(tr.length){const z=st.querySelector('.bd.now');if(z)for(const e of tr)if(e.isConnected&&z.classList.contains('now'))D1(e,z)}
st.querySelectorAll('.spotb').forEach(z=>{const [x,y]=mid(z);z.parentNode.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y,bubbles:true}))});
st.querySelectorAll('.dot:not(.hit),.ch:not(.yes),.hand,.gr .tile:not(.ok),.ct .tile').forEach(b=>b.click());const z=st.querySelector('.nmz .tile');z&&z.onclick&&z.click()}
const s=[...document.querySelectorAll('.play-s')].pop();return 'STUCK '+s.querySelector('.st0').innerHTML.slice(0,400)}'''
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8127','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '1366x768').split('x')); L=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else range(1,57)
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium'); pg=await b.new_page(viewport=dict(width=W,height=H)); errs=[]
        pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' and '404' not in m.text else 0); pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:300])); pg.on('response',lambda r:errs.append(f'{r.status} '+r.url[-40:]) if r.status>=400 and '/a/' not in r.url else 0)
        await pg.goto('http://localhost:8127/',wait_until='domcontentloaded'); await pg.wait_for_selector('.node')
        for n in L: print(n,await pg.evaluate(SOLVE,n),flush=True)
        print('errors',set(errs)); await b.close()
    srv.kill()
asyncio.run(main())
