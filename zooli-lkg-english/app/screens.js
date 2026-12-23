'use strict';
const TX={en:{level:'Level',of:'of',grown:'For grown-ups',hold:'Hold for 2 seconds',unlock:'Open every level (for demos)',music:'Background music',pages:'Show textbook page numbers',lang:'Language',name:"Child's name",buddy:'Friend on the path',reset:'Start over',close:'Close',sure:'Tap again to erase all stars, stickers and coins',mic:'Speaking practice uses the microphone. The recording plays back once and is never saved or sent.'},
kn:{level:'ಹಂತ',of:'/',grown:'ದೊಡ್ಡವರಿಗಾಗಿ',hold:'2 ಸೆಕೆಂಡು ಒತ್ತಿ ಹಿಡಿಯಿರಿ',unlock:'ಎಲ್ಲಾ ಹಂತಗಳನ್ನು ತೆರೆಯಿರಿ (ಡೆಮೊ)',music:'ಹಿನ್ನೆಲೆ ಸಂಗೀತ',pages:'ಪಠ್ಯಪುಸ್ತಕದ ಪುಟ ತೋರಿಸಿ',lang:'ಭಾಷೆ',name:'ಮಗುವಿನ ಹೆಸರು',buddy:'ಹಾದಿಯ ಗೆಳೆಯ',reset:'ಮೊದಲಿನಿಂದ',close:'ಮುಚ್ಚಿ',sure:'ಎಲ್ಲಾ ನಕ್ಷತ್ರ ಅಳಿಸಲು ಮತ್ತೆ ಒತ್ತಿ',mic:'ಮಾತನಾಡುವ ಅಭ್ಯಾಸಕ್ಕೆ ಮೈಕ್ ಬೇಕು. ಧ್ವನಿಯನ್ನು ಒಮ್ಮೆ ಮಾತ್ರ ಕೇಳಿಸಲಾಗುತ್ತದೆ; ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ.'}};
const t=k=>TX[S.lang][k];
const HUES={en:['#4f9d3a','#d4507e','#1689a3','#a9652c','#6d8f2b','#7b62c6','#d8692b'],kn:['#c0392b','#c9581b','#2f7d3b','#2478b5','#5b8f22','#b5602c','#8a4fa8','#17877a','#c2417c','#1a7fa0','#b8327a','#2c5aa8']},HUE=new Proxy([],{get:(_,i)=>HUES[SUB][i]});
let scr=null,onSize=null;
function screen(cls){hush();onSize=null;const o=scr;scr=h('section','screen '+(cls||''));app.append(scr);o?(o.keep||setTimeout(()=>o.remove(),480)):app.querySelector('.wait')?.remove();return scr}
addEventListener('resize',()=>onSize&&onSize());
/* browsers allow sound only after the first touch: that touch also starts Ollie's first hint */
let firstTouch=null;addEventListener('pointerdown',()=>{const f=!AC;wake();if(f&&firstTouch){const g=firstTouch;firstTouch=null;setTimeout(g,350)}},true);
const med=(b,c)=>{const m=h('span','med'+(c?' '+c:''));m.style.backgroundImage=`url(i/b_${b||'redpanda'}.webp)`;return m};
const rnd=(ic,label,fn)=>{const b=h('button','rnd',IC[ic]);b.setAttribute('aria-label',label);b.onclick=fn;return b};

/* ───────── the learning path ───────── */
/* the open lane in each world's painting: [height, left edge, right edge] as fractions of the 1350 × 1800 picture.
   The path, the level buttons and their pictures are laid out inside it, so nothing runs over trees, water or houses. */
