import asyncio,subprocess,sys
from playwright.async_api import async_playwright
SOLVE='''async ([n,sub])=>{if(SUB!=sub)useSubject(sub);const R=window.__st||(window.__st=window.setTimeout);window.setTimeout=(f,m,...a)=>R(f,(m||0)/25,...a);say=async(i,o)=>{hush();return true};
const l=LEVELS[n-1];const sleep=ms=>new Promise(r=>R(r,ms));S.name=n==2?'':'Asha';S.nomic=1;const kinds=new Set();play(l);const t0=performance.now();const ev=(el,t,x,y)=>el.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,bubbles:true}));const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};
while(performance.now()-t0<50000){await sleep(25);const s=[...document.querySelectorAll('.play-s')].pop();if(!s)return'left';if(s.querySelector('.win'))return 'ok '+Math.round(performance.now()-t0)+'ms stars '+G.stars[n]+' '+[...kinds].join(',');
const st=s.querySelector('.st0');const K=[...st.classList].find(c=>c.startsWith('k-'));K&&kinds.add(K.slice(2));st.querySelectorAll('.nav:not(.l)').forEach(b=>b.click());
const nf=st.querySelector('.nameq');if(nf){nf.querySelector('input').value='Asha';nf.requestSubmit()}
const sv=st.querySelector('svg.tr');if(sv&&sv.onpointerdown){const m=sv.getScreenCTM();for(const p of [...sv.querySelectorAll('path[fill=none]')]){if(!sv.onpointerdown)break;const N=p.getTotalLength();let f=1;for(let k=0;k<=N;k+=4){const q=new DOMPoint(p.getPointAtLength(k).x,p.getPointAtLength(k).y).matrixTransform(m);ev(sv,f?'pointerdown':'pointermove',q.x,q.y);f=0}ev(sv,'pointerup',0,0)}}
const cv=st.querySelector('canvas');if(cv&&cv.onpointerdown){const r=cv.getBoundingClientRect();let f=1;for(let y=8;y<r.height;y+=r.height/22)for(let x=0;x<r.width;x+=14){ev(cv,f?'pointerdown':'pointermove',r.left+x,r.top+y);f=0;if(!cv.onpointermove)break}ev(cv,'pointerup',0,0)}
const D1=(e,z)=>{const [a,b]=mid(e),[c,d]=mid(z);ev(e,'pointerdown',a,b);ev(e,'pointermove',(a+c)/2,(b+d)/2);ev(e,'pointermove',c,d);ev(e,'pointerup',c,d)};
const chips=[...st.querySelectorAll('.chip:not(.gone)')];if(chips.length)for(const e of chips)for(const z of st.querySelectorAll('.home:not(.full)')){if(e.dataset.done)break;D1(e,z);await sleep(20)}
const tr=[...st.querySelectorAll('.tray .tile')];if(tr.length){const z=st.querySelector('.bd.now');if(z)for(const e of tr)if(e.isConnected&&z.classList.contains('now'))D1(e,z)}

{const q=(x)=>[...st.querySelectorAll(x)];q('.meet~.nav,.wpc:not(.seen)').forEach(b=>b.click());const p=q('.wpc.seen');if(p.length&&!q('.wpc:not(.seen)').length)p.at(-1).click();const rl=st.querySelector('.rl .next');rl&&rl.click();
const l0=l.steps.find(z=>z.k==K&&K.slice(2));q('.bank .tile:not(.seen)').forEach(b=>b.click());
if(st.querySelector('.mk')){const Z=q('.slot2'),i=Z.findIndex(z=>z.classList.contains('now'));if(i>=0){const lab=q('.pgd i').findIndex(e=>e.classList.contains('on'));const step=l.steps.filter(z=>z.k=='make').find(z=>z.rounds[lab]&&z.rounds[lab].s.length==Z.length&&Z.every((e,k)=>!e.textContent||e.textContent==z.rounds[lab].s[k])&&q('.mkt .tile').some(t=>t.textContent==z.rounds[lab].s[i]));const t=step&&q('.mkt .tile:not(.gone)').find(t=>t.textContent==step.rounds[lab].s[i]);if(t)window.__dragn=(window.__dragn||0)+1,(window.__dragn%2?D1(t,Z[i]):t.dispatchEvent(new Event('pick')))}}
q('[data-w]:not([data-ok])').forEach(b=>b.click());if(st.querySelector('.ord'))for(const b of q('.ordc:not(.ok)'))b.click();
const own=q('.wp.n6 .wpc');if(own.length&&!q('.wp.n6 .seen').length)own[0].click()}
st.querySelectorAll('.spotb').forEach(z=>{const [x,y]=mid(z);z.parentNode.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y,bubbles:true}))});
st.querySelectorAll('.dot:not(.hit),.potc:not(.done),.ch:not(.yes),.hand,.gr .tile:not(.ok),.ct .tile').forEach(b=>b.click());const z=st.querySelector('.nmz .tile');z&&z.onclick&&z.click()}
const s=[...document.querySelectorAll('.play-s')].pop();return 'STUCK '+s.querySelector('.st0').innerHTML.slice(0,400)}'''
PORT=str(8127+(len(sys.argv)>3 and sys.argv[3]=='kn'))
async def main():
    srv=subprocess.Popen(['python3','-m','http.server',PORT,'-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    SUB=sys.argv[3] if len(sys.argv)>3 else 'en'
    W,H=map(int,(sys.argv[1] if len(sys.argv)>1 else '1366x768').split('x')); L=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 and sys.argv[2]!='all' else range(1,(86 if SUB=='kn' else 57))
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium'); pg=await b.new_page(viewport=dict(width=W,height=H)); errs=[]
        pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' and '404' not in m.text else 0); pg.on('pageerror',lambda e:errs.append('PE '+str(e)[:300])); pg.on('response',lambda r:errs.append(f'{r.status} '+r.url[-40:]) if r.status>=400 and '/a/' not in r.url else 0)
        await pg.goto('http://localhost:'+PORT+'/',wait_until='domcontentloaded'); await pg.wait_for_selector('.portal')
        for n in L: print(n,await pg.evaluate(SOLVE,[n,SUB]),flush=True)
        print('errors',set(errs)); await b.close()
    srv.kill()
asyncio.run(main())
