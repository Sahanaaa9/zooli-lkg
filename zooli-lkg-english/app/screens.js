'use strict';
const TX={en:{level:'Level',of:'of',grown:'For grown-ups',hold:'Hold for 2 seconds',unlock:'Open every level (for demos)',music:'Background music',pages:'Show textbook page numbers',lang:'Language',name:"Child's name",buddy:'Friend on the path',reset:'Start over',close:'Close',sure:'Tap again to erase all stars',mic:'Speaking practice uses the microphone. The recording plays back once and is never saved or sent.'},
kn:{level:'ಹಂತ',of:'/',grown:'ದೊಡ್ಡವರಿಗಾಗಿ',hold:'2 ಸೆಕೆಂಡು ಒತ್ತಿ ಹಿಡಿಯಿರಿ',unlock:'ಎಲ್ಲಾ ಹಂತಗಳನ್ನು ತೆರೆಯಿರಿ (ಡೆಮೊ)',music:'ಹಿನ್ನೆಲೆ ಸಂಗೀತ',pages:'ಪಠ್ಯಪುಸ್ತಕದ ಪುಟ ತೋರಿಸಿ',lang:'ಭಾಷೆ',name:'ಮಗುವಿನ ಹೆಸರು',buddy:'ಹಾದಿಯ ಗೆಳೆಯ',reset:'ಮೊದಲಿನಿಂದ',close:'ಮುಚ್ಚಿ',sure:'ಎಲ್ಲಾ ನಕ್ಷತ್ರ ಅಳಿಸಲು ಮತ್ತೆ ಒತ್ತಿ',mic:'ಮಾತನಾಡುವ ಅಭ್ಯಾಸಕ್ಕೆ ಮೈಕ್ ಬೇಕು. ಧ್ವನಿಯನ್ನು ಒಮ್ಮೆ ಮಾತ್ರ ಕೇಳಿಸಲಾಗುತ್ತದೆ; ಉಳಿಸುವುದಿಲ್ಲ, ಕಳುಹಿಸುವುದಿಲ್ಲ.'}};
const t=k=>TX[S.lang][k];
const HUE=['#4f9d3a','#d4507e','#1689a3','#a9652c','#6d8f2b','#7b62c6','#d8692b'];
let scr=null,onSize=null;
function screen(cls){hush();onSize=null;const o=scr;scr=h('section','screen '+(cls||''));app.append(scr);o?setTimeout(()=>o.remove(),480):app.querySelector('.wait')?.remove();return scr}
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
const lane=(wi,f)=>{const L=LANE[wi];f=Math.max(0,Math.min(1,f));let i=1;while(i<L.length-1&&L[i][0]<f)i++;const a=L[i-1],b=L[i],k=Math.max(0,Math.min(1,(f-a[0])/(b[0]-a[0])));return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
const open=n=>S.all||n==1||S.stars[n-1]>0,nowLevel=()=>{for(const l of LEVELS)if(!S.stars[l.n])return l.n;return LEVELS.length};
function map(from){
  const s=screen(),live=()=>scr==s,m=h('div');m.id='map';const inn=h('div','in');m.append(inn);s.append(m);
  let nodes={},cur=nowLevel(),walk;
  const total=Object.values(S.stars).reduce((a,b)=>a+b,0),done=Object.keys(S.stars).length;
  const hud=h('div','hud');hud.append(med(S.buddy));hud.insertAdjacentHTML('beforeend',`<div class="i"><div class="nm"></div><div class="bar"><i style="width:${done/LEVELS.length*100}%"></i></div></div><span class="st"><img src="s/star.webp" alt="stars">${total}</span>`);
  const top=h('div','top');const gear=rnd('gear',t('grown')+'. '+t('hold'),()=>{});let ht;gear.onpointerdown=()=>{gear.style.outline='6px solid #ffc12e';ht=setTimeout(()=>grown(s),1300)};gear.onpointerup=gear.onpointerleave=()=>{clearTimeout(ht);gear.style.outline=''};gear.onkeydown=e=>{if(e.key=='Enter')grown(s)};gear.title=t('hold');
  top.append(hud,h('span','sp'),gear);s.append(top);const ol=ollie('omap');s.append(ol);const hint=()=>say('path',{cap:1});ol.onclick=hint;
  const lay=()=>{
    inn.innerHTML='';nodes={};const W=innerWidth,small=W<700,step=small?116:128,gate=small?230:260,amp=small?W*.27:Math.min(W*.2,300),pts=[];let H=0;
    const hs=D.worlds.map(w=>w.levels.length*step+gate);
    /* the last world grows until its final level stands on the grass below the magical tree */
    const n7=D.worlds[6].levels.length;for(let e=0;e<900;e+=20){const Hh=hs[6]+60+e,k=Math.max(W/1350,(Hh+55)/1800);if((Hh-gate+14-(n7-1)*step)/(1800*k)>=.385){hs[6]+=e;break}}H=hs.reduce((a,b)=>a+b,0)+60;inn.style.height=H+'px';let y=H,gi=0;const gates=[];
    D.worlds.forEach((w,wi)=>{const Hh=hs[wi]+(wi==6?60:0),shut=!open(w.levels[0].n),d=h('div','world'+(shut?' shut':''));d.style.cssText=`--wc:${HUE[wi]};top:${y-Hh-(wi<6?55:0)}px;height:${Hh+(wi?55:0)+(wi<6?55:0)}px;background-image:url(i/${w.bg}.jpg)`;inn.append(d);w.el=d;w.top=y-Hh;w.bot=y;
      const eh=Hh+(wi?55:0)+(wi<6?55:0),et=y-Hh-(wi<6?55:0),k=Math.max(W/1350,eh/1800),oy=wi==6?0:(eh-1800*k)/2,ox=(W-1350*k)/2;d.style.backgroundPosition=wi==6?'50% 0':'50% 50%';d.style.backgroundSize=`${1350*k}px ${1800*k}px`;
      w.levels.forEach((l,i)=>{const yy=y-gate+34-i*step-20,a=(gi++)*.92+.4,f=q=>lane(wi,(q-et-oy)/(1800*k)),A=f(yy-40),B=f(yy),C=f(yy+40),pad=small?50:62;
        /* narrowest part of the lane beside this button */
        let x0=ox+1350*k*Math.max(A[0],B[0],C[0])+pad,x1=ox+1350*k*Math.min(A[1],B[1],C[1])-pad;x0=Math.max(x0,small?54:70);x1=Math.min(x1,W-(small?54:70));if(x1<x0)x0=x1=(x0+x1)/2;
        const mid=(x0+x1)/2,half=Math.min((x1-x0)/2,270);pts.push({x:mid+Math.sin(a)*half,y:yy,l,wi,lo:x0-pad,hi:x1+pad})});gates.push([w,wi,y,shut]);y-=Hh});
    const d=a=>a.map((p,i)=>{if(!i)return`M${p.x} ${p.y}`;const q=a[i-1],my=(p.y+q.y)/2;return`C${q.x} ${my} ${p.x} ${my} ${p.x} ${p.y}`}).join(''),ns=`viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"`,ci=pts.findIndex(p=>p.l.n==cur);
    const mists=gates.slice(1).map(([,,yy])=>{const k=h('div','mist');k.style.top=yy-85+'px';for(let q=0;q<11;q++){const c=h('i'),z=150+((q*67)%5)*42;c.style.cssText=`left:${q*10-6}%;top:${((q*53)%7)*9-20}px;width:${z*1.7}px;height:${z}px`;k.append(c)}inn.append(k);return k});
    inn.insertAdjacentHTML('beforeend',`<svg class="path" ${ns} fill="none" stroke-linecap="round"><path d="${d(pts)}" stroke="#2b1a0a38" stroke-width="50" transform="translate(0 10)"/><path d="${d(pts)}" stroke="#b98a4e" stroke-width="48"/><path d="${d(pts)}" stroke="#f1dcae" stroke-width="38"/><path class="gold" d="${d(pts.slice(0,ci+1))}" stroke="#ffc12e" stroke-width="22"/><path d="${d(pts)}" stroke="#fff" stroke-opacity=".9" stroke-width="7" stroke-dasharray=".1 24"/></svg>`);
    gates.forEach(([w,wi,yy,shut])=>{const n=w.levels.reduce((a,l)=>a+(S.stars[l.n]||0),0),g=h('div','gate',`${S.lang=='kn'?w.kn:w.name}<small><img src="s/star.webp" alt=""> ${n} / ${w.levels.length*3}</small>`);g.style.setProperty('--wc',HUE[wi]);g.style.top=yy-(wi?72:58)+'px';inn.append(g)});
    pts.forEach((p,i)=>{/* the little picture goes on the side the path leaves free, if the lane has room there */
      const nb=[pts[i-1],pts[i+1]].filter(Boolean),away=nb.reduce((a,q)=>a+q.x-p.x,0)>0?-1:1,off=small?72:92,hw=small?31:37,fits=d=>d>0?p.x+off+hw<=p.hi+(small?14:22)&&p.x+off+hw<W-4:p.x-off-hw>=p.lo-(small?14:22)&&p.x-off-hw>4;p.r=fits(away)?away:fits(-away)?-away:p.x>(p.lo+p.hi)/2?-1:1;
      const l=p.l,st=S.stars[l.n]||0,ok=open(l.n),b=h('button','node '+(st?'done':ok?(l.n==cur||!S.all?'now':''):'lock'),st||ok?l.n:IC.lock);b.style.setProperty('--wc',HUE[p.wi]);b.style.left=p.x+'px';const ic=h('button','nic'+(ok?'':' off')+(l.ic[0]=='#'?' lt':/^s[tc]:/.test(l.ic)?' ph':''),pic(l.ic));ic.tabIndex=-1;ic.setAttribute('aria-hidden','true');ic.style.cssText=`left:${p.x+p.r*off}px;top:${p.y-8}px;--wc:${HUE[p.wi]}`;ic.onclick=()=>b.click();inn.append(ic);b.style.top=p.y+'px';b.setAttribute('aria-label',`${t('level')} ${l.n}. ${l.title}${ok?'':'. locked'}`);
      if(st)b.insertAdjacentHTML('beforeend','<span class="stars">'+'<img src="s/star.webp" alt="">'.repeat(st)+'</span>');if(S.pages)b.insertAdjacentHTML('beforeend',`<span class="pgs">p ${l.pages[0]-6}${l.pages.length>1?'–'+(l.pages.at(-1)-6):''}</span>`);
      b.onclick=()=>{if(ok){sfx.ok();burstAt(b);setTimeout(()=>play(l),380)}else{sfx.no();say('locked',{cap:1})}};inn.append(b);nodes[l.n]=[b,p]});
    walk=med(S.buddy,'walker');inn.append(walk);const p=nodes[from||cur][1];walk.style.left=p.x+'px';walk.style.top=p.y+'px'};
  const look=()=>{const y=m.scrollTop+m.clientHeight*.5,w=D.worlds.find(w=>y>=w.top&&y<w.bot)||D.worlds[0];$('.nm',hud).textContent=`${innerWidth<600?'':(S.lang=='kn'?w.kn:w.name)+' · '}${done} ${t('of')} ${LEVELS.length}`};
  world='w'+(D.worlds.findIndex(w=>w.levels.some(l=>l.n==cur))+1);pack(world);
  lay();const centre=(n,b)=>m.scrollTo({top:nodes[n][1].y-m.clientHeight*.58,behavior:b});centre(from||cur,'instant');look();m.onscroll=look;let rw=innerWidth;onSize=()=>{if(innerWidth!=rw){rw=innerWidth;lay();centre(cur,'instant')}};
  /* the friend walks to the next level */
  if(from&&from!=cur&&!S.all){const w=D.worlds.find(w=>w.levels[0].n==cur);if(w&&w!=D.worlds[0]){w.el.classList.add('shut')}setTimeout(()=>{if(!live())return;const p=nodes[cur][1];walk.style.left=p.x+'px';walk.style.top=p.y+'px';centre(cur,'smooth');sfx.magic();setTimeout(()=>{if(!live())return;burstAt(nodes[cur][0],30);if(w){w.el.classList.remove('shut');burst(innerWidth/2,innerHeight*.35,70,1.6);say('gift',{cap:1})}},1000)},700);const g=$('.gold',inn);if(g){const n=g.getTotalLength(),a=nodes[from][1],b=nodes[cur][1],q=Math.min(n,Math.hypot(a.x-b.x,a.y-b.y)*1.15);g.style.strokeDasharray=`${n} ${n}`;g.animate([{strokeDashoffset:q},{strokeDashoffset:0}],{duration:1100,delay:600,fill:'backwards',easing:'ease-in-out'})}}
  else if(!from){if(AC)hint();else firstTouch=()=>live()&&hint()}}

function grown(s){
  const m=h('div','modal'),d=h('div');m.append(d);d.innerHTML=`<h2>${t('grown')}</h2><label>${t('name')}<input type="text" id="n" maxlength="12" autocomplete="off"></label><div class="ln">${t('buddy')}<span class="bud"></span></div><label>${t('unlock')}<input type="checkbox" id="u"></label><label>${t('pages')}<input type="checkbox" id="p"></label><label>${t('music')}<input type="checkbox" id="m"></label><div class="ln">${t('lang')}<span class="lang"><button data-l="en">English</button><button data-l="kn">ಕನ್ನಡ</button></span></div><small>${t('mic')}</small><small class="cr">Pictures and films made with Google Flow (Nano Banana, Veo). Voices made with Google Gemini speech.</small><div class="two"><button class="btn" id="c">${t('close')}</button><button class="btn q" id="r">${t('reset')}</button></div>`;
  $('#n',d).value=S.name;$('#n',d).oninput=e=>{S.name=e.target.value.trim();save()};['redpanda','panda','bunny','bear'].forEach(b=>{const x=h('button',S.buddy==b?'on':'');x.append(med(b));x.setAttribute('aria-label',b);x.onclick=()=>{S.buddy=b;save();[...x.parentNode.children].forEach(q=>q.classList.toggle('on',q==x))};$('.bud',d).append(x)});$('#u',d).checked=S.all;$('#p',d).checked=S.pages;$('#m',d).checked=S.music;$('#u',d).onchange=e=>{S.all=e.target.checked;save()};$('#p',d).onchange=e=>{S.pages=e.target.checked;save()};$('#m',d).onchange=e=>{S.music=e.target.checked;save();duck(false)};
  d.querySelectorAll('[data-l]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.l==S.lang);b.onclick=()=>{S.lang=b.dataset.l;save();d.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',x==b))}});
  const close=()=>{m.remove();map()};$('#c',d).onclick=close;let k=0;$('#r',d).onclick=e=>{if(!k++)e.target.textContent=t('sure');else{S.stars={};S.seq={};S.all=false;save();close()}};s.append(m)}

