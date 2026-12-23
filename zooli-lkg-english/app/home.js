/* ═════════ home: the Tree of Knowledge ═════════
   The painting is i/home.jpg, 2112 × 1184. Every place on it is given in those pixels.
   A new subject moves into one more house: give it one more line here. */
const HW=2112,HH=1184,SUBJECTS=[
 {id:'en',name:'English',c:'#2478ff',d:'#1249ad',at:[748,597]},
 {id:'kn',name:'ಕನ್ನಡ',c:'#e2231a',d:'#97110b',at:[1385,603]}];
const HIC={note:'<svg viewBox="0 0 24 24"><path d="M9 4.200 20 2v13.200a3.300 3.300 0 1 1-2.400-3.200V7.200L11.400 8.500v9.700A3.300 3.300 0 1 1 9 15z"/></svg>',book:'<svg viewBox="0 0 24 24"><path d="M2 5c3.500-1.300 6.800-1 9.200 1v14C8.800 18.200 5.500 18 2 19zM22 5c-3.500-1.300-6.800-1-9.200 1v14c2.400-1.800 5.700-2 9.200-1z"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"/></svg>'};
const RIB=(t,id)=>`<svg class="rib" viewBox="0 0 300 104" aria-hidden="true"><path d="M6 34L56 28V84L6 92L24 62Z" fill="var(--d)"/><path d="M294 34L244 28V84L294 92L276 62Z" fill="var(--d)"/><path d="M34 20Q150 -6 266 20V82Q150 56 34 82Z" fill="var(--c)" stroke="#fff" stroke-width="5"/><path id="rb${id}" d="M34 66Q150 40 266 66" fill="none"/><text text-anchor="middle" fill="#fff" font-size="40" font-weight="800"><textPath href="#rb${id}" startOffset="50%">${t}</textPath></text></svg>`;
/* rhymes and stories already taught in the lessons, free to enjoy again and again. [subject, lesson] */
const SHELF={rhymes:[['en',54],['kn',8],['en',23],['kn',27],['en',3],['kn',59],['en',12],['kn',66],['en',39],['kn',75]],stories:[['kn',17],['en',26],['kn',2],['en',4],['kn',35],['en',16],['kn',40],['en',37],['en',52]]};
const shelfItem=([sub,n])=>{const l=D.subj[sub].flatMap(w=>w.levels).find(l=>l.n==n),st=l.steps.find(s=>s.k=='chant')||l.steps.find(s=>s.k=='watch');return{sub,l,st,im:st.k=='watch'?`st/${st.pages[0].im}.webp`:null}};
const playItem=(o,back)=>{useSubject(o.sub);play(o.l,{steps:[o.st],back})};
const cover=o=>o.im?`<img src="${o.im}" alt="">`:`<span class="lt3">${o.st.w.slice(0,3).map(x=>`<i>${o.l.n==39?x.t[0]:x.t[0]}</i>`).join('')}</span>`;
/* today, as a day number in the child's own time zone: the gift opens once for each new day and never for an old one */
const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const allStars=()=>[S.stars,S.k.stars].reduce((a,o)=>a+Object.values(o).reduce((x,y)=>x+y,0),0);

