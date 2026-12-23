'use strict';
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),capEl=$('#cap');
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const h=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(tag=='button')e.type='button';return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms)),shuf=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const IC={play:'<svg viewBox="0 0 24 24"><path d="M6 3.5v17a1 1 0 0 0 1.6.8l13-8.5a1 1 0 0 0 0-1.6l-13-8.5A1 1 0 0 0 6 3.5z"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M15.5 3 6 12l9.500 9 2.500-2.600L11.200 12 18 5.600z"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M8.500 3 18 12l-9.500 9L6 18.400 12.800 12 6 5.600z"/></svg>',tick:'<svg viewBox="0 0 24 24"><path d="m9.500 19.500-7-7L5.300 9.700l4.200 4.200L18.700 4.700l2.800 2.800z"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M5.500 3 12 9.500 18.500 3 21 5.500 14.500 12l6.500 6.500-2.500 2.500-6.500-6.500L5.500 21 3 18.500 9.500 12 3 5.500z"/></svg>',spk:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm12.500-1.500v9a5 5 0 0 0 0-9zm0-4.500v2.500a7 7 0 0 1 0 13V21a9.500 9.500 0 0 0 0-18z"/></svg>',lock:'<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.500a1.500 1.500 0 0 1 1.500 1.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 20.500v-9A1.500 1.500 0 0 1 5.500 10zm3 0h4V7a2 2 0 0 0-4 0z"/></svg>',gear:'<svg viewBox="0 0 24 24"><path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm7.500 1a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM1.500 20v-1.500C1.500 15 5 13 9 13s7.500 2 7.500 5.500V20zm16.500 0h4.500v-1.300c0-2.700-2.800-4.500-6-4.500 1 1.200 1.500 2.500 1.500 4.300z"/></svg>'};
/* ── saved progress (this browser only) ── */
let S={lang:'en',name:'',buddy:'redpanda',stars:{},colour:'#e23b3b',seq:{},all:false,music:true,pages:false};
try{S={...S,...JSON.parse(localStorage.getItem('zooli1')||'{}')}}catch(e){}S.buddy=S.buddy||'redpanda';
const save=()=>{try{localStorage.setItem('zooli1',JSON.stringify(S))}catch(e){}};
let D,LEVELS=[];
/* ── subjects: each has its own worlds, companion and progress. G is the progress of the subject that is open
   (English keeps its old place in S, Kannada lives in S.k); coins, the friend and the room are shared ── */
S.k={stars:{},seq:{},paid:{},best:{},claim:{},seen:{},rep:{},album:[],fresh:[],...(S.k||{})};let SUB='en',G=S;const KN=()=>SUB=='kn';
/* a line that Kesari has in Kannada takes the place of Ollie's English one */
const lineId=id=>KN()&&D.txt['K_'+id]?'K_'+id:id,lineText=id=>{const x=D.txt[lineId(id)];return x?x.en||x.kn:''};
/* ── sound ── */
let AC,master,mus,buf={},cur=null,sayId=0,talk=0;
/* voices travel in one small pack per world (a/core.json, a/w1.json …): {"lineId.lang": base64 mp3} */
const packs={};const pack=n=>packs[n]||(packs[n]=fetch(`a/${n}.json`).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete packs[n];return{}}));let world='w1',lesson='iw1';
const voice=k=>buf[k]||(buf[k]=(async()=>{let d=/^T_/.test(k)?(await pack('tree'))[k]:/\.kn$/.test(k)&&!/^(x|h_)/.test(k)?(await pack('kcore'))[k]||(await pack(world))[k]:(await pack('core'))[k];if(!d&&!/\.kn$/.test(k))d=(await pack(/^n_/.test(k)?'names':/^r_/.test(k)?'rew':/^o_/.test(k)?'words':/^w_/.test(k)?'worlds':/^y_/.test(k)?'ynames':/^[igp]_/.test(k)?lesson:world))[k];if(!d){delete buf[k];return null}const s=atob(d),u=new Uint8Array(s.length);for(let i=0;i<u.length;i++)u[i]=s.charCodeAt(i);return new Promise(y=>AC.decodeAudioData(u.buffer,y,()=>y(null)))})());
const loadBuf=u=>buf[u]||(buf[u]=fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>AC.decodeAudioData(b,y,n))).catch(()=>{delete buf[u];return null}));
function wake(){
  if(AC){AC.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  AC=new A();master=AC.createGain();master.connect(AC.destination);mus=AC.createGain();mus.gain.value=0;mus.connect(master);
  for(const [u,g] of [['v/mus.mp3',.5],['v/amb.mp3',.55]])loadBuf(u).then(b=>{if(!b)return;const s=AC.createBufferSource(),v=AC.createGain();v.gain.value=g;s.buffer=b;s.loop=true;s.connect(v).connect(mus);s.start()});
  duck(false);
}
document.addEventListener('visibilitychange',()=>AC&&(document.hidden?AC.suspend():AC.resume()));
/* music drops well under every voice so small ears catch each word */
const duck=on=>AC&&mus.gain.setTargetAtTime(!S.music?0:on?.1:.42,AC.currentTime,on?.08:.6);
/* ── lip sync ──
   For every recorded line we measure, 60 times a second, how open a mouth would be: the strength of the vowel band
   (350–1800 Hz, so m/b/p close the beak and s/f/sh hardly open it). While the line plays, the beak shape is picked
   from the exact position of the sound that is leaving the speaker. */
const lips=(()=>{let env=null,t0=0,raf=0,lv=0;
  const shape=b=>{if(b.lips)return b.lips;const d=b.getChannelData(0),R=b.sampleRate,H=R/60,N=Math.ceil(d.length/H),e=new Float32Array(N),k1=1-Math.exp(-6.283*1800/R),k2=1-Math.exp(-6.283*350/R);let a=0,a2=0,l=0,l2=0;
    for(let i=0;i<d.length;i++){a+=k1*(d[i]-a);a2+=k1*(a-a2);l+=k2*(a2-l);l2+=k2*(l-l2);const x=a2-l2;e[i/H|0]+=x*x}
    for(let i=0;i<N;i++)e[i]=Math.sqrt(e[i]/H);
    const top=[...e].sort((x,y)=>x-y)[Math.floor(N*.93)]||1e-6,o=new Float32Array(N);
    for(let i=0;i<N;i++){const m=(e[Math.max(0,i-1)]+2*e[i]+e[Math.min(N-1,i+1)])/4/top;o[i]=m<.09?0:Math.min(1,Math.pow((m-.09)/.91,.7))}
    for(let i=1;i<N;i++)o[i]=Math.max(o[i],o[i-1]-.17);   /* the beak closes quickly but never snaps */
    return b.lips=o};
  const tick=()=>{raf=0;if(!env)return;const late=(AC.outputLatency||AC.baseLatency||0),i=Math.round((AC.currentTime-late+.035-t0)*60);const v=i<0||i>=env.length?0:env[i];lv=v>lv?lv+(v-lv)*.75:lv+(v-lv)*.6;beaks(lv);if(i>env.length+4){env=null;beaks(0);return}raf=requestAnimationFrame(tick)};
  return{start(b){env=shape(b);t0=AC.currentTime;lv=0;if(!raf)raf=requestAnimationFrame(tick)},stop(){if(env){env=null;beaks(0)}},shape,get level(){return lv}}})();
const beaks=v=>document.querySelectorAll('.ollie').forEach(e=>e.beak&&e.beak(v));
/* stretches of a recorded line that really hold speech, as [start,end] in ms: the spoken words light up only then */
function spoken(b){const d=b.getChannelData(0),n=Math.max(1,Math.round(b.sampleRate*.03)),lv=[],out=[];for(let i=0;i<d.length;i+=n){let q=0,c=0;for(let k=i;k<Math.min(d.length,i+n);k+=4){q+=d[k]*d[k];c++}lv.push(Math.sqrt(q/c))}
  const lim=lv.reduce((a,v)=>Math.max(a,v),0)*.1;lv.forEach((v,i)=>{if(v<=lim)return;const l=out[out.length-1],s=i*30,e=s+30;if(l&&s-l[1]<200)l[1]=e;else out.push([s,e])});return out}
function hush(){sayId++;talk=0;lips.stop();if(cur){try{cur.stop()}catch(e){}cur=null}capEl.classList.remove('on');duck(false)}
/* say(ids,{cap,on,who}): plays recorded lines one after another; resolves true when finished */
async function say(ids,o={}){
  hush();const me=sayId;talk=1;ids=[].concat(ids).filter(Boolean).map(lineId);duck(true);
  for(const id of ids){
    const t=D.txt[id],L=t&&(t[S.lang]?S.lang:t.en?'en':'kn')||'en',b=AC?await voice(id+'.'+L):null;
    if(me!=sayId)return false;
    if(o.cap&&t){capEl.textContent=t[L];capEl.classList.add('on')}
    const quiet=D.tara.includes(id)||id.startsWith('h_');const dur=b?b.duration:1.6;o.on&&o.on(id,dur,b?spoken(b):[[0,1600]]);
    if(b){const s=AC.createBufferSource();s.buffer=b;s.connect(master);s.start();cur=s;
      if(!quiet)lips.start(b)}
    await wait(dur*1000+120);if(me!=sayId)return false;
  }
  hush();return true;
}
function tone(f,t,d,g=.16,type='sine',f2){if(!AC)return;const o=AC.createOscillator(),v=AC.createGain(),n=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,n);f2&&o.frequency.exponentialRampToValueAtTime(f2,n+d);v.gain.setValueAtTime(0,n);v.gain.linearRampToValueAtTime(g,n+.012);v.gain.exponentialRampToValueAtTime(.0005,n+d);o.connect(v).connect(master);o.start(n);o.stop(n+d+.05)}
const sfx={boing(i=0){const f=[392,494,587,784][i%4];tone(f*.75,0,.16,.13,'triangle',f*1.5);tone(f*2,.05,.22,.05)},tada(){[523,659,784].forEach(f=>tone(f,0,.13,.08,'triangle'));[784,988,1319].forEach(f=>tone(f,.15,.6,.09,'triangle'));for(let i=0;i<7;i++)tone(1568+i*190,.2+i*.05,.25,.03)},tap(){tone(620,0,.12,.1,'sine',880)},ok(){[784,988,1319].forEach((f,i)=>tone(f,i*.08,.5,.13))},no(){tone(330,0,.22,.09,'sine',262)},win(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,i*.11,.8,.13))},magic(){for(let i=0;i<16;i++)tone(700*Math.pow(1.09,i),i*.06,.6,.06)},step(){tone(440+Math.random()*120,0,.07,.05)},pop(){tone(500,0,.1,.14,'sine',1300)}};
/* ── sparkles ── */
const fx=$('#fx'),fc=fx.getContext('2d');let P=[],fr=0;
const size=()=>{const d=Math.min(devicePixelRatio||1,2);fx.width=innerWidth*d;fx.height=innerHeight*d;fc.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size);
function burst(x,y,n=26,p=1){if(RM)return;const c=['#ffc12e','#f4633f','#57a838','#2f8fe0','#fff','#e6528f'];for(let i=0;i<n;i++){const a=Math.random()*6.28,v=(2+Math.random()*7)*p;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3*p,r:4+Math.random()*7,c:c[i%6],l:1,s:Math.random()*6,d:.012+Math.random()*.014})}if(!fr)fr=requestAnimationFrame(tick)}
function tick(){fc.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>p.l>0);for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=.2;p.vx*=.985;p.l-=p.d;p.s+=.16;fc.save();fc.translate(p.x,p.y);fc.rotate(p.s);fc.globalAlpha=Math.max(0,Math.min(1,p.l*2));fc.fillStyle=p.c;fc.beginPath();for(let i=0;i<10;i++){const r=i%2?p.r*.45:p.r,a=i*.628;fc.lineTo(Math.cos(a)*r,Math.sin(a)*r)}fc.fill();fc.restore()}fr=P.length?requestAnimationFrame(tick):0}
const burstAt=(e,n,p)=>{const r=e.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,n,p)};
/* ── pictures ── */
/* every picture name in the lesson data → one painted sprite in s/, a story picture in st/ or a scene in sc/ */
const M={pencil:'pencil_y','waving hand':'wave','crescent moon':'moon',backpack:'bag','clapping hands':'clap',foot:'tapfoot','billed cap':'cap',ear:'sun','running shoe':'shoes',woman:'mother',man:'father','old woman':'grandma','old man':'grandpa','woman teacher':'teacher','dog face':'dog','cat face':'cat','person in lotus position':'a_sit','person standing':'a_stand','person walking':'a_walk','person running':'a_run','raised hand':'a_raise','woman dancing':'a_dance','person bowing':'a_bend','hiking boot':'a_stamp','soccer ball':'football','pot of food':'pot','playground slide':'slide','rabbit face':'rabbit','monkey face':'monkey','mouse face':'mouse',herb:'bamboo','cheese wedge':'cheese',cookie:'laddu','open book':'book','ferris wheel':'wheel','light bulb':'bulb',television:'fan',blossom:'flower',honeybee:'bee','honey pot':'hive','nest with eggs':'nest',automobile:'car','wrapped gift':'gift','cloud with rain':'rain',locomotive:'engine','railway car':'carriage','own:fan':'fan','own:tap':'tap','cricket game':'cricket',cooking:'pan',bicycle:'bus','person swimming':'st:hol4'};
const src=p=>{p=M[p]||p;const q=p.split(':');return q[1]?`${q[0]}/${q[1]}.webp`:`s/${p}.webp`};
const pic=p=>p[0]=='#'?`<b>${p.slice(1)}</b>`:p[0]=='='?`<b class="kw${[...p].length>4?' l':''}">${p.slice(1)}</b>`:`<img src="${src(p)}" alt="" class="${/^s[tc]:/.test(M[p]||p)?'ph':''}">`;
const CUP={'#e23b3b':'r','#2f8fe0':'b','#f5b91f':'y','#5fa845':'g'};
/* ── Ollie, the principal: two seamless loops of one painting (listening, clapping), and her beak drawn on top ── */
const CO={en:{n:'Ollie',v:'o',poster:'i/ollie.webp',beak:'beak'},kn:{n:'ಕೇಸರಿ',v:'k',poster:'i/kesari.webp',beak:'kmouth'}};
for(const k in CO){const o=CO[k];o.img=new Image();o.load=()=>{if(o.on)return;o.on=1;o.img.src=`i/${o.beak}.webp`;fetch(`i/${o.beak}.json`).then(r=>r.json()).then(d=>o.B=d).catch(()=>{})}}
function ollie(cls,who){who=who||SUB;const Q=CO[who],e=h('button','ollie '+(who=='kn'?'kes ':'')+(cls||''));Q.load();e.setAttribute('aria-label',Q.n+'. Hear again');const v={};for(const k of ['listen','clap']){const x=h('video');x.src=`v/${Q.v}_${k}.mp4`;x.muted=x.loop=x.playsInline=true;x.preload='auto';if(k=='listen')x.poster=Q.poster;e.append(x);v[k]=x}
  const c=h('canvas');c.width=560;c.height=720;e.append(c);const g=c.getContext('2d');let at='',t=0,drawn=0;
  e.beak=o=>{const BK=Q.B,n=o<.06||!BK||!Q.img.width?0:Math.min(BK.n,1+Math.floor(o*BK.n*.999));if(drawn){g.setTransform(1,0,0,1,0,0);g.clearRect(110,150,340,290);drawn=0}e.dataset.beak=n;if(!n)return;
    const L=BK[at]||BK.listen,p=L.p[Math.min(L.p.length-1,Math.floor((v[at]||v.listen).currentTime*L.fps+.001))]||L.p[0],cs=Math.cos(p[2]),sn=Math.sin(p[2]),cx=BK.cx||280,cy=BK.cy||280;g.setTransform(cs,sn,-sn,cs,p[0],p[1]);g.drawImage(Q.img,(n-1)*BK.w,0,BK.w,BK.h,BK.x-cx,BK.y-cy,BK.w,BK.h);drawn=1};
  e.set=(k,ms)=>{if(k!='clap')k='listen';clearTimeout(t);if(ms)t=setTimeout(()=>e.set('listen'),ms);if(k==at)return;at=k;for(const q in v){v[q].classList.toggle('on',q==k);if(q==k){if(k=='clap')try{v[q].currentTime=0}catch(_){}v[q].play().catch(()=>{})}else setTimeout(()=>at!=q&&v[q].pause(),260)}};e.set('listen');return e}