const LANE=[
[[0,.22,.46],[.22,.25,.46],[.3,.3,.76],[.4,.2,.72],[.5,.2,.71],[.6,.22,.75],[.7,.31,.71],[.8,.33,.71],[.9,.33,.69],[1,.3,.67]],
[[0,.4,.62],[.2,.36,.62],[.3,.35,.65],[.4,.31,.7],[.5,.31,.69],[.6,.33,.71],[.7,.33,.68],[.8,.31,.7],[.9,.31,.66],[1,.37,.72]],
[[0,.35,.67],[.2,.43,.64],[.3,.37,.76],[.38,.31,.7],[.45,.33,.67],[.5,.37,.69],[.6,.36,.77],[.7,.35,.77],[.8,.35,.73],[.9,.41,.71],[1,.42,.65]],
[[0,.4,.62],[.2,.41,.7],[.3,.42,.67],[.4,.37,.57],[.47,.39,.62],[.55,.36,.66],[.65,.31,.64],[.75,.36,.65],[.85,.4,.65],[.93,.43,.63],[1,.42,.67]],
[[0,.3,.7],[.12,.32,.66],[.2,.31,.58],[.3,.37,.61],[.4,.33,.7],[.5,.25,.69],[.6,.29,.68],[.7,.31,.68],[.8,.3,.67],[.9,.31,.75],[1,.31,.71]],
[[0,.47,.7],[.12,.47,.66],[.2,.36,.6],[.3,.37,.7],[.4,.35,.67],[.5,.35,.66],[.6,.33,.66],[.7,.34,.64],[.8,.35,.65],[.9,.33,.66],[1,.33,.66]],
[[0,.42,.58],[.36,.41,.6],[.42,.36,.63],[.47,.39,.61],[.52,.44,.62],[.6,.37,.63],[.7,.37,.59],[.8,.37,.59],[.9,.37,.59],[1,.37,.59]]];
const LANEK=[[[0,.36,.64],[.3,.34,.66],[1,.32,.68]],[[0,.4,.6],[.3,.38,.62],[.5,.33,.67],[1,.28,.74]],[[0,.33,.67],[1,.3,.7]],[[0,.3,.7],[.5,.28,.7],[1,.28,.72]],[[0,.36,.66],[.35,.4,.64],[1,.38,.68]],[[0,.33,.67],[1,.33,.67]],[[0,.34,.66],[1,.3,.7]],[[0,.36,.64],[1,.36,.64]],[[0,.32,.68],[1,.3,.7]],[[0,.46,.7],[.5,.42,.68],[1,.36,.7]],[[0,.3,.7],[1,.3,.7]],[[0,.4,.6],[.36,.4,.6],[.42,.32,.68],[1,.3,.7]]];
const lane=(wi,f)=>{const L=(KN()?LANEK:LANE)[wi];f=Math.max(0,Math.min(1,f));let i=1;while(i<L.length-1&&L[i][0]<f)i++;const a=L[i-1],b=L[i],k=Math.max(0,Math.min(1,(f-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
/* a lesson opens when the one before is done and, where a treasure chest waits, the chest has been opened */
const open=n=>S.all||n==1||G.stars[n]>0||(G.stars[n-1]>0&&!chestGate(n)),nowLevel=()=>{for(const l of LEVELS)if(!G.stars[l.n])return l.n;return LEVELS.length};
/* the wooden signboard that stands at the start of every world */
const BOARD=`<svg viewBox="0 0 230 150" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wood" x2="0" y2="1"><stop stop-color="#e3aa6b"/><stop offset="1" stop-color="#b87436"/></linearGradient></defs><path d="M30 84h16v64H30zM184 84h16v64h-16z" fill="#8d5526"/><path d="M30 84h6v64h-6zM184 84h6v64h-6z" fill="#a96b35"/><path d="M14 16Q60 8 116 12T217 14Q223 54 218 98Q160 105 114 100T13 100Q7 54 14 16Z" fill="url(#wood)" stroke="#7a4519" stroke-width="5" stroke-linejoin="round"/><path d="M22 22Q70 15 116 18T210 20" stroke="#fff" stroke-width="3" opacity=".3" fill="none" stroke-linecap="round"/><path d="M34 40Q80 35 120 39T198 37M32 80Q90 75 140 80T200 77" stroke="#8f5622" stroke-width="2" fill="none" opacity=".35"/><g fill="#6b3a12"><circle cx="25" cy="28" r="4"/><circle cx="206" cy="28" r="4"/><circle cx="25" cy="88" r="4"/><circle cx="206" cy="88" r="4"/></g><path d="M18 149q3-17 9-3q3-19 9-1q5-15 9 2q4-10 8 2zM172 149q3-17 9-3q3-19 9-1q5-15 9 2q4-10 8 2z" fill="#6aa83f"/></svg>`;
/* the home screen (tree, rhymes, stories, daily surprise) lives in home.js */
/* flying through the portal: the world is already there behind the tree. A soft round opening grows inside the ring of branches
   while the tree rushes past, so nothing cuts, flashes or jumps */
let flying=0;
function through(s,stage,next,cx,cy,r0,v,B){const W=innerWidth,H=innerHeight,T=RM?350:1900,far=Math.hypot(W,H)*.62,Z=far/r0*1.05,t0=performance.now();s.classList.add('thru');stage.style.transition='none';stage.style.transformOrigin=`${v.x}% ${v.y}%`;let first=0;
  const step=now=>{if(!s.isConnected)return;if(!first)first=now;const t=Math.min(1,(now-first)/T),e=t*t*(3-2*t),k=Math.pow(Z,e*e*.55+e*.45),x=cx+(W/2-cx)*e,y=cy+(H/2-cy)*e,o=Math.min(1,t/.38),r=r0*k*(o*o*(3-2*o));
    stage.style.transform=`translate(${B.x+x-cx}px,${B.y+y-cy}px) scale(${B.s*k})`;const m=`radial-gradient(circle at ${x}px ${y}px,#0000 ${r*.9}px,#000 ${r*1.06+1}px)`;s.style.webkitMaskImage=s.style.maskImage=m;
    if(next.isConnected)next.style.transform=t<1?`scale(${1.14-.14*e})`:'';
    t<1?requestAnimationFrame(step):s.remove()};requestAnimationFrame(()=>requestAnimationFrame(step))}

/* a new world opens: clouds part, a short film flies the child in, its name appears and Ollie says what waits there. Shown once per world; a tap on the arrow goes on */
async function newWorld(wi,go,soft){const w=D.worlds[wi],s=screen('world-s'),live=()=>scr==s;G.seen=G.seen||{};G.seen[wi]=1;save();s.style.setProperty('--wc',HUE[wi]);
  const v=h('video','wfilm');if(KN()){v.remove();const p=h('i','wpan');p.style.backgroundImage=`url(i/${w.bg}.jpg)`;s.append(p)}else{v.src=`v/w${wi+1}.mp4`;v.poster=`i/w${wi+1}s.jpg`;v.muted=v.playsInline=true;s.append(h('i','wback'),v);s.firstChild.style.backgroundImage=`url(i/w${wi+1}s.jpg)`}
  const cl=h('div','part');cl.innerHTML='<i></i>'.repeat(10);const name=h('div','wname',`<small>${KN()?'ಹೊಸ ಲೋಕ!':'New world!'}</small><b>${KN()||S.lang=='kn'?w.kn:w.name}</b>`),n=h('button','btn go nav',IC.next);n.setAttribute('aria-label','Go in');soft?s.append(name,n):s.append(cl,name,n);let end=0;const out=()=>{if(end++||!live())return;hush();sfx.tap();s.classList.add('bye');setTimeout(()=>live()&&go(),RM?0:450)};n.onclick=out;
  sfx.whoosh();sfx.magic();await wait(250);if(!KN())await Promise.race([new Promise(r=>{if(v.readyState>2)r();else v.oncanplay=r;v.onerror=r}),wait(2500)]);if(!live())return;s.classList.add('open');v.play().catch(()=>{});await wait(900);if(!live()||end)return;name.classList.add('in');burst(innerWidth/2,innerHeight*.3,60,1.5);sfx.win();
  await wait(500);if(!live()||end)return;const ok=await say((KN()?'W_':'w_')+(wi+1),{cap:1});if(!live()||end)return;if(!ok)return;await wait(700);out()}
function map(from){
  /* coming on from the last lesson or treasure of a world for the first time */
  if(from&&!S.all){const n=nowLevel(),wi=D.worlds.findIndex(w=>w.levels[0].n==n);if(wi>0&&!G.stars[n]&&!chestGate(n)&&!(G.seen||{})[wi])return newWorld(wi,()=>map(from))}
  const s=screen(),live=()=>scr==s,m=h('div');m.id='map';const inn=h('div','in');m.append(inn);s.append(m);
  let nodes={},cur=nowLevel(),walk;const LN=LEVELS.length,LW=D.worlds.length-1;
  /* where the friend goes next: a lesson, or a treasure chest that is waiting */
  const gc=chestGate(cur)||(G.stars[LN]&&cur==LN&&chestReady(LASTC)?LASTC:0),tgt=gc&&!S.all?'c'+gc:cur,go=w=>w=='store'?store():album();
  /* the friend sits on the lower rim of the button, on the side with more room */
  const sit=p=>{const d=innerWidth<700?31:38;walk.style.left=p.x+(p.x>innerWidth*.62?-d:d)+'px';walk.style.top=p.y+d-4+'px'};
  const done=Object.keys(G.stars).length;
  const hud=h('div','hud');hud.append(hatOn(med(S.buddy)));hud.insertAdjacentHTML('beforeend',`<div class="i"><div class="nm"></div><div class="bar"><i style="width:${done/LEVELS.length*100}%"></i></div></div>`);hud.append(rewardChips(go));
  const top=h('div','top');const gear=rnd('gear',t('grown')+'. '+t('hold'),()=>{});let ht;gear.onpointerdown=()=>{gear.style.outline='6px solid #ffc12e';ht=setTimeout(()=>grown(s),1300)};gear.onpointerup=gear.onpointerleave=()=>{clearTimeout(ht);gear.style.outline=''};gear.onkeydown=e=>{if(e.key=='Enter')grown(s)};gear.title=t('hold');
  const home=rnd('back',KN()?'ಜ್ಞಾನದ ಮರ. Tree of Knowledge':'Tree of Knowledge',()=>{sfx.magic();tree(SUB)});home.innerHTML='<img src="i/treei.webp" alt="">';home.classList.add('hometree');top.append(hud,h('span','sp'),home,gear);s.append(top);const ol=ollie('omap');s.append(ol);const hint=()=>say(gc?'r_ready':'path',{cap:1});ol.onclick=hint;
  const lay=()=>{
    inn.innerHTML='';nodes={};const W=innerWidth,small=W<700,step=small?156:186,gate=small?236:270,amp=small?W*.27:Math.min(W*.2,300),pts=[];let H=0;
    const items=w=>w.levels.flatMap(l=>l.n==LN||!ENDS.includes(l.n)?[l]:[l,{chest:chapOf(l.n)}]),hs=D.worlds.map(w=>items(w).length*step+gate);
    /* the last world grows until its final level stands on the grass below the magical tree */
    const n7=items(D.worlds[LW]).length;for(let e=0;e<900;e+=20){const Hh=hs[LW]+60+e,k=Math.max(W/1350,(Hh+55)/1800);if((Hh-gate+14-(n7-1)*step)/(1800*k)>=.385){hs[LW]+=e;break}}H=hs.reduce((a,b)=>a+b,0)+60;inn.style.height=H+'px';let y=H,gi=0;const gates=[];
    D.worlds.forEach((w,wi)=>{const Hh=hs[wi]+(wi==LW?60:0),shut=!open(w.levels[0].n),d=h('div','world'+(shut?' shut':''));d.style.cssText=`--wc:${HUE[wi]};top:${y-Hh-(wi<LW?55:0)}px;height:${Hh+(wi?55:0)+(wi<LW?55:0)}px;background-image:url(i/${KN()&&!wi?'k1s':w.bg}.jpg)`;inn.append(d);
      /* the Mysuru palace and its gardens: a layer of its own that always fills the first screen, whatever its shape */
      if(KN()&&!wi){const z=Math.max(W/1451,Math.min(innerHeight*.93/900,W/600)),g=h('img','palace');g.src='i/k1p.webp';g.alt='';g.style.cssText=`width:${1451*z}px;height:${900*z}px`;for(const [x,y,q,r] of [[17,36,74,-12],[80,27,92,10],[27,15,60,14],[71,8,70,-8]]){const e=h('img','pkite');e.src='s/k_kite.webp';e.alt='';e.style.cssText=`left:${x}%;top:${y}%;width:${q}px;rotate:${r}deg`;d.append(e)}d.append(g)}if(!wi&&!RM)for(let q=0;q<14;q++){const g=h('i','glo');g.style.cssText=`left:${(q*37+6)%100}%;top:${12+(q*53)%80}%;animation-duration:${7+q%5*1.7}s,${2.6+q%4*.7}s;animation-delay:${-q*1.3}s,${-q*.9}s;--s:${.6+q%3*.35}`;d.append(g)}w.el=d;w.top=y-Hh;w.bot=y;
      const eh=Hh+(wi?55:0)+(wi<LW?55:0),et=y-Hh-(wi<LW?55:0),k=Math.max(W/1350,eh/1800),oy=wi==LW?0:(eh-1800*k)/2,ox=(W-1350*k)/2;d.style.backgroundPosition=wi==LW?'50% 0':'50% 50%';d.style.backgroundSize=`${1350*k}px ${1800*k}px`;
      items(w).forEach((l,i)=>{const yy=y-gate+34-i*step-20,_=gi++,f=q=>lane(wi,(q-et-oy)/(1800*k)),A=f(yy-40),B=f(yy),C=f(yy+40),pad=small?54:62;
        /* narrowest part of the lane beside this button */
        let x0=ox+1350*k*Math.max(A[0],B[0],C[0])+pad,x1=ox+1350*k*Math.min(A[1],B[1],C[1])-pad;x0=Math.max(x0,small?54:70);x1=Math.min(x1,W-(small?54:70));if(x1<x0)x0=x1=(x0+x1)/2;
        /* small equal swings about the middle of the page: middle, left, middle, right. The lane only trims a swing that would touch the scenery */
        const am=Math.max(34,Math.min(small?W*.21:Math.min(W*.1,130),W/2-x0,x1-W/2));pts.push({x:wi||KN()?W/2+[0,-1,0,1][(gi-1)%4]*am:W*.4+[0,-.8,0,.45][(gi-1)%4]*am,y:yy,l,wi}) /* Hello Meadow keeps left, clear of the swing and the tree */});gates.push([w,wi,y,shut]);y-=Hh});
    const d=a=>a.map((p,i)=>{if(!i)return`M${p.x} ${p.y}`;const q=a[i-1],my=(p.y+q.y)/2;return`C${q.x} ${my} ${p.x} ${my} ${p.x} ${p.y}`}).join(''),ns=`viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"`,ci=pts.findIndex(p=>tgt==cur?p.l.n==cur:'c'+p.l.chest==tgt||p.l.n==LN&&tgt=='c'+LASTC);
    const mists=gates.slice(1).map(([,,yy])=>{const k=h('div','mist');k.style.top=yy-85+'px';for(let q=0;q<11;q++){const c=h('i'),z=150+((q*67)%5)*42;c.style.cssText=`left:${q*10-6}%;top:${((q*53)%7)*9-20}px;width:${z*1.7}px;height:${z}px`;k.append(c)}inn.append(k);return k});
    inn.insertAdjacentHTML('beforeend',`<svg class="path" ${ns} fill="none" stroke-linecap="round"><path d="${d(pts)}" stroke="#2b1a0a38" stroke-width="23" transform="translate(0 5)"/><path d="${d(pts)}" stroke="#b98a4e" stroke-width="21"/><path d="${d(pts)}" stroke="#f1dcae" stroke-width="16"/><path class="gold" d="${d(pts.slice(0,ci+1))}" stroke="#ffc12e" stroke-width="10"/><path d="${d(pts)}" stroke="#fff" stroke-opacity=".9" stroke-width="4" stroke-dasharray=".1 17"/></svg>`);
    gates.forEach(([w,wi,yy,shut])=>{const n=w.levels.reduce((a,l)=>a+(G.stars[l.n]||0),0),g=h('div','gate',`${BOARD}${KN()||S.lang=='kn'?w.kn:w.name}<small><img src="s/star.webp" alt=""> ${n} / ${w.levels.length*3}</small>`);g.style.setProperty('--wc',HUE[wi]);g.style.top=yy-(wi?72:58)+'px';{/* stand the sign on the road */const gy=yy-(wi?72:58),q=pts.findLast(p=>p.y>gy),r=pts.find(p=>p.y<=gy);let x=r.x;if(q){let a=0,b=1,t;const my=(q.y+r.y)/2;for(let i=0;i<20;i++){t=(a+b)/2;const u=1-t,Y=u**3*q.y+3*u*t*my+t**3*r.y;Y>gy?a=t:b=t}x=q.x*((1-t)**3+3*(1-t)**2*t)+r.x*(3*(1-t)*t*t+t**3)}if(!wi&&W<520)x=Math.min(x,W-210);g.style.left=Math.max(wi||W>=520?112:90,Math.min(W-112,x))+'px'}inn.append(g);if(!wi&&W<520){const m=g.offsetWidth/2;g.style.left=Math.max(m+4,Math.min(parseFloat(g.style.left),W-132-m))+'px'}});
    const putChest=(c,x,y,wi)=>{const b=chestNode(c,go);b.style.left=x+'px';b.style.top=y+'px';b.style.setProperty('--wc',HUE[wi]);inn.append(b);nodes['c'+c]=[b,{x,y}]};
    pts.forEach((p,i)=>{if(p.l.chest){putChest(p.l.chest,p.x,p.y,p.wi);return}const l=p.l,st=G.stars[l.n]||0,ok=open(l.n),b=h('button','node '+(st?'done':ok?(l.n==cur?'now':''):'lock'),`<span class="face${l.ic[0]=='#'?' lt':/^s[tc]:/.test(l.ic)?' ph':''}">${pic(l.ic)}</span><em class="num">${st||ok?l.n:IC.lock}</em>`);b.style.setProperty('--wc',HUE[p.wi]);b.style.left=p.x+'px';b.style.top=p.y+'px';b.setAttribute('aria-label',`${t('level')} ${l.n}. ${l.title}${ok?'':'. locked'}`);
      if(st)b.insertAdjacentHTML('beforeend','<span class="stars">'+'<i><img src="s/star.webp" alt=""></i>'.repeat(st)+'</span>');if(S.pages)b.insertAdjacentHTML('beforeend',`<span class="pgs">p ${l.pages[0]-6}${l.pages.length>1?'–'+(l.pages.at(-1)-6):''}</span>`);
      b.onclick=()=>{if(ok){sfx.ok();burstAt(b);setTimeout(()=>play(l),380)}else{sfx.no();say('locked',{cap:1})}};inn.append(b);nodes[l.n]=[b,p]});
    {const p=nodes[LN][1];putChest(LASTC,p.x,p.y-step*.86,LW)}
    walk=hatOn(med(S.buddy,'walker'));inn.append(walk);const p=nodes[from||tgt][1];sit(p)};
  const look=()=>{const y=m.scrollTop+m.clientHeight*.5,w=D.worlds.find(w=>y>=w.top&&y<w.bot)||D.worlds[0];$('.nm',hud).textContent=`${innerWidth<600?'':(KN()||S.lang=='kn'?w.kn:w.name)+' · '}${done}/${LEVELS.length}`};
  world=(KN()?'kw':'w')+(D.worlds.findIndex(w=>w.levels.some(l=>l.n==cur))+1);pack(world);
  lay();const centre=(n,b)=>m.scrollTo({top:nodes[n][1].y-m.clientHeight*.58,behavior:b});centre(from||tgt,'instant');look();m.onscroll=look;let rw=innerWidth;onSize=()=>{if(innerWidth!=rw){rw=innerWidth;lay();centre(tgt,'instant')}};
  /* the friend walks to the next level */
  if(from&&from!=tgt&&!S.all){const w=gc?null:D.worlds.find(w=>w.levels[0].n==cur);if(w&&w!=D.worlds[0]){w.el.classList.add('shut')}setTimeout(()=>{if(!live())return;const p=nodes[tgt][1];sit(p);centre(tgt,'smooth');sfx.magic();setTimeout(()=>{if(!live())return;burstAt(nodes[tgt][0],30);if(gc)say('r_ready',{cap:1});if(w){w.el.classList.remove('shut');burst(innerWidth/2,innerHeight*.35,70,1.6);}},1000)},700);const g=$('.gold',inn);if(g){const n=g.getTotalLength(),a=nodes[from][1],b=nodes[tgt][1],q=Math.min(n,Math.hypot(a.x-b.x,a.y-b.y)*1.15);g.style.strokeDasharray=`${n} ${n}`;g.animate([{strokeDashoffset:q},{strokeDashoffset:0}],{duration:1100,delay:600,fill:'backwards',easing:'ease-in-out'})}}
  else if(!from){if(AC)setTimeout(()=>live()&&hint(),flying);else firstTouch=()=>live()&&hint()}}

function grown(s,after){
  const m=h('div','modal'),d=h('div');m.append(d);d.innerHTML=`<h2>${t('grown')}</h2><label>${t('name')}<input type="text" id="n" maxlength="12" autocomplete="off"></label><div class="ln">${t('buddy')}<span class="bud"></span></div><label>${t('unlock')}<input type="checkbox" id="u"></label><label>${t('pages')}<input type="checkbox" id="p"></label><label>${t('music')}<input type="checkbox" id="m"></label><div class="ln">${t('lang')}<span class="lang"><button data-l="en">English</button><button data-l="kn">ಕನ್ನಡ</button></span></div><small>${t('mic')}</small><small class="cr">Pictures and films made with Google Flow (Nano Banana, Veo). Extra scenery and the classroom painted with Stable Diffusion XL. English voices made with Google Gemini speech. Kesari’s Kannada voice made with svara-TTS by Kenpath and Indic-TTS by AI4Bharat, IIT Madras.</small><div class="two"><button class="btn" id="c">${t('close')}</button><button class="btn q" id="r">${t('reset')}</button></div>`;
  $('#n',d).value=S.name;$('#n',d).oninput=e=>{S.name=e.target.value.trim();save()};['redpanda','panda','bunny','bear'].forEach(b=>{const x=h('button',S.buddy==b?'on':'');x.append(med(b));x.setAttribute('aria-label',b);x.onclick=()=>{S.buddy=b;save();[...x.parentNode.children].forEach(q=>q.classList.toggle('on',q==x))};$('.bud',d).append(x)});$('#u',d).checked=S.all;$('#p',d).checked=S.pages;$('#m',d).checked=S.music;$('#u',d).onchange=e=>{S.all=e.target.checked;save()};$('#p',d).onchange=e=>{S.pages=e.target.checked;save()};$('#m',d).onchange=e=>{S.music=e.target.checked;save();duck(false)};
  d.querySelectorAll('[data-l]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.l==S.lang);b.onclick=()=>{S.lang=b.dataset.l;save();d.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',x==b))}});
  const close=()=>{m.remove();(after||map)()};$('#c',d).onclick=close;let k=0;$('#r',d).onclick=e=>{if(!k++)e.target.textContent=t('sure');else{G.stars={};G.seq={};S.all=false;rewardsReset();save();close()}};s.append(m)}

