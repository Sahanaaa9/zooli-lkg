'use strict';
/* Every activity is a function (stage, step, ctx) → Promise<number of wrong tries>.
   ctx.ask(ids) speaks an instruction and keeps the speaker button able to repeat it. */
const YES=['yes1','yes2','yes3','yes4'];let yi=0;
/* a right answer: chime, sparkles, Ollie claps and praises, then the next question */
const bravo=async(c,el)=>{sfx.ok();el&&burstAt(el);c.clap();await wait(420);if(c.live())await c.say(YES[yi++%4]);await wait(150)};
/* make an element draggable. o.over(el under the finger) → index or -1; o.drop(index) → true if it belongs there */
function dragging(el,zones,drop){let sx,sy,on=0,at=-1;const hit=(x,y)=>zones().findIndex(z=>{const r=z.getBoundingClientRect(),p=22;return x>r.left-p&&x<r.right+p&&y>r.top-p&&y<r.bottom+p});
  const light=i=>zones().forEach((z,k)=>z.classList.toggle('over',k==i));
  el.onpointerdown=e=>{if(el.dataset.done)return;on=1;sx=e.clientX;sy=e.clientY;try{el.setPointerCapture(e.pointerId)}catch(_){}el.classList.add('held');sfx.tap()};
  el.onpointermove=e=>{if(!on)return;el.style.transform=`translate(${e.clientX-sx}px,${e.clientY-sy}px) scale(1.12) rotate(-3deg)`;const r=el.getBoundingClientRect();at=hit(e.clientX,e.clientY);if(at<0)at=hit(r.left+r.width/2,r.top+r.height/2);light(at)};
  el.onpointerup=el.onpointercancel=e=>{if(!on)return;on=0;light(-1);el.classList.remove('held');const moved=Math.hypot(e.clientX-sx,e.clientY-sy)>9,i=at;at=-1;if(moved&&i>=0&&drop(i))return;el.classList.add('back0');el.style.transform='';setTimeout(()=>el.classList.remove('back0'),300);if(!moved)el.dispatchEvent(new CustomEvent('pick'))}}