/* ───────── playing one level ───────── */
async function play(l){
  world='w'+(D.worlds.findIndex(w=>w.levels.includes(l))+1);pack(world);
  const wi=D.worlds.findIndex(w=>w.levels.includes(l)),w=D.worlds[wi],s=screen('play-s'),live=()=>scr==s;s.style.setProperty('--wc',HUE[wi]);s.style.setProperty('--art',`url(i/${w.bg}.jpg)`);
  const bg=h('i','wbg');bg.style.backgroundImage=`url(i/${w.bg}.jpg)`;const top=h('div','top'),dots=h('div','dots',l.steps.map(()=>'<i></i>').join('')),card=h('div','card'),q=h('div','q'),qt=h('span'),st=h('div','st0'),ol=ollie('oplay'),spk=h('i','spk',IC.spk),tag=h('span','otag','Ollie');
  ol.append(spk);top.append(rnd('x','Back to the path',()=>map()),dots,h('span','lvno',l.n));q.append(qt);card.append(q,st);s.append(bg,top,card,ol,tag);
  let last=[],kind='',first=false;
  const words=(text)=>{qt.innerHTML='';text.split(' ').forEach((x,i)=>{const a=document.createElement('w');a.textContent=x;qt.append(i?' ':'',a)})};
  const c={key:'L'+l.n,live,words,say:id=>say(id),clap:()=>ol.set('clap',1900),look:k=>ol.set(k),async ask(id,text){if(!live())return new Promise(()=>{});if(text)words(text);last=[id];const ids=first&&S.lang=='kn'&&D.txt['h_'+kind]?['h_'+kind,id]:[id];first=false;
    const r=say(ids,{on:(i,d,seg)=>{spk.classList.add('on');if(i==id){const ws=[...qt.children],my=sayId;
      /* words light up along the voiced stretches only, longer words for longer */
      const wt=ws.map(e=>e.textContent.replace(/[^\p{L}\p{N}]/gu,'').length+1.5),tot=wt.reduce((a,b)=>a+b,0)||1,V=seg.reduce((a,x)=>a+x[1]-x[0],0);let run=0;
      ws.forEach((e,k)=>{let v=V*run/tot+1,at=0;run+=wt[k];for(const [a,b] of seg){if(v<=b-a){at=a+v;break}v-=b-a;at=b}setTimeout(()=>{if(my==sayId&&live()&&e.isConnected){ws.forEach(z=>z.classList.remove('on'));e.classList.add('on')}},at)});setTimeout(()=>e0(ws),d*1000)}}});const e0=ws=>{ws.forEach(z=>z.classList.remove('on'));spk.classList.remove('on')};await r;if(!live())return new Promise(()=>{});return true}};
  ol.onclick=()=>{sfx.tap();last.length&&c.ask(last[0])};
  let bad=0;words(l.title);st.innerHTML=`<div class="bigword">${pic(l.ic)}</div>`;await wait(250);if(!live())return;await say(l.a);if(!live())return;await wait(250);
  for(let i=0;i<l.steps.length;i++){if(!live())return;dots.children[i].classList.add('on');kind=l.steps[i].k;st.className='st0 k-'+kind;first=true;words(l.steps[i].t||l.steps[i].rounds?.[0].t||l.title);
    try{bad+=await ACT[kind](st,l.steps[i],c)||0}catch(e){console.error(l.n,kind,e)}if(!live())return;await wait(150)}
  const stars=bad<=1?3:bad<=4?2:1;S.stars[l.n]=Math.max(stars,S.stars[l.n]||0);save();
  hush();const win=h('div','win'),inn=h('div','in');inn.innerHTML=`<div class="big">${[0,1,2].map(i=>`<img src="s/star.webp" alt="" class="${i<stars?'':'no'}">`).join('')}</div>`;const wo=ollie('owin');inn.prepend(wo);const go=h('button','btn go',IC.next);go.setAttribute('aria-label','Next');go.onclick=()=>{sfx.tap();map(l.n)};const re=rnd('back','Play again',()=>{sfx.tap();play(l)});re.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v3.500L6 5.800 12 1z"/></svg>';const rw=h('div','rw');rw.append(re,go);inn.append(rw);win.append(inn);s.append(win);sfx.win();for(let i=0;i<4;i++)setTimeout(()=>live()&&burst(innerWidth*(.2+.2*i),innerHeight*.35,34,1.2),i*260);
  wo.set('clap');await wait(900);if(live()){await say('yay'+(1+l.n%3));live()&&wo.set('clap')}}

fetch('zooli.json').then(r=>r.json()).then(d=>{D=d;LEVELS=d.worlds.flatMap(w=>w.levels);map();pack('core')}).catch(()=>{$('.wait').textContent='Zooli could not load. Please refresh the page.'});