/* ───────── the short spoken introduction before a level ───────── */
/* up to four pictures from the lesson itself, so the child sees what is coming */
function preview(l){if(l.steps[0].k=='paint')return l.steps[0].o.map(o=>o.pot);const o=[];const add=p=>p&&!o.includes(p)&&o.push(p);for(const s of l.steps){if(s.k=='watch')s.pages.forEach(p=>add(p.im?'st:'+(p.still||p.im):p.sp));else if(s.k=='scene')add('sc:'+s.img);else if(s.L)add('#'+s.L);else if(s.k=='trace'&&s.g)add('~'+s.g[0].d.join(' '));else if(s.acts)s.acts.forEach(a=>add(a.p));else if(s.want)Object.keys(s.want).forEach(k=>add('#'+k));else if(s.k=='spot')s.imgs.forEach(i=>add('sc:'+i));else if(s.k=='cover'&&M[s.shape])add(s.shape);else if(s.k=='cover'&&s.shape[0]=='#')add(s.shape);else if(s.k=='wordpics')s.o.forEach(o=>add(o.p));else if(s.k=='sounds')s.o.forEach(o=>add(o.p));else if(s.k=='make')s.rounds.forEach(r=>add(r.p||'='+r.w));else if(s.k=='read'||s.k=='own')(s.w||s.o).forEach(r=>add(r.p||'='+r.t));else if(s.k=='bank')s.w.slice(0,4).forEach(r=>add('='+r.t));else if(s.items)s.items.forEach(i=>add(i.p[0]=='='?i.to:i.p))}
  if(!o.length)o.unshift(l.ic);const u=[...new Set(o)];return u.length>4?u.filter((_,i)=>i%Math.ceil(u.length/4)==0).slice(0,4):u}