const fit=e=>{const f=h('div','fit');f.append(e);return f};
const nav=(ic,l)=>{const b=h('button','btn go nav'+(l?' l':''),IC[ic]);b.setAttribute('aria-label',{next:'Next',back:'Back',tick:'Done'}[ic]);return b};
const MIC='<svg viewBox="0 0 24 24" class="mi"><path d="M12 2a3.500 3.500 0 0 0-3.500 3.500v6a3.500 3.500 0 0 0 7 0v-6A3.500 3.500 0 0 0 12 2zM5 11h2.300a4.700 4.700 0 0 0 9.400 0H19a7 7 0 0 1-5.800 6.900V22h-2.400v-4.100A7 7 0 0 1 5 11z"/></svg>';
const ACT={
watch(st,s,c){return new Promise(async done=>{
  let i=0,run=0,intro=1;
  const show=async()=>{const my=++run,p=s.pages[i];st.innerHTML='';const b=h('div','story');
    if(p.im){const u=`st/${p.im}.webp`;b.append(h('i','blur'),h('div','pagep',`<img src="${u}" alt="" class="kb k${i%3}">`));b.firstChild.style.backgroundImage=`url(${u})`;if(p.v){const v=h('video','clip');v.src=`v/${p.v}.mp4`;v.muted=v.playsInline=true;v.poster=u;v.oncanplay=()=>v.classList.add('on');v.play().catch(()=>v.remove());b.classList.add('wide');b.children[1].append(v)}}
    else b.append(h('div','bigword',`${pic(p.sp)}<b></b>`)),$('b',b).textContent=p.t.replace('.','');
    st.append(b);b.addEventListener('pointerdown',e=>{sfx.pop();burst(e.clientX,e.clientY,9,.6)});
    if(i){const k=nav('back',1);k.onclick=()=>{i--;show()};st.append(k)}
    const n=nav('next');n.onclick=()=>{sfx.tap();step()};st.append(n,h('div','pgd',s.pages.map((_,k)=>`<i class="${k==i?'on':''}"></i>`).join('')));
    await wait(350);if(my!=run||!c.live())return;if(intro){intro=0;await c.ask(s.a,s.t);await wait(250);if(my!=run||!c.live())return}await c.ask(p.a,p.t);if(my!=run||!c.live())return;await wait(p.v?2600:1500);if(my==run&&c.live())step()};
  const step=()=>{run++;if(++i<s.pages.length)show();else{hush();done(0)}};show()})},
async pick(st,s,c){let bad=0;for(const r of s.rounds){await new Promise(async ok=>{
  st.innerHTML='';const w=h('div','choices n'+(r.o.length+1));let miss=0,busy=false;
  shuf([r.a_,...r.o]).forEach(o=>{const b=h('button','tile ch',pic(o));b.setAttribute('aria-label',o);b.onclick=async()=>{if(busy)return;
    if(o==r.a_){busy=true;hush();b.classList.add('yes');[...w.children].forEach(x=>x!=b&&x.classList.add('dim'));await bravo(c,b);ok()}
    else{miss++;bad++;sfx.no();b.classList.add('no');if(miss>1)[...w.children].find(x=>x.getAttribute('aria-label')==r.a_).classList.add('glow');await say('try');c.live()&&!busy&&c.ask(r.a,r.t)}};w.append(b)});
  st.append(w);c.ask(r.a,r.t)})}return bad},
async scene(st,s,c){let bad=0;st.innerHTML='';const b=h('div','box pic',`<img src="sc/${s.img}.webp" alt="">`);st.append(fit(b));
  for(const q of s.asks)await new Promise(ok=>{let miss=0,busy=0;const [l,t,r,d]=q.box,z=h('button','spotb');z.style.cssText=`left:${l}%;top:${t}%;width:${r-l}%;height:${d-t}%`;z.setAttribute('aria-label',q.t);b.append(z);c.ask(q.a,q.t);
    b.onclick=async e=>{if(busy)return;const R=b.getBoundingClientRect(),x=(e.clientX-R.left)/R.width*100,y=(e.clientY-R.top)/R.height*100;
      if(e.target==z||(x>l&&x<r&&y>t&&y<d)){busy=1;hush();z.className='spotb hit';b.classList.add('lit');await bravo(c,z);b.classList.remove('lit');z.remove();ok()}
      else{bad++;sfx.no();burst(e.clientX,e.clientY,4,.3);if(++miss>1)z.classList.add('hint');else c.say('try').then(d=>d&&c.live()&&!busy&&c.ask(q.a,q.t))}}});return bad},
/* ── tracing ── */
async trace(st,s,c){let bad=0;
  if(s.seq){let i=S.seq[c.key]||0;if(i>=s.seq.length)i=0;await c.ask(s.a,s.t);
    for(;i<s.seq.length;i++){const L=s.seq[i];await ACT._tr(st,{d:LT[L],four:1,f:s.f,seq:s.seq,at:i},c);if(!c.live())return 0;S.seq[c.key]=i+1;save();c.say(D.letters[L].a);await wait(700)}S.seq[c.key]=0;save();return 0}
  if(s.L){await ACT._tr(st,{d:LT[s.L],four:1,demo:1,L:s.L},c,s);for(const f of [0,1]){await ACT._tr(st,{d:LT[s.L],four:1,f,L:s.L},c);if(!c.live())return 0;c.say(D.letters[s.L].a);await wait(1000)}return 0}
  c.ask(s.a,s.t);for(const g of s.g){await ACT._tr(st,g,c);if(!c.live())return 0;await wait(650)}return bad},
_tr(st,g,c,ask){return new Promise(async done=>{
  st.innerHTML='';const four=g.four,flat=!four&&g.d.length==1&&/^M\S+ 50 ?L\S+ 50$/.test(g.d[0]),vb=four?'-46 -16 192 180':flat?'-14 20 128 60':'-14 -12 128 124',NS='http://www.w3.org/2000/svg';
  const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',vb);svg.setAttribute('class','tr');
  const mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);svg.append(e);return e};
  if(four)[[0,'#e0556a'],[50,'#5b9bd8'],[100,'#5b9bd8'],[150,'#e0556a']].forEach(([y,k])=>mk('path',{d:`M-300 ${y}H400`,stroke:k,'stroke-width':1.6}));
  const w=four?11:9,line={fill:'none','stroke-linecap':'round','stroke-linejoin':'round'};
  st.append(svg);
  if(g.L){const p=h('div','strip');p.innerHTML=g.d.map((_,i)=>`<svg viewBox="-12 -12 124 128"><path d="${g.d[i]}" fill="none" stroke="#f4633f" stroke-width="13" stroke-linecap="round"/></svg>`).join('')+`<svg viewBox="-12 -12 124 128"><path d="${g.d.join('')}" fill="none" stroke="#1d4a3a" stroke-width="13" stroke-linecap="round"/></svg>`;st.append(p);g.strip=p}
  if(g.seq){const p=h('div','seqb',[...g.seq].map((l,i)=>`<span class="${i<g.at?'on':i==g.at?'now':''}">${l}</span>`).join(''));st.append(p)}
  const guides=g.d.map(d=>mk('path',{d,...line,stroke:g.f==2?'#dccba0':'#cbb98c','stroke-width':g.f==2?w+3:4.2,'stroke-dasharray':g.f==2?'none':'1 9',opacity:g.f==1||g.demo?0:1}));
  const lit=i=>g.strip&&[...g.strip.children].forEach((e,k)=>e.classList.toggle('on',k==i));
  const ink=['#f4633f','#2f8fe0','#57a838','#a45bd0'];
  const draw=(d,i)=>{const p=mk('path',{d,...line,stroke:g.c||ink[i%4],'stroke-width':w}),n=p.getTotalLength();p.setAttribute('stroke-dasharray',n+' '+(n+60));p.setAttribute('stroke-dashoffset',n);return{p,n,set:x=>p.setAttribute('stroke-dashoffset',n-x)}};
  const place=(el,pt,big)=>{el.setAttribute('x',pt.x-big/2);el.setAttribute('y',pt.y-big/2)};
  if(g.demo){const talk=c.ask(ask.a,ask.t);await wait(1000);for(let i=0;i<g.d.length;i++){lit(i);const s=draw(g.d[i],i),dot=mk('circle',{r:6.500,fill:'#2b9c5a'});await new Promise(r=>{const t0=performance.now(),T=Math.max(700,s.n*13);const f=t=>{if(!c.live())return;const k=Math.min(1,(t-t0)/T);s.set(s.n*k);const q=s.p.getPointAtLength(s.n*k);dot.setAttribute('cx',q.x);dot.setAttribute('cy',q.y);k<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)});dot.remove();await wait(200)}lit(g.d.length);await talk;await wait(500);return done()}
  let i=0,mover,goal,idle;
  const image=(html,pt,sz)=>{const f=mk('foreignObject',{width:sz,height:sz});f.innerHTML=`<div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:grid;place-items:center">${html}</div>`;f.style.overflow='visible';f.firstChild.firstElementChild.style.cssText='width:100%;height:100%';place(f,pt,sz);return f};
  const start=()=>{lit(i);const s=draw(g.d[i],i),N=Math.max(12,Math.round(s.n/2.500)),pts=[...Array(N+1)].map((_,k)=>s.p.getPointAtLength(s.n*k/N));let at=0,on=false;
    const a=pts[0],z=pts[N];
    const zd=g.d[i].length&&(!four||g.L||g.seq||true)?mk('circle',{cx:z.x,cy:z.y,r:four?4.500:6.500,fill:'#e2372f'}):0,ad=mk('circle',{cx:a.x,cy:a.y,r:four?6:7.500,fill:'#1f9254',stroke:'#fff','stroke-width':1.6});
    if(g.s||g.e){const k=CUP[g.c],S1=g.s=='pencil'?pic('pencil_'+k):g.s&&pic(g.s),E1=g.e=='bucket'?pic('cup_'+k):g.e&&pic(g.e);if(E1){goal=image(E1,z,22);zd&&(zd.style.display='none');if(g.e=='light bulb')goal.style.filter='grayscale(1) opacity(.45)'}if(S1)ad.style.display='none',mover=image(S1,a,20)}
    const hint=mk('circle',{r:5,fill:'#ffc12e',stroke:'#fff','stroke-width':1.4,opacity:0});let hk=0;
    clearInterval(idle);let last=performance.now();idle=setInterval(()=>{if(!c.live())return clearInterval(idle);if(on||performance.now()-last<(g.f==1?4200:2600)){hint.setAttribute('opacity',0);hk=at;return}hk=hk>=N||hk<at?at:hk+1;hint.setAttribute('opacity',.95);hint.setAttribute('cx',pts[hk].x);hint.setAttribute('cy',pts[hk].y);if(g.f==1)guides[i].setAttribute('opacity',.55)},26);
    const P=e=>{const m=svg.getScreenCTM().inverse();return new DOMPoint(e.clientX,e.clientY).matrixTransform(m)},tol=four?17:15;
    const go=e=>{const q=P(e);last=performance.now();let hit=-1;for(let k=at;k<=Math.min(N,at+7);k++)if(Math.hypot(pts[k].x-q.x,pts[k].y-q.y)<tol)hit=k;if(hit>at||(hit==at&&at==0)){at=Math.max(at,hit);on=true;s.set(s.n*at/N);if(at%4==0)sfx.step();if(mover)place(mover,pts[at],20)}
      if(at>=N-1){s.set(s.n);svg.onpointerdown=svg.onpointermove=svg.onpointerup=null;clearInterval(idle);hint.remove();ad.remove();zd&&zd.remove();guides[i].setAttribute('opacity',0);sfx.ok();const m=svg.getScreenCTM(),o=new DOMPoint(z.x,z.y).matrixTransform(m);burst(o.x,o.y,14,.7);if(goal)goal.style.filter=g.e=='light bulb'?'drop-shadow(0 0 8px #ffc12e)':'';i++;i<g.d.length?start():setTimeout(()=>{lit(g.d.length);done()},450)}};
    let down=false;svg.onpointerdown=e=>{down=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}go(e)};svg.onpointermove=e=>{if(down)go(e)};svg.onpointerup=svg.onpointercancel=()=>{down=on=false}};
  start()})},