/* ── letters, in the book's stroke order; 0 = top red line, 100 = second blue line ── */
const LT={A:['M50 0L16 100','M50 0L84 100','M29 62L71 62'],B:['M24 0L24 100','M24 0C92 -4 92 50 26 48C102 46 98 104 24 100'],C:['M82 20C62 -10 16 -6 16 50C16 106 62 110 82 80'],D:['M24 0L24 100','M24 0C104 0 104 100 24 100'],E:['M26 0L26 100','M26 0L78 0','M26 50L70 50','M26 100L78 100'],F:['M28 0L28 100','M28 0L80 0','M28 50L70 50'],G:['M82 20C62 -10 14 -6 14 50C14 108 66 112 82 78','M56 58L84 58','M84 58L84 100'],H:['M20 0L20 100','M80 0L80 100','M20 50L80 50'],I:['M50 0L50 100','M26 0L74 0','M26 100L74 100'],J:['M58 0L58 74C58 106 22 106 20 76','M34 0L82 0'],K:['M24 0L24 100','M78 0L26 52L80 100'],L:['M28 0L28 100','M28 100L78 100'],M:['M14 0L14 100','M14 0L50 66L86 0','M86 0L86 100'],N:['M20 0L20 100','M20 0L80 100','M80 0L80 100'],O:['M54 0C2 -2 2 102 50 100C98 102 98 -2 54 0'],P:['M26 0L26 100','M26 0C96 -4 96 58 26 54'],Q:['M54 0C2 -2 2 102 50 100C98 102 98 -2 54 0','M58 70L88 108'],R:['M26 0L26 100','M26 0C94 -4 94 56 26 52','M42 53L80 100'],S:['M78 16C62 -8 22 -4 22 24C22 46 50 48 50 50','M50 50C82 56 84 74 76 86C62 106 28 104 20 82'],T:['M50 0L50 100','M18 0L82 0'],U:['M20 0L20 62C20 112 80 112 80 62L80 0'],V:['M16 0L50 100','M84 0L50 100'],W:['M6 0L28 100L50 0','M50 0L72 100L94 0'],X:['M18 0L82 100','M82 0L18 100'],Y:['M18 0L50 50','M82 0L36 100'],Z:['M20 0L80 0','M80 0L20 100','M20 100L80 100']};