/* level 1 opens with a greeting to the child by name, in Ollie's own voice; names she has not recorded get "my dear friend" with the name on screen */
const nkey=n=>n.trim().split(/\s+/)[0].toLowerCase().normalize('NFD').replace(/[^a-z]/g,'').replace(/x/g,'ksh').replace(/ee|ii|ea/g,'i').replace(/oo|uu|ou/g,'u').replace(/w/g,'v').replace(/ph/g,'f').replace(/([kgcjtdpbs])h/g,'$1').replace(/y(?=[^aeiou]|$)/g,'i').replace(/(.)\1+/g,'$1');
let NK=null;
/* the recording that fits the child's name, or none */
async function nameKey(){if(!NK){NK={};const N=await pack('names');for(const k in N){const n=k.slice(2,-3);NK[n]=NK[n]||k;const f=nkey(n);NK['~'+f]=NK['~'+f]||k}}
  const f=S.name.trim().split(/\s+/)[0].toLowerCase();return NK[f]||NK['~'+nkey(S.name)]||null}
async function greet(st,c){if(!S.name){st.innerHTML='';await askName(st,c);if(!c.live())return}
  const kn=KN(),k=kn?null:await nameKey()||NK.friend,hi=(kn?'ನಮಸ್ಕಾರ, ':'Hello, ')+S.name+'!';const b=h('div','hello');b.innerHTML='<img src="s/wave.webp" alt=""><b></b>';$('b',b).textContent=hi;c.words(hi);st.innerHTML='';st.append(b);burst(innerWidth*.6,innerHeight*.45,30,1);
  if(kn)await c.ask('K_hi');else if(k){const id=k.slice(0,-3);D.txt[id]={en:`Hello, ${S.name}!`};await c.ask(id)}else await wait(1800);if(c.live())await wait(500)}