/* ── colouring, pasting, scribbling, stripes ── */
cover(st,s,c){return new Promise(async done=>{
  st.innerHTML='';c.ask(s.a,s.t);const shape=s.shape=='@fav'?(S.fav||'open book'):s.shape,R=st.getBoundingClientRect(),Q=Math.floor(Math.min(R.width-28,R.height-20)),page=shape=='page',W=page?Math.floor(Math.min(R.width-150,Q*1.6)):Q,H=Q,k=Math.min(devicePixelRatio||1,2);
  const mk=()=>{const x=h('canvas');x.width=W*k;x.height=H*k;return x},cv=mk(),pt=mk(),ms=mk(),x=cv.getContext('2d'),p=pt.getContext('2d'),m=ms.getContext('2d',{willReadFrequently:true});cv.className='cv';cv.style.cssText=`width:${W}px;height:${H}px`;[p,m].forEach(z=>z.scale(k,k));st.append(cv);
  let img=null;if(shape[0]=='#'){m.font=`800 ${H*1.02}px "Baloo 2",sans-serif`;m.textAlign='center';m.textBaseline='alphabetic';m.fillText(shape[1],W/2,H*.84)}else if(page)m.fillRect(0,0,W,H);
  else{img=new Image();img.src=shape=='window'?'e/window.svg':src(shape=='pencil'?'pencil_body':shape);await img.decode().catch(()=>{});const z0=Math.min(W*.92/img.width,H*.92/img.height);var ix=(W-img.width*z0)/2,iy=(H-img.height*z0)/2,iw=img.width*z0,ih=img.height*z0;m.drawImage(img,ix,iy,iw,ih)}
  let tip=null;if(shape=='pencil'){tip=new Image();tip.src=src('pencil_tip');await tip.decode().catch(()=>{tip=null})}
  const px=m.getImageData(0,0,W*k,H*k).data,dots=[];const g=W/26;for(let a=g/2;a<W;a+=g)for(let b=g/2;b<H;b+=g)if(px[(Math.floor(b*k)*W*k+Math.floor(a*k))*4+3]>120)dots.push([a,b,0]);
  m.globalCompositeOperation='source-in';m.fillStyle='#fff';m.fillRect(0,0,W,H);
  const out=mk(),o=out.getContext('2d');for(let i=0;i<20;i++)o.drawImage(ms,Math.cos(i*.314)*3.500*k,Math.sin(i*.314)*3.500*k);o.globalCompositeOperation='source-in';o.fillStyle='#4a3a28';o.fillRect(0,0,W*k,H*k);
  const paint=()=>{x.clearRect(0,0,W*k,H*k);if(!page)x.drawImage(out,0,0);x.drawImage(ms,0,0);const t=paint.t=paint.t||mk(),tx=t.getContext('2d');tx.globalCompositeOperation='copy';tx.drawImage(pt,0,0);tx.globalCompositeOperation='destination-in';tx.drawImage(ms,0,0);x.drawImage(t,0,0);if(img&&(s.brush=='crayon'||shape=='elephant')){x.globalAlpha=.3;x.globalCompositeOperation='luminosity';x.drawImage(img,ix*k,iy*k,iw*k,ih*k);x.globalAlpha=1;x.globalCompositeOperation='source-over'}if(tip)x.drawImage(tip,ix*k,iy*k,iw*k,ih*k)};paint();
  const C=['#e23b3b','#f58a1f','#f5c91f','#57a838','#2f8fe0','#a45bd0','#e6528f'];let col=s.shape=='pencil'?C[4]:C[0];
  if(s.brush=='crayon'){const l=h('div','pal');C.forEach(z=>{const b=h('button',z==col?'on':'');b.style.background=z;b.setAttribute('aria-label','colour');b.onclick=()=>{col=z;sfx.tap();[...l.children].forEach(q=>q.classList.toggle('on',q==b));if(s.shape=='pencil'){S.colour=z;save()}};l.append(b)});st.append(l)}
  const rad=s.brush=='stripe'?H*.034:H*(s.brush=='crayon'?.062:.055);let lp=null,done1=false;/* enough is enough: no hunting for the last white spot. A tick appears early, and a pause also finishes the picture. */
  const need=page?.3:s.brush=='stripe'?.55:.68,some=page?.1:.3,got=()=>dots.filter(t=>t[2]).length/dots.length;let rest=0;const tk=nav('tick');tk.onclick=()=>{if(!done1)end()};
  const pause=()=>{clearTimeout(rest);if(!done1&&got()>=some){if(!tk.isConnected)st.append(tk);rest=setTimeout(()=>{if(!done1&&c.live()&&got()>=some)end()},page?6000:4500)}};
  const dab=(a,b)=>{const d=lp?Math.hypot(a-lp[0],b-lp[1]):99;if((s.brush=='bits'||s.brush=='balls')&&d<rad*.8)return;
    if(s.brush=='bits'){for(let i=0;i<3;i++){p.save();p.translate(a+(Math.random()-.5)*rad*1.5,b+(Math.random()-.5)*rad*1.500);p.rotate(Math.random()*6);p.fillStyle=C[Math.random()*7|0];p.shadowColor='#0004';p.shadowBlur=3*k;const q=rad*(.7+Math.random()*.5);p.beginPath();p.moveTo(-q,-q*.7);p.lineTo(q*.8,-q);p.lineTo(q,q*.7);p.lineTo(-q*.6,q);p.fill();p.restore()}}
    else if(s.brush=='balls'){const q=rad*.95,G=p.createRadialGradient(a-q*.3,b-q*.4,1,a,b,q),z=C[Math.random()*7|0];G.addColorStop(0,'#fff');G.addColorStop(.35,z);G.addColorStop(1,z);p.fillStyle=G;p.shadowColor='#0005';p.shadowBlur=4*k;p.beginPath();p.arc(a,b,q,0,7);p.fill();p.shadowBlur=0}
    else{p.strokeStyle=col;p.lineWidth=rad*(s.brush=='stripe'?1:2);p.lineCap=p.lineJoin='round';p.beginPath();p.moveTo(...(lp||[a,b-.1]));p.lineTo(a,b);p.stroke()}
    const f=lp||[a,b],n=Math.max(1,Math.ceil(d/6)|0),rr=rad*(s.brush=='stripe'?1.700:1.450);for(const t of dots)if(!t[2])for(let i=1;i<=Math.min(n,40);i++)if(Math.hypot(t[0]-f[0]-(a-f[0])*i/n,t[1]-f[1]-(b-f[1])*i/n)<rr){t[2]=1;break}
    lp=[a,b];paint();sfx.step();clearTimeout(rest);if(!done1&&got()>=need)end()};
  const end=async()=>{done1=true;clearTimeout(rest);tk.remove();cv.onpointermove=cv.onpointerdown=null;st.querySelector('.pal')?.remove();sfx.magic();burstAt(cv,34);
    /* the crayon fills any gaps that are left, so the finished picture is whole */
    if(s.brush=='crayon'&&!page){p.save();p.globalCompositeOperation='destination-over';p.fillStyle=col;p.fillRect(0,0,W,H);p.restore();paint();cv.classList.add('done')}else if(img){const i=h('img');i.src=img.src;i.style.cssText=`position:absolute;width:${iw}px;height:${ih}px;filter:drop-shadow(0 6px 6px #0003)`;const z=h('div','m-hop');z.style.cssText='position:absolute;display:grid;place-items:center';z.append(i);st.append(z);setTimeout(()=>cv.style.opacity=0,300)}await wait(700);if(!c.live())return;await bravo(c,cv);await wait(400);done(0)};
  const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  cv.onpointerdown=e=>{lp=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}dab(...at(e));cv.onpointermove=q=>dab(...at(q))};cv.onpointerup=cv.onpointercancel=()=>{lp=null;if(!done1){cv.onpointermove=null;pause()}}})},