function tree(back){useSubject('en');const s=screen('tree-s'),live=()=>scr==s;let busy=0,flies=[];document.documentElement.dataset.sub='';
  const stage=h('div','tstage'),im=h('i','tpic'),cv=h('canvas','tfly');stage.append(im,h('div','trays'),h('b','tsign',HIC.star));s.append(stage,cv);
  const put=(b,x,y)=>{b.style.left=x/HW*100+'%';b.style.top=y/HH*100+'%';stage.append(b);return b};
  const P=SUBJECTS.map(q=>{const b=h('button','portal p-'+q.id,`<i class="pr"></i><span class="hmk"><span class="oarch" style="background-image:url(${CO[q.id].poster})"></span>${RIB(q.name,q.id)}</span>`);b.style.cssText=`--c:${q.c};--d:${q.d}`;b.setAttribute('aria-label',q.id=='en'?'English World with Ollie':'Kannada World with Kesari. ಕನ್ನಡ ಲೋಕ');b.onclick=()=>choose(q,b);return put(b,...q.at)});
  /* rhymes and stories: a singing gramophone and a storybook with a castle in it, one below the other in the top left corner */
  const side=h('div','side');s.append(side);
  const place=(cls,img,t,go)=>{const b=h('button','place '+cls,`<img src="i/${img}.webp" alt="">${cls=='rhy'?`<i class="nt">${HIC.note}</i><i class="nt">${HIC.note}</i><i class="nt">${HIC.note}</i>`:'<i class="tw"></i><i class="tw"></i><i class="tw"></i>'}${RIB(t,cls)}`);b.setAttribute('aria-label',t);b.onclick=()=>{if(busy)return;sfx.magic();burstAt(b,24,.9);go()};side.append(b)};
  place('rhy','h_gramo','Rhymes',()=>shelf('rhymes'));place('sto','h_storybook','Stories',()=>shelf('stories'));
  const fresh=()=>dayNo()>(S.giftN??-1),gb=h('button','gift'+(fresh()?' new':''),'<i class="gl"></i><img src="i/h_gift.webp" alt="">'+'<i class="tw"></i>'.repeat(4));gb.setAttribute('aria-label',fresh()?'Today’s surprise. Tap to open':'Today’s rhyme');gb.onclick=()=>busy||openGift();s.append(gb);
  /* the top: the friend with stars and coins, the welcome, and the grown-ups' button */
  const hud=h('div','hud hhud');const bd=h('button','bdy');bd.setAttribute('aria-label','Your friend’s room');bd.append(hatOn(med(S.buddy)));bd.onclick=()=>{sfx.pop();store(()=>tree('en'))};const st=h('span','st',`<img src="s/star.webp" alt="Stars"><b>${allStars()}</b>`),co=h('button','st coins',`<img src="r/coin.webp" alt=""><b>${S.coins}</b>`);co.setAttribute('aria-label',`Zooli Store. ${S.coins} coins`);co.onclick=()=>{sfx.coin();store(()=>tree('en'))};hud.append(bd,st,co);
  const gear=rnd('gear',t('grown')+'. '+t('hold'),()=>{});gear.classList.add('gear');gear.title=t('hold');let ht;gear.onpointerdown=()=>{gear.classList.add('hold');ht=setTimeout(()=>{gear.classList.remove('hold');hush();grown(s,()=>tree('en'))},1300)};gear.onpointerup=gear.onpointerleave=()=>{clearTimeout(ht);gear.classList.remove('hold')};gear.onkeydown=e=>{if(e.key=='Enter')grown(s,()=>tree('en'))};
  const top=h('div','top htop');/* browsers keep a page silent until the first tap, so this button shows whether the music is really on */
  const mb=rnd('spk','Music',()=>{S.music=mb.classList.contains('off');save();duck(false);mu();sfx.pop()}),mu=()=>{const off=!AC||!S.music;mb.classList.toggle('off',off);mb.setAttribute('aria-pressed',!off)};mb.classList.add('mbtn');mu();s.addEventListener('click',()=>setTimeout(mu,60));
  top.append(hud,h('span','sp'),mb,gear);const hi=h('button','hi'),sign=h('div','tname','<b>Zooli</b>');sign.append(hi);s.append(top,sign);
  const hiText=()=>{hi.innerHTML='<img src="s/wave.webp" alt=""><span></span>';$('span',hi).textContent=S.name?`Hello, ${S.name}!`:'What is your name?'};hiText();hi.onclick=()=>{sfx.tap();nameBox()};

  const lay=()=>{const W=innerWidth,H=innerHeight,k=Math.max(H/HH,W/HW,0),z=W/k<960?W/960:k,w=HW*z,hh=HH*z,gap=H-hh;stage.style.cssText=`width:${w}px;height:${hh}px;left:${Math.max(W-w,Math.min(0,W/2-w*.5045))}px;top:${gap>0?gap:gap*.35}px`;s.classList.toggle('gap',gap>4);s.style.setProperty('--z',z);const D0=Math.max(30,58*z);P.forEach(b=>b.style.width=b.style.height=D0+'px');
    const q=Math.min(devicePixelRatio||1,1.5);cv.width=W*q;cv.height=H*q;cv.k=q;flies=[...Array(RM?0:30)].map((_,i)=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.2,a:Math.random()*6.3,v:.15+Math.random()*.4,c:['#ffe9a0','#fff','#ffc0dd','#fff3c0'][i%4]}))};lay();onSize=lay;
  const g=cv.getContext('2d');(function fly(){if(!live())return;const k=cv.k,w=cv.width/k,hh=cv.height/k;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,hh);for(const f of flies){f.a+=.012;f.y-=f.v;f.x+=Math.sin(f.a)*.35;if(f.y<-8){f.y=hh+6;f.x=Math.random()*w}const t=.35+.65*Math.abs(Math.sin(f.a*1.7));g.fillStyle=f.c;g.globalAlpha=t*.28;g.beginPath();g.arc(f.x,f.y,f.r*3.4,0,7);g.fill();g.globalAlpha=t;g.beginPath();g.arc(f.x,f.y,f.r,0,7);g.fill()}requestAnimationFrame(fly)})();

  /* a happy hello from Ollie: "Yay! Hello, Asha! Let's sing and play!", with a cheer, confetti and Ollie jumping at her door.
     Coming back from a lesson or a shelf she only says the hello */
  Object.assign(D.txt,{T_yay:{en:'Yay!'},T_hey:{en:'Hello!'},T_play:{en:'Let’s sing and play!'}});
  const hello=async()=>{const k=S.name&&await nameKey();if(!live()||busy)return;const id=k?k.slice(0,-3):'T_hey';if(k)D.txt[id]={en:`Hello, ${S.name}!`};hi.classList.remove('wv');void hi.offsetWidth;hi.classList.add('wv');
    if(back)return say(id);sfx.tada();burstAt(sign,60,1.5);const o=P[0];o.classList.add('joy');setTimeout(()=>o.classList.remove('joy'),3600);await wait(420);if(live()&&!busy)await say(['T_yay',id,'T_play'])};
  if(AC)setTimeout(hello,500);else firstTouch=()=>hello();
  if(back)s.classList.add('from');

  function box(cls){const m=h('div','modal hbox '+cls),d=h('div'),x=rnd('x','Close',()=>{sfx.tap();hush();close()});const close=()=>{m.remove();busy=0};d.append(x);m.append(d);m.onclick=e=>{if(e.target==m)x.onclick()};s.append(m);busy=1;return{m,d,close}}
  function nameBox(){const {d,close}=box('nbox'),f=h('form','nameq'),i=h('input'),b=h('button','btn go',IC.tick);i.type='text';i.maxLength=12;i.autocomplete='off';i.placeholder='Name';i.value=S.name;i.setAttribute('aria-label','Name');b.type='submit';b.setAttribute('aria-label','Done');f.append(i,b);d.append(h('h2','','What is your name?'),f);say('name');i.focus();f.onsubmit=e=>{e.preventDefault();const n=i.value.trim();if(!n){sfx.no();i.focus();return}S.name=n;save();close();hiText();sfx.win();burstAt(hi,40,1);hello()}}
  /* once a day: ten coins, and a rhyme to enjoy. The coins are saved in the same moment the box opens */
  async function openGift(){const n=dayNo(),first=fresh(),o=shelfItem(SHELF.rhymes[n%SHELF.rhymes.length]);busy=1;hush();
    if(first){const c0=S.coins;S.giftN=n;S.coins+=10;save();gb.classList.remove('new');gb.classList.add('go');sfx.rise();sfx.shake(.7);await wait(RM?60:900);if(!live())return;gb.classList.add('open');sfx.open();burstAt(gb,80,1.6);say('r_day',{cap:1});await coinRain(mid(gb),mid(co),10,co);if(!live())return;count($('b',co),c0,S.coins,500);await wait(1500);if(!live())return}
    else{gb.classList.add('open');sfx.magic();burstAt(gb,20,.8)}
    const {d}=box('gbox');const c=h('button','scard '+o.sub,`<span class="scv">${cover(o)}<em>${IC.play}</em></span><b>${o.l.title}</b>`);c.setAttribute('aria-label','Play '+o.l.title);c.onclick=()=>{sfx.tap();hush();playItem(o,()=>tree('en'))};d.append(h('h2','','Today’s rhyme'),c)}

  async function choose(q,b){if(busy)return;busy=1;firstTouch=null;const v={x:q.at[0]/HW*100,y:q.at[1]/HH*100};hush();sfx.ok();sfx.rise();burstAt($('.oarch',b),40,1.2);s.classList.add('chosen','c-'+q.id);b.classList.add('me');
    /* the camera climbs to the house while its companion comes out */
    const [ox,oy]=mid(b),Z=RM?1:2.8,base={x:innerWidth/2-ox,y:innerHeight*.5-oy,s:Z};stage.style.transformOrigin=`${v.x}% ${v.y}%`;stage.style.transform=`translate(${base.x}px,${base.y}px) scale(${Z})`;await wait(RM?100:1250);if(!live())return;const [bx,by]=mid(b);
    const fr=ollie('otree',q.id);fr.classList.add('t-'+q.id);s.append(fr);const r=fr.getBoundingClientRect();if(!RM)fr.animate([{transform:`translate(${bx-r.left-r.width/2}px,${by-r.top-r.height/2}px) scale(.12) rotate(${q.id=='en'?-14:14}deg)`,opacity:.2},{transform:'translate(0,-3%) scale(1.06)',opacity:1,offset:.75},{transform:'none'}],{duration:850,easing:'cubic-bezier(.3,.8,.3,1)'});sfx.tada();burst(innerWidth/2,innerHeight*.4,50,1.3);
    let go;const skip=new Promise(r=>go=r);setTimeout(()=>{s.onclick=()=>go()},700);
    /* the world's paintings are fetched while the companion speaks, so it is there when the door opens */
    const pre=Promise.all((q.id=='kn'?['k1s.jpg','k1p.webp','k1.jpg']:['w1.jpg','w1s.jpg']).map(u=>{const x=new Image();x.src='i/'+u;return x.decode().catch(()=>{})}));
    await wait(500);if(!live())return;await Promise.race([say(q.id=='kn'?'K_welcome':'T_en',{cap:1}),skip]);if(!live())return;hush();fr.classList.add('bye');await Promise.race([pre,wait(4000)]);if(!live())return;
    sfx.whoosh();sfx.magic();useSubject(q.id);S.sub=q.id;save();s.keep=1;flying=RM?300:1750;s.onclick=null;const R=b.getBoundingClientRect(),cx=R.left+R.width/2,cy=R.top+R.height/2,r0=R.width*.46;
    if(KN()&&!G.seen[0]&&!Object.keys(G.stars).length)newWorld(0,()=>map(),1);else map();flying=0;through(s,stage,scr,cx,cy,r0,v,base)}}

/* a shelf of rhymes or stories: tap a picture to enjoy it. No stars and no coins, so it is only for joy */
function shelf(kind){const s=screen('shelf-s '+kind),rh=kind=='rhymes';document.documentElement.dataset.sub='';const top=h('div','top');top.append(rnd('back','Back to the tree',()=>{sfx.magic();tree('en')}),h('h1','shead',`${HIC[rh?'note':'book']}<span>${rh?'Rhymes · ಹಾಡುಗಳು':'Stories · ಕಥೆಗಳು'}</span>`));const g=h('div','sgrid');
  SHELF[kind].map(shelfItem).forEach((o,i)=>{const b=h('button','scard '+o.sub,`<span class="scv">${cover(o)}<em>${IC.play}</em></span><b>${o.l.title}</b>`);b.style.setProperty('--i',i);b.setAttribute('aria-label',o.l.title);b.onclick=()=>{sfx.tap();playItem(o,()=>shelf(kind))};g.append(b)});s.append(top,g)}