/* the opening of a lesson (enterClass, intro) lives in class.js */

/* ───────── playing one level ───────── */
async function play(l,only){
  /* only: one rhyme or story from the shelf, with no opening, stars or coins */
  const steps=only?only.steps:l.steps,leave=()=>only?only.back():map();
  const om=$('.omap'),from=om&&om.getBoundingClientRect();
  world=(KN()?'kw':'w')+(D.worlds.findIndex(w=>w.levels.includes(l))+1);pack(world);if(!KN()){lesson='i'+world;pack(lesson)}
  const wi=D.worlds.findIndex(w=>w.levels.includes(l)),w=D.worlds[wi],s=screen('play-s'),live=()=>scr==s;s.style.setProperty('--wc',HUE[wi]);s.style.setProperty('--art',`url(i/${w.bg}.jpg)`);
  const bg=h('i','wbg');const top=h('div','top'),dots=h('div','dots',steps.map(()=>'<i></i>').join('')),card=h('div','card'),q=h('div','q'),qt=h('span'),st=h('div','st0'),ol=ollie('oplay'),spk=h('i','spk',IC.spk),tag=h('span','otag',CO[SUB].n);
  ol.append(spk);top.append(rnd('x',only?'Back':'Back to the path',leave),dots,h('span','lvno',l.n));q.append(qt);card.append(q,st);s.append(bg,top,card,ol,tag);
  /* Ollie flies from her place on the map to her place beside the lesson */
  if(from&&!RM){const to=ol.getBoundingClientRect(),dx=from.left+from.width/2-to.left-to.width/2,dy=from.top+from.height/2-to.top-to.height/2,k=from.width/to.width;ol.style.zIndex=30;tag.style.opacity=0;
    ol.animate([{transform:`translate(${dx}px,${dy}px) scale(${k})`},{transform:`translate(${dx*.5}px,${dy*.5-innerHeight*.13}px) scale(${(k+1)/2*1.06}) rotate(-5deg)`,offset:.5},{transform:'none'}],{duration:950,easing:'cubic-bezier(.45,.05,.3,1)'}).onfinish=()=>{ol.style.zIndex='';tag.style.opacity=''}}
  let last=[],kind='',first=false;
  let box=qt;const words=(text)=>{const qt=box;qt.innerHTML='';text.split(' ').forEach((x,i)=>{const a=document.createElement('w');a.textContent=x;qt.append(i?' ':'',a)})};
  const c={key:'L'+l.n,live,words,say:id=>say(id),clap:()=>ol.set('clap',1900),look:k=>ol.set(k),async ask(id,text){if(!live())return new Promise(()=>{});if(text)words(text);last=[id];const ids=first&&!KN()&&S.lang=='kn'&&D.txt['h_'+kind]?['h_'+kind,id]:[id];first=false;
    const r=say(ids,{on:(i,d,seg)=>{spk.classList.add('on');if(i==lineId(id)){const ws=[...box.children],my=sayId;
      /* words light up along the voiced stretches only, longer words for longer */
      const wt=ws.map(e=>e.textContent.replace(/[^\p{L}\p{N}]/gu,'').length+1.5),tot=wt.reduce((a,b)=>a+b,0)||1,V=seg.reduce((a,x)=>a+x[1]-x[0],0);let run=0;
      ws.forEach((e,k)=>{let v=V*run/tot+1,at=0;run+=wt[k];for(const [a,b] of seg){if(v<=b-a){at=a+v;break}v-=b-a;at=b}setTimeout(()=>{if(my==sayId&&live()&&e.isConnected){ws.forEach(z=>z.classList.remove('on'));e.classList.add('on')}},at)});setTimeout(()=>e0(ws),d*1000)}}});const e0=ws=>{ws.forEach(z=>z.classList.remove('on'));spk.classList.remove('on')};await r;if(!live())return new Promise(()=>{});return true}};
  ol.onclick=()=>{sfx.tap();last.length&&c.ask(last[0])};
  let bad=0;const title=l.n==1&&S.name?`${KN()?'ನಮಸ್ಕಾರ':'Hello'}, ${S.name}!`:l.title;words(title);if(!only){await enterClass(s,live);if(!live())return;let hi=l.n==1;if(hi&&!S.name){hi=false;await greet(st,c);if(!live())return}await intro(l,st,c,hi);if(!live())return}last=[];
  for(let i=0;i<steps.length;i++){if(!live())return;dots.children[i].classList.add('on');kind=steps[i].k;st.className='st0 k-'+kind;first=true;words(steps[i].t||steps[i].rounds?.[0].t||l.title);
    try{bad+=await ACT[kind](st,steps[i],c)||0}catch(e){console.error(l.n,kind,e)}if(!live())return;await wait(150)}
  if(only){hush();sfx.win();ol.set('clap',1900);for(let i=0;i<3;i++)setTimeout(()=>live()&&burst(innerWidth*(.3+.2*i),innerHeight*.35,34,1.2),i*220);await wait(1500);if(live())only.back();return}
  const stars=bad<=1?3:bad<=4?2:1;G.stars[l.n]=Math.max(stars,G.stars[l.n]||0);const pay=earn(l.n,stars);
  hush();const win=h('div','win'),inn=h('div','in');inn.innerHTML=`<div class="big">${[0,1,2].map(i=>`<img src="s/star.webp" alt="" class="${i<stars?'':'no'}">`).join('')}</div>`;const wo=ollie('owin');inn.prepend(wo);const go=h('button','btn go',IC.next);go.setAttribute('aria-label','Next');go.onclick=()=>{sfx.tap();map(l.n)};const re=rnd('back','Play again',()=>{sfx.tap();play(l)});re.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v3.500L6 5.800 12 1z"/></svg>';const rw=h('div','rw');rw.append(re,go);inn.append(rw);win.append(inn);s.append(win);sfx.win();for(let i=0;i<4;i++)setTimeout(()=>live()&&burst(innerWidth*(.2+.2*i),innerHeight*.35,34,1.2),i*260);
  winRewards(inn,l.n,pay,live);wo.set('clap');await wait(900);if(live()){await say('yay'+(1+l.n%3));live()&&wo.set('clap')}}

Promise.all(['zooli.json','kannada.json'].map(u=>fetch(u).then(r=>r.json()))).then(([d,k])=>{D=d;D.subj={en:d.worlds,kn:k.worlds};Object.assign(D.txt,k.txt);Object.assign(D.letters,k.letters);Object.assign(LT,k.lt);D.kw=k.kw;rewardsBoot();tree();pack('core');pack('tree')}).catch(e=>{console.error(e);const w=$('.wait');if(w)w.textContent='Zooli could not load. Please refresh the page.'});