async palm(st,s,c){let bad=0;st.innerHTML='';const w=h('div','pals'),L=h('button','hand L','<i></i>'),R=h('button','hand R','<i></i>');L.style.setProperty('--c','#2f8fe0');R.style.setProperty('--c','#e23b3b');L.setAttribute('aria-label','Left hand');R.setAttribute('aria-label','Right hand');w.append(L,R);st.append(w);await c.ask(s.a,s.t);
  for(const [b,o,q] of [[L,R,s.l],[R,L,s.r]])await new Promise(ok=>{c.ask(q.a,q.t);b.onclick=()=>{b.onclick=o.onclick=null;b.classList.remove('glow');b.classList.add('p');sfx.ok();burstAt(b);setTimeout(ok,1300)};o.onclick=()=>{bad++;sfx.no();b.classList.add('glow')}});return bad},
/* ── drag and drop ── */
drag(st,s,c){return new Promise(done=>{let bad=0,sel=null,left=s.items.length;st.innerHTML='';c.ask(s.a,s.t);const L=s.items[0].p[0]=='#',box=h('div','dd'+(L?' let':'')+(s.ghost?' train':'')+(s.items.length>4?' many':s.items.length==3?' n3':'')),A=h('div','homes'),B=h('div','bag');
  const T=s.targets.map((t,i)=>{const z=h('button','home'+(L||s.ghost?' ghost':''),pic(t.p)+'<em></em>');z.setAttribute('aria-label','place '+(i+1));z.onclick=()=>{if(sel)put(sel,i)};A.append(z);return z});
  const put=(el,i)=>{const it=s.items[el.dataset.i],z=T[i];if(z.dataset.full||s.targets[i].p!=it.to){bad++;el.classList.remove('sel');sel=null;sfx.no();z.classList.add('shake');setTimeout(()=>z.classList.remove('shake'),420);if(+el.dataset.m>0)T.forEach((q,k)=>q.classList.toggle('glow',!q.dataset.full&&s.targets[k].p==it.to));el.dataset.m=+(el.dataset.m||0)+1;c.say('try');return false}
    el.dataset.done=1;z.dataset.full=1;sel=null;T.forEach(q=>q.classList.remove('glow'));el.classList.add('gone');if(L||s.ghost)z.classList.remove('ghost');else z.lastChild.innerHTML=pic(it.p);z.classList.add('full');sfx.ok();burstAt(z,18);c.clap();if(s.speak)c.say(D.letters[it.p[1]].a);if(!--left)setTimeout(async()=>{if(!c.live())return;if(s.ghost){sfx.magic();A.classList.add('go')}await bravo(c,A);await wait(s.ghost?900:200);done(bad)},s.speak?1100:500);return true};
  let o=s.items.map((_,i)=>i);do o=shuf(o);while(o.length>2&&o.every((x,i)=>x==i));
  o.forEach(i=>{const e=h('button','chip',pic(s.items[i].p));e.dataset.i=i;e.setAttribute('aria-label',s.items[i].p.replace('#',''));dragging(e,()=>T,k=>put(e,k));e.addEventListener('pick',()=>{sel&&sel.classList.remove('sel');sel=e;e.classList.add('sel');if(s.speak)c.say(D.letters[s.items[i].p[1]].a)});B.append(e)});
  box.append(A,B);st.append(box)})},
/* ── speaking practice: hear it, say it, hear yourself. The sound stays in this page's memory and is dropped straight after. ── */
async mic(st,s,c){let strm=null,off=!navigator.mediaDevices||!window.MediaRecorder||S.nomic;const stop=()=>{strm&&strm.getTracks().forEach(t=>t.stop());strm=null};let first=true;
  for(const w of s.words){if(!c.live())break;await new Promise(async ok=>{st.innerHTML='';const b=h('div','speak'),p=h('div','spic',pic(w.p)),t=h('b','sw'),m=h('button','micb',MIC+'<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100"/></svg>'),n=nav(off?'tick':'next');if(w.p[0]!='#')t.textContent=w.t;m.setAttribute('aria-label','Speak');b.append(p,t,m);st.append(b);n.onclick=()=>{sfx.tap();hush();ok()};
    const tickMode=()=>{off=true;m.remove();n.innerHTML=IC.tick;n.classList.add('mid');n.onclick=async()=>{n.onclick=null;await bravo(c,p);ok()};b.append(n)};
    if(off)tickMode();
    if(first){await c.ask(off?'sayit':s.a,off?D.txt.sayit.en:s.t);first=false}else c.words(off?D.txt.sayit.en:s.t);
    await c.say(w.a);if(off)return;m.classList.add('ready');let busy=0;
    m.onclick=async()=>{if(busy)return;busy=1;hush();m.classList.remove('ready');
      try{strm=strm||await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){busy=0;tickMode();c.say('sayit');return}
      if(!c.live())return stop();const R=new MediaRecorder(strm),bits=[];R.ondataavailable=e=>bits.push(e.data);const end=new Promise(r=>R.onstop=r);duck(true);m.classList.add('rec');c.look('listen');R.start();await wait(2600);R.state!='inactive'&&R.stop();await end;m.classList.remove('rec');
      let a=null,pk=0;try{a=await AC.decodeAudioData(await new Blob(bits,{type:R.mimeType}).arrayBuffer());const d=a.getChannelData(0);for(let i=0;i<d.length;i+=7)pk=Math.max(pk,Math.abs(d[i]))}catch(e){}
      if(!c.live())return stop();if(!a||pk<.02){await c.say('nohear');m.classList.add('ready');busy=0;return}
      await c.say('heard');duck(true);const q=AC.createBufferSource(),g=AC.createGain();q.buffer=a;g.gain.value=Math.min(6,.8/pk);q.connect(g).connect(master);q.start();p.classList.add('beat');await wait(a.duration*1000);await c.say(w.a);p.classList.remove('beat');if(!c.live())return stop();sfx.ok();burstAt(p);c.clap();m.classList.add('ready');busy=0;if(!n.isConnected)st.append(n)}
    st.append(n);n.classList.add('soft')});}
  stop();return 0},
grid(st,s,c){return new Promise(done=>{let bad=0;st.innerHTML='';c.ask(s.a,s.t);const n=s.cells.length==15?5:4,g=h('div','gr g'+n),W=s.want;g.style.gridTemplate=`repeat(${s.cells.length/n},minmax(0,1fr))/repeat(${n},minmax(0,1fr))`;let left=s.cells.filter(x=>W[x]).length;
  if(Object.keys(W).length>1)st.append(h('div','cray',Object.keys(W).map(k=>`<i style="background:${W[k]}">${k}</i>`).join('')));
  s.cells.forEach(x=>{const b=h('button','tile',x);b.onclick=()=>{if(b.classList.contains('ok'))return;if(W[x]){b.classList.add('ok');b.style.background=W[x];sfx.ok();burstAt(b,10,.7);c.clap();c.say(D.letters[x].a);if(!--left)setTimeout(async()=>{await bravo(c,g);done(bad)},1100)}else{bad++;sfx.no();b.classList.add('no','ch');setTimeout(()=>b.classList.remove('no','ch'),420)}};g.append(b)});st.append(g)})},
spot(st,s,c){return new Promise(done=>{let left=s.spots.length,bad=0,last=Date.now();const seen=new Set();st.innerHTML='';c.ask(s.a,s.t);const w=h('div','sd'),two=s.imgs.map(u=>h('div','box pic',`<img src="sc/${u}.webp" alt="">`));const cnt=h('div','cnt',s.spots.map(()=>'<i></i>').join(''));
  two.forEach(b=>{s.spots.forEach(([x,y],i)=>{const z=h('button','dot');z.style.cssText=`left:${x}%;top:${y}%`;z.setAttribute('aria-label','spot '+(i+1));z.onclick=async()=>{if(seen.has(i))return;seen.add(i);last=Date.now();two.forEach(q=>q.children[i+1].className='dot hit');sfx.ok();burstAt(z,18);c.clap();cnt.children[seen.size-1].className='on';if(!--left){await bravo(c,cnt);done(bad)}};b.append(z)});
    b.onclick=e=>{if(e.target.closest('.dot'))return;bad++;last=Date.now();sfx.no();burst(e.clientX,e.clientY,3,.3)};w.append(b)});st.append(w,cnt);
  const iv=setInterval(()=>{if(!c.live()||!left)return clearInterval(iv);if(Date.now()-last>10000){const i=s.spots.findIndex((_,k)=>!seen.has(k));two[1].children[i+1].classList.add('hint')}},1000)})},
async fill(st,s,c){let bad=0,off=0;await Promise.race([c.ask(s.a,s.t),wait(2500)]);st.innerHTML='';const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ',w=h('div','beads'),tray=h('div','tray'),cs=['#a45bd0','#2f8fe0','#f4633f','#d98b00','#57a838'],gaps=[];
  s.rows.forEach((r,i)=>{const d=h('div');d.style.setProperty('--bc',cs[i]);[...r].forEach((x,k)=>{const L=A[off+k],b=h('div','bd'+(x=='_'?' gap':''),x=='_'?'':L);d.append(b);if(x=='_')gaps.push([b,L])});off+=r.length;w.append(d)});w.append(tray);st.append(w);
  for(const [b,L] of gaps)await new Promise(ok=>{b.classList.add('now');tray.innerHTML='';const o=shuf([L,...shuf([...A].filter(x=>x!=L)).slice(0,2)]);let miss=0;o.forEach(x=>{const t=h('button','tile',x);const go=()=>{if(x==L){b.textContent=L;b.classList.remove('now','gap');sfx.ok();burstAt(b,12,.7);c.say(D.letters[L].a);ok()}else{bad++;sfx.no();t.classList.add('ch','no');c.say(D.letters[x].a);setTimeout(()=>t.classList.remove('ch','no'),420);if(++miss>1)[...tray.children].find(z=>z.textContent==L).classList.add('glow')}return x==L};t.addEventListener('pick',go);dragging(t,()=>[b],go);tray.append(t)})});
  await wait(700);await bravo(c,w);return bad},
async move(st,s,c){await c.ask(s.a,s.t);for(const m of s.acts)await new Promise(ok=>{st.innerHTML='';const b=h('div','act m-'+m.m,`<span>${pic(m.p)}</span>`);b.append(h('i','shade'));st.append(b);const n=nav('tick');n.onclick=()=>{n.onclick=null;hush();sfx.ok();burstAt(b,24);c.clap();setTimeout(ok,650)};st.append(n);c.ask(m.a,m.t)});return 0},
async chant(st,s,c){let bad=0;st.innerHTML='';const abc=s.free,w=h('div','ct'+(abc?' abc':'')),bs=s.w.map(x=>{const b=h('button','tile',abc?x.t[0]:x.t);w.append(b);return b});st.append(w);await c.ask(s.a,s.t);
  for(let i=0;i<bs.length;i++){if(!c.live())return 0;bs[i].classList.add('lit');bs[i].style.transform='scale(1.12)';await c.say(s.w[i].a);bs[i].style.transform=''}
  if(abc)return new Promise(ok=>{bs.forEach((b,i)=>b.onclick=()=>{sfx.pop();burstAt(b,8,.6);c.say(s.w[i].a)});const n=nav('next');n.onclick=()=>ok(0);st.append(n)});
  await wait(500);bs.forEach(b=>b.classList.remove('lit'));shuf(bs).forEach(b=>w.append(b));
  for(let i=0;i<bs.length;i++)await new Promise(ok=>{c.ask(s.w[i].a,s.w[i].t);let miss=0;bs.forEach((b,k)=>b.onclick=async()=>{if(b.classList.contains('ok'))return;if(k==i){bs.forEach(z=>{z.onclick=null;z.classList.remove('glow')});b.classList.add('ok');sfx.ok();burstAt(b,10,.6);await wait(600);ok()}else{bad++;sfx.no();b.classList.add('ch','no');setTimeout(()=>b.classList.remove('ch','no'),420);if(++miss)bs[i].classList.add('glow')}})});return bad},
async four(st,s,c){st.innerHTML='';const NS='http://www.w3.org/2000/svg',v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','0 0 200 130');v.setAttribute('class','tr');st.append(v);await c.ask(s.a,s.t);
  for(let i=0;i<4;i++){if(!c.live())return 0;const y=50+i*22,p=document.createElementNS(NS,'path');p.setAttribute('d',`M50 ${y}H150`);p.setAttribute('stroke',i%3?'#3f8fd8':'#e0445c');p.setAttribute('stroke-width',4.500);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-dasharray',100);v.append(p);p.animate([{strokeDashoffset:100},{strokeDashoffset:0}],{duration:700});sfx.pop();await c.ask(s.lines[i].a,s.lines[i].t);await wait(250)}
  const r=document.createElementNS(NS,'path');r.setAttribute('d','M42 50L100 10L158 50Z');r.setAttribute('fill','#f4633f');v.prepend(r);sfx.magic();burstAt(v,30);await wait(1500);return 0},
fav(st,s,c){return new Promise(ok=>{st.innerHTML='';c.ask(s.a,s.t);const w=h('div','choices');s.o.forEach(o=>{const b=h('button','tile ch',pic(o));b.setAttribute('aria-label',o);b.onclick=()=>{S.fav=o;save();sfx.ok();b.classList.add('yes');burstAt(b);setTimeout(()=>ok(0),1000)};w.append(b)});st.append(w)})},
me(st,s,c){return new Promise(async ok=>{st.innerHTML='';
  if(s.kind=='name'&&!S.name){await new Promise(go=>{const f=h('form','nameq'),i=h('input');i.maxLength=12;i.autocomplete='off';i.setAttribute('aria-label','Name');i.placeholder='Name';const b=h('button','btn go',IC.tick);b.type='submit';b.setAttribute('aria-label','Done');f.append(i,b);f.onsubmit=async e=>{e.preventDefault();const n=i.value.trim();if(!n){sfx.no();i.focus();return}S.name=n;save();i.blur();b.disabled=true;await bravo(c,f);c.live()&&await c.say('nice');go()};st.append(f);c.ask('name',D.txt.name.en)});if(!c.live())return;st.innerHTML=''}
  const nm=(S.name||'ZOOLI').toUpperCase();
  if(s.kind=='who'){c.ask(s.a,s.t);const w=h('div','choices');[['girl',D.girl],['boy',D.boy]].forEach(([p,v])=>{const b=h('button','tile ch',pic(p));b.setAttribute('aria-label',p);b.onclick=async()=>{b.classList.add('yes');sfx.ok();burstAt(b);await c.ask(v.a,v.t);ok(0)};w.append(b)});st.append(w);return}
  const f=h('div','frame'),m=h('div','med');m.style.backgroundImage=`url(i/b_${S.buddy||'redpanda'}.webp)`;const n=h('div','nmz'),chars=[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(nm)].map(x=>x.segment).filter(x=>x.trim());f.append(m,n);chars.forEach((x,i)=>{const b=h('button','tile');b.textContent=x;n.append(b);if(s.kind=='first')b.onclick=async()=>{if(i==0){sfx.magic();b.classList.add('ch','yes');b.style.width='';burstAt(b,34);D.letters[x]&&await c.say(D.letters[x].a);await wait(900);ok(0)}else{sfx.no();n.children[0].classList.add('glow')}}});st.append(f);
  await c.ask(s.a,s.t);if(s.kind=='name'){for(const [i,x] of chars.entries()){if(!c.live())return;n.children[i].style.background='#ffeeb8';D.letters[x]?await c.say(D.letters[x].a):await wait(250)}const t=nav('next');t.onclick=()=>ok(0);st.append(t)}})},
cert(st,s,c){return new Promise(ok=>{st.innerHTML='';const x=h('div','cert','<p>Zooli LKG English</p><b></b><p>can write every letter from A to Z.</p><div class="fam">'+['o_clap','o_open','o_heart'].map(q=>`<img src="s/${q}.webp" alt="">`).join('')+'</div>');$('b',x).textContent=S.name||'My friend';st.append(x);sfx.win();for(let i=0;i<5;i++)setTimeout(()=>burst(innerWidth*(.15+.17*i),innerHeight*.3,40,1.3),i*350);c.ask(s.a,s.t);const n=nav('tick');n.onclick=()=>ok(0);st.append(n)})}
};
