'use strict';
/* ═════════ Zooli rewards: treasure chests, sticker album, Zooli Coins and the store ═════════
   Stars say how well a lesson went. Coins are for spending. Stickers are for keeping.
   Everything is saved with the rest of the child's progress (S in core.js). */

/* ── what there is to win ── */
const TH={en:[['Animals',['elephant','Splashy the elephant'],['tiger','Tara the tiger cub'],['peacock','Mayura the peacock']],
 ['Dinosaurs',['dinoegg','Egg baby dino'],['longneck','Blue long neck'],['tricera','Three-horn']],
 ['Space',['rocket','Zoom rocket'],['planet','Sleepy planet'],['astropup','Space puppy']],
 ['Fruits and veggies',['mango','Happy mango'],['melon','Giggly watermelon'],['carrots','Carrot friends']],
 ['Vehicles',['auto','Auto rickshaw'],['train','Chhuk-chhuk engine'],['airballoon','Rainbow balloon']],
 ['Magic',['unicorn','Baby unicorn'],['dragon','Love dragon'],['fairy','Firefly fairy']],
 ['Nature',['rainbow','Smiling rainbow'],['snowman','Cosy snowman'],['sunflower','Laughing sunflower']],
 ['Learning',['pencil','Pencil wizard'],['book','Story book'],['globe','Clever globe']]],
kn:[['ದಸರಾ',['n_ele','ದಸರಾ ಆನೆ'],['n_drum','ಡೋಲು'],['n_palace','ಅರಮನೆ']],['ಬೊಂಬೆಗಳು',['n_horse','ಮರದ ಕುದುರೆ'],['n_doll','ಕುಣಿಯುವ ಬೊಂಬೆ'],['n_top','ಬುಗುರಿ']],
 ['ತಿಂಡಿ',['n_dosa','ದೋಸೆ'],['n_idli','ಇಡ್ಲಿ'],['n_pak','ಮೈಸೂರು ಪಾಕ್']],['ಪ್ರಾಣಿ, ಪಕ್ಷಿ, ಹೂವು',['n_tiger','ಹುಲಿ ಮರಿ'],['n_hornbill','ಮಂಗಟ್ಟೆ ಹಕ್ಕಿ'],['n_lotus','ತಾವರೆ']],
 ['ಹಣ್ಣು, ಗರಿ',['n_coco','ಎಳನೀರು'],['n_jack','ಹಲಸಿನ ಹಣ್ಣು'],['n_feather','ನವಿಲು ಗರಿ']],['ಕಲೆ',['n_veena','ವೀಣೆ'],['n_rangoli','ರಂಗೋಲಿ'],['n_chariot','ಕಲ್ಲಿನ ರಥ']],
 ['ಕರಾವಳಿ',['n_light','ದೀಪಸ್ತಂಭ'],['n_boat','ದೋಣಿ'],['n_star','ನಕ್ಷತ್ರದ ಸಿಂಹ']],['ಪುಟ್ಟ ಸಿಂಹ',['n_kite','ಗಾಳಿಪಟದ ಸಿಂಹ'],['n_read','ಓದುವ ಸಿಂಹ'],['n_king','ಸಿಂಹ ರಾಜ']]]};
let THEMES,STK,SNAME;const stk=i=>`r/k_${i}.webp`;

const SHOP=[
 {k:'hat',i:'party',items:[['party',20],['garland',25],['explorer',30],['wizard',40],['crown',0],['peta',0]]},
 {k:'neck',i:'bow',items:[['bow',20],['scarf',25],['medal',35]]},
 {k:'bg',i:'room_sea',items:[['tree',-1],['sea',60],['moon',60]]},
 {k:'deco',i:'lamp',items:[['plant',15],['balloons',15],['rug',20],['lamp',25],['beanbag',25],['shelf',30],['lanterns',30],['toytrain',35]]},
 {k:'move',i:'move',items:[['jump',-1],['spin',20],['dance',30],['magic',40]]}];
const LABEL={hat:'Hats',neck:'Pretty things',bg:'Magic rooms',deco:'Room toys',move:'Tricks',party:'Party hat',garland:'Flower garland',explorer:'Explorer hat',wizard:'Wizard hat',crown:'Golden crown',peta:'Mysuru turban',bow:'Bow tie',scarf:'Rainbow scarf',medal:'Star medal',tree:'Treehouse',sea:'Under the sea',moon:'On the moon',plant:'Smiling plant',balloons:'Balloons',rug:'Rug',lamp:'Star lamp',beanbag:'Beanbag',shelf:'Bookshelf',lanterns:'Lanterns',toytrain:'Toy train',jump:'Jump',spin:'Spin',dance:'Dance',magic:'Magic'};
const itemPic=(k,i)=>k=='bg'?`<img class="rm" src="r/room_${i}_s.webp" alt="">`:k=='move'?`<img class="mv mv-${i}" src="r/f_${S.buddy}.webp" alt="">`:`<img src="r/${i}.webp" alt="">`;

/* ── saved with the progress ── */
const K0=()=>({stars:{},seq:{},paid:{},best:{},claim:{},seen:{},rep:{},album:[],fresh:[]}),R0=()=>({coins:0,paid:{},best:{},claim:{},album:[],fresh:[],own:[],wear:{},room:{bg:'tree',deco:[]},move:'jump',day:'',rep:{},seen:{}});
const rewardsReset=()=>{Object.assign(S,R0(),{k:K0()});G=KN()?S.k:S};
for(const [k,v] of Object.entries(R0()))if(S[k]==null)S[k]=v;

/* ── treasures: every chapter (world) on the path ends with a chest. A long chapter has one more on the way, so nobody waits
   longer than seven lessons. The last chapter ends with the golden chest ── */
const ENDK={en:[5,8,13,17,21,25,31,36,43,49,52,56],kn:[7,12,16,21,26,33,41,47,53,58,64,71,79,85]};let ENDS,LASTC;
/* everything that changes when another subject is opened */
function useSubject(id){SUB=id;G=id=='kn'?S.k:S;D.worlds=D.subj[id];LEVELS=D.worlds.flatMap(w=>w.levels);ENDS=ENDK[id];LASTC=ENDS.length;THEMES=TH[id];STK=THEMES.flatMap(t=>t.slice(1).map(s=>s[0]));SNAME=Object.fromEntries(THEMES.flatMap(t=>t.slice(1)));document.documentElement.dataset.sub=id}
const chapOf=n=>ENDS.findIndex(e=>n<=e)+1,chapLevels=c=>{const a=(ENDS[c-2]||0)+1;return[...Array(ENDS[c-1]-a+1)].map((_,i)=>a+i)};
const chapDone=c=>chapLevels(c).filter(n=>G.stars[n]>0).length,chapFull=c=>chapDone(c)==chapLevels(c).length,chestReady=c=>chapFull(c)&&!G.claim[c];
/* the chest a child has to open before the next lesson (0 = none) */
const chestGate=n=>{const c=ENDS.indexOf(n-1)+1;return c&&!G.stars[n]&&G.stars[n-1]>0&&chestReady(c)?c:0};

/* ── coins: only real, finished lessons pay ── */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
/* returns the list of what was earned, so the celebration can show each one */
function earn(n,stars){const e=[];
  if(!G.paid[n]){G.paid[n]=1;e.push(['coin',10])}
  else if(G.rep.d!=today()||!(G.rep.n||[]).includes(n)){if(G.rep.d!=today())G.rep={d:today(),n:[]};G.rep.n.push(n);e.push(['coin',2])}
  if(stars==3&&!G.best[n]){G.best[n]=1;e.push(['star',5])}
  if(S.day!=today()){S.day=today();e.push(['sun',5])}
  const w=D.worlds.find(w=>w.levels.some(l=>l.n==n));if(w&&w.levels.every(l=>G.stars[l.n])&&!G.paid['w'+w.levels[0].n]){G.paid['w'+w.levels[0].n]=1;e.push(['world',20])}
  S.coins+=e.reduce((a,x)=>a+x[1],0);save();return e}
/* lessons finished before coins existed are paid once */
function rewardsBoot(){useSubject('en');let c=0;for(const n in G.stars)if(G.stars[n]&&!G.paid[n]){G.paid[n]=1;S.coins+=10;if(G.stars[n]==3)G.best[n]=1;c++}if(c)save()}

/* ── sounds ── */
Object.assign(sfx,{coin(){tone(988,0,.09,.09,'triangle');tone(1319,.07,.28,.1,'triangle')},shake(p=1){for(let i=0;i<4;i++)tone(150+Math.random()*60,i*.07,.08,.12*p,'triangle')},
 rise(){for(let i=0;i<18;i++)tone(260*Math.pow(1.075,i),i*.075,.14,.035+i*.003,'triangle')},open(){tone(90,0,.5,.3,'sine',45);[523,659,784,1047,1319,1568,2093].forEach((f,i)=>tone(f,.05+i*.07,.9,.1));for(let i=0;i<14;i++)tone(1500+Math.random()*1800,.3+i*.07,.35,.025)},
 bell(){[660,1322,1980,2650].forEach((f,i)=>tone(f,0,1.3-i*.2,.16/(i+1)));setTimeout(()=>[660,1322,1980].forEach((f,i)=>tone(f,0,1.1-i*.2,.12/(i+1))),420)},bell2(){for(let k=0;k<2;k++)for(let i=0;i<7;i++){tone(2093,k*.5+i*.045,.09,.07,'triangle');tone(3136,k*.5+i*.045,.09,.04)}},coins(){for(let i=0;i<16;i++)tone(2400+Math.random()*2600,i*.055+Math.random()*.03,.16,.045,'triangle')},
 whoosh(){tone(300,0,.4,.07,'sine',1500)},stick(){tone(240,0,.09,.2,'sine',120);tone(1568,.08,.4,.08);tone(2093,.16,.5,.07)}});

/* ── small helpers ── */
const count=(el,a,b,ms=700)=>{if(RM||a==b){el.textContent=b;return}const t=performance.now(),f=()=>{const k=Math.min(1,(performance.now()-t)/ms);el.textContent=Math.round(a+(b-a)*k);k<1&&el.isConnected?requestAnimationFrame(f):el.textContent=b};f()};
const mid=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,r.width]};
/* a picture flies in an arc from one place to another */
const flyTo=(src,a,b,o={})=>new Promise(ok=>{const i=h('img','flyer');i.src=src;const w=o.w||60;i.style.width=w+'px';i.style.left=a[0]-w/2+'px';i.style.top=a[1]-w/2+'px';document.body.append(i);const dx=b[0]-a[0],dy=b[1]-a[1];
  i.animate([{transform:'none',opacity:1},{transform:`translate(${dx*.45+(o.sx||0)}px,${dy*.35-90}px) scale(1.12) rotate(${o.sx>0?20:-20}deg)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(${o.k||.5})`,opacity:.95}],{duration:RM?1:o.ms||800,delay:o.d||0,easing:'ease-in-out',fill:'backwards'}).onfinish=()=>{i.remove();ok()}});
async function coinRain(from,to,n,chip){const k=Math.min(10,Math.max(4,Math.round(n/3)));await Promise.all([...Array(k)].map((_,i)=>flyTo('r/coin.webp',from,to,{d:i*70,sx:(i%2?1:-1)*(20+i*7),w:46}).then(()=>{sfx.coin();chip&&bump(chip)})))}
const bump=e=>e.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:220});

/* the friend in the round frame wears the chosen hat everywhere */
const hatOn=m=>{if(S.wear.hat){m.classList.add('hatted');m.insertAdjacentHTML('beforeend',`<img class="mhat h-${S.wear.hat}" src="r/${S.wear.hat}.webp" alt="">`)}return m};

/* ── reward bar: stars, coins (opens the store), stickers (opens the album) ── */
function rewardChips(go){const f=document.createDocumentFragment(),total=Object.values(G.stars).reduce((a,b)=>a+b,0);
  const st=h('span','st',`<img src="s/star.webp" alt="Stars"><b>${total}</b>`);
  const c=h('button','st coins',`<img src="r/coin.webp" alt=""><b>${S.coins}</b>`);c.setAttribute('aria-label',`Zooli Store. ${S.coins} coins`);c.onclick=()=>{sfx.coin();go('store')};
  const a=h('button','st alb'+(G.fresh.length?' new':''),`<img src="r/album.webp" alt=""><b>${G.album.length}/${STK.length}</b>`);a.setAttribute('aria-label',`Sticker album. ${G.album.length} of ${STK.length} stickers`);a.onclick=()=>{sfx.magic();go('album')};
  f.append(st,c,a);return f}

/* ── the chest on the path ── */
function chestNode(c,go){const full=chapFull(c),got=!!G.claim[c],gold=c==LASTC,k=chapDone(c),need=chapLevels(c).length;
  const b=h('button','chest '+(got?'got':full?'ready':'shut')+(gold?' gold':''),`<span class="ray"></span><img src="r/${gold?'gold':'chest'}${got?'_open':''}.webp" alt="">${got?'<em class="tk">'+IC.tick+'</em>':gold?'':'<span class="pips">'+[...Array(need)].map((_,i)=>`<i class="${i<k?'on':''}"></i>`).join('')+'</span>'}`);
  b.setAttribute('aria-label',got?'Treasure opened':full?'Treasure chest. Tap to open':`Treasure chest. ${k} of ${need} lessons done`);
  b.onclick=()=>{if(got){sfx.pop();go('album')}else if(full){sfx.ok();burstAt(b,40);setTimeout(()=>chest(c),320)}else{sfx.no();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');say('r_lock',{cap:1})}};return b}

/* what is inside: decided and saved in the same moment, so it can never be claimed twice or lost */
function claimChest(c){if(!chestReady(c))return null;const gold=c==LASTC,left=shuf(STK.filter(s=>!G.album.includes(s))),n=gold?left.length:Math.min(2,KN()?Math.ceil(left.length/(LASTC-c+1)):left.length),hat=KN()?'peta':'crown';
  const take=left.slice(0,n),coins=gold?60:20+5*(c%3);G.claim[c]={s:take,c:coins};G.album.push(...take);G.fresh.push(...take);S.coins+=coins;if(gold&&!S.own.includes(hat))S.own.push(hat);save();return{stickers:take,coins,crown:gold&&hat}}

/* ── opening a treasure chest ── */
async function chest(c){const s=screen('chest-s'),live=()=>scr==s,gold=c==LASTC,before={c:S.coins,a:G.album.length},wi=Math.max(0,D.worlds.findIndex(w=>w.levels.some(l=>l.n==chapLevels(c).at(-1)))),pic=gold?'gold':'chest';
  s.style.setProperty('--art',`url(i/${D.worlds[wi].bg}.jpg)`);s.innerHTML='<i class="sky"></i><i class="rays"></i><i class="beam"></i>';
  const bar=h('div','hud mini');bar.append(rewardChips(()=>{}));bar.querySelectorAll('button').forEach(b=>b.disabled=true);
  const stage=h('div','stage'),box=h('button','bigchest',`<img class="a" src="r/${pic}.webp" alt=""><img class="b" src="r/${pic}_open.webp" alt="">`);box.setAttribute('aria-label','Open the treasure chest');const ol=ollie('ochest');
  stage.append(box);s.append(bar,stage,ol);const chipC=$('.coins',bar),chipA=$('.alb',bar);
  for(let i=0;i<14;i++){const g=h('i','glim');g.style.cssText=`left:${(i*37)%100}%;top:${(i*53)%88}%;animation-delay:${(i%7)*.37}s`;s.append(g)}
  await wait(500);if(!live())return;say(gold?'r_gold':'r_tap',{cap:1});
  await new Promise(ok=>{let n=0;box.onclick=async()=>{if(n++)return;hush();s.classList.add('going');sfx.rise();sfx.shake(.6);setTimeout(()=>sfx.shake(1),500);setTimeout(()=>sfx.shake(1.3),950);await wait(RM?200:1500);ok()}});if(!live())return;
  const got=claimChest(c);if(!got){map();return}
  s.classList.remove('going');s.classList.add('opened');box.disabled=true;sfx.open();const [x,y]=mid(box);burst(x,y,70,1.7);setTimeout(()=>live()&&burst(x,y-60,60,1.4),260);ol.set('clap',2600);await wait(1300);
  /* one surprise at a time */
  let a=before.a,first=true;
  for(const id of got.stickers){if(!live())return;const card=h('button','prize',`<span class="halo"></span><img src="${stk(id)}" alt=""><b>${SNAME[id]}</b>`);card.setAttribute('aria-label',SNAME[id]+'. Tap to keep');stage.append(card);sfx.whoosh();await wait(RM?50:900);if(!live())return;
    card.classList.add('show');sfx.stick();const m=mid(card);burst(m[0],m[1],46,1.3);let tapped;const tap=new Promise(r=>{card.onclick=()=>{tapped=1;r()}});if(first||got.stickers.length<3)say(first?'r_stk':'yes3',{cap:first?1:0});first=false;await Promise.race([tap,wait(got.stickers.length>3?2200:4200)]);if(!live())return;
    const p=mid($('img',card));card.remove();sfx.whoosh();await flyTo(stk(id),p,mid(chipA),{w:p[2],k:.14,ms:750});if(!live())return;sfx.stick();bump(chipA);$('b',chipA).textContent=`${++a}/${STK.length}`;burstAt(chipA,14,.6);await wait(250)}
  if(got.crown&&live()){const card=h('button','prize show',`<span class="halo"></span><img src="r/${got.crown}.webp" alt=""><b>${KN()?'ಮೈಸೂರು ಪೇಟ':'Golden crown'}</b>`);stage.append(card);sfx.win();const m=mid(card);burst(m[0],m[1],80,1.7);await Promise.race([new Promise(r=>card.onclick=r),wait(4200)]);card.remove()}
  if(!live())return;const cp=h('div','prize coinp show',`<span class="halo"></span><img src="r/coins.webp" alt=""><b>+0</b>`);stage.append(cp);sfx.coin();count($('b',cp),0,got.coins,900);$('b',cp).classList.add('plus');say('r_coin',{cap:1});await wait(2300);if(!live())return;
  const m=mid(cp);cp.classList.add('off');count($('b',chipC),before.c,before.c+got.coins,1000);await coinRain(m,mid(chipC),got.coins,chipC);if(!live())return;cp.remove();
  const row=h('div','rw chestgo'),nx=h('button','btn go',IC.next);nx.setAttribute('aria-label','Next');nx.onclick=()=>{sfx.tap();map('c'+c)};const al=rnd('back','Sticker album',()=>{sfx.magic();album(()=>map('c'+c))});al.innerHTML='<img src="r/album.webp" alt="">';row.append(al,nx);s.append(row);sfx.magic()}

/* ── the sticker album ── */
function album(back){const s=screen('album-s'),live=()=>scr==s;const goBack=back||(()=>map());s.innerHTML='<i class="sky"></i>';
  const top=h('div','top'),bar=h('div','alprog',`<img src="r/album.webp" alt=""><span class="bar"><i style="width:${G.album.length/STK.length*100}%"></i></span><b>${G.album.length}/${STK.length}</b>`);top.append(rnd('back','Back to the path',()=>{sfx.tap();goBack()}),bar);
  const bk=h('div','abook'),nameOf=Object.fromEntries(THEMES.flatMap(t=>t.slice(1)));
  /* the first page holds every sticker the child has won, the newest first; the themed sets with their gaps come after it */
  const mine=[...G.album].reverse();[...(mine.length?[[KN()?'ನನ್ನ ಚಿತ್ರಗಳು':'My stickers',...mine.map(i=>[i,nameOf[i]])]]:[]),...THEMES].forEach(([nm,...L],q)=>{const own=mine.length&&!q,p=h('section','apage t'+q+(own?' mine':''),`<h3>${nm}</h3>`),r=h('div','aslots');L.forEach(([id,name])=>{const has=G.album.includes(id),nw=own&&G.fresh.includes(id),b=h('button','slot'+(has?' has':'')+(nw?' new':''),`<img src="${stk(id)}" alt="">${has?'':'<em>?</em>'}`);b.setAttribute('aria-label',has?name:'A hidden sticker');
      b.onclick=()=>{if(!has){sfx.no();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');say('r_hid',{cap:1});return}
        hush();sfx.stick();const z=h('button','zoom',`<span class="halo"></span><img src="${stk(id)}" alt=""><b>${name}</b>`);z.setAttribute('aria-label',name+'. Tap to close');z.onclick=()=>{sfx.pop();z.remove()};s.append(z);const m=mid($('img',z));burst(innerWidth/2,innerHeight*.45,40,1.2)};
      r.append(b)});p.append(r);bk.append(p)});
  s.append(top,bk);const news=G.fresh.length;G.fresh=[];save();
  setTimeout(()=>{if(!live())return;const e=$('.slot.new',s);if(e){e.scrollIntoView({block:'center',behavior:'smooth'});s.querySelectorAll('.slot.new').forEach((x,i)=>setTimeout(()=>{if(live()){burstAt(x,18,.7);sfx.stick()}},500+i*420))}},200);
  setTimeout(()=>live()&&say('r_alb',{cap:1}),news?1500:350)}

/* ── the Zooli Store, with the friend's own room to dress up ── */
const DECO={rug:[50,84,46],lamp:[88,62,13],plant:[12,68,14],shelf:[20,49,21],balloons:[78,34,14],beanbag:[75,78,22],lanterns:[50,11,58],toytrain:[20,90,24]};
function room(try_){const w={...S.wear},d=[...S.room.deco];let bg=S.room.bg,mv=S.move;if(try_){const [k,i]=try_;if(k=='hat'||k=='neck')w[k]=i;else if(k=='bg')bg=i;else if(k=='deco'){if(!d.includes(i))d.push(i)}else mv=i}
  const r=h('div','room');r.style.backgroundImage=`url(r/room_${bg}.webp)`;const order=['lanterns','shelf','balloons','lamp','rug','plant','beanbag','toytrain'];
  order.filter(i=>d.includes(i)).forEach(i=>{const [x,y,z]=DECO[i],e=h('img','deco d-'+i+(try_&&try_[1]==i?' tryon':''));e.src=`r/${i}.webp`;e.alt='';e.style.cssText=`left:${x}%;top:${y}%;width:${z}%;z-index:${i=='rug'||i=='lanterns'?1:y>72?5:2}`;r.append(e)});
  const f=h('button','friend f-'+S.buddy,`<span class="body"><img class="fb" src="r/f_${S.buddy}.webp" alt="">${w.neck?`<img class="wn n-${w.neck}" src="r/${w.neck}.webp" alt="">`:''}${w.hat?`<img class="wh h-${w.hat}" src="r/${w.hat}.webp" alt="">`:''}</span>`);f.setAttribute('aria-label','Your friend. Tap for a trick');
  const act=()=>{const b=$('.body',f);b.className='body';void b.offsetWidth;b.classList.add('do-'+mv);mv=='magic'?sfx.magic():mv=='dance'?[523,659,784,659,1047].forEach((q,i)=>tone(q,i*.17,.2,.1,'triangle')):sfx.pop();if(mv=='magic'){const m=mid(f);for(let i=0;i<5;i++)setTimeout(()=>f.isConnected&&burst(m[0]+(i-2)*46,m[1]-30,18,.8),i*130)}};
  f.onclick=act;r.append(f);r.act=act;return r}
function store(back){const s=screen('store-s'),live=()=>scr==s;let tab=0,pick=null;s.innerHTML='<i class="sky"></i>';
  const top=h('div','top'),chip=h('span','st coins big',`<img src="r/coin.webp" alt="Zooli Coins"><b>${S.coins}</b>`);top.append(rnd('back','Back to the path',()=>{sfx.tap();(back||(()=>map()))()}),h('span','shopsign','<img src="r/stall.webp" alt="">Zooli Store'),chip);
  const main=h('div','shop'),left=h('div','roomw'),right=h('div','shelfw'),tabs=h('div','tabs'),grid=h('div','goods'),buy=h('div','buyw');right.append(tabs,grid);left.append(buy);main.append(left,right);s.append(top,main);
  const owns=(i,p)=>p<0||S.own.includes(i),on=(k,i)=>k=='deco'?S.room.deco.includes(i):k=='bg'?S.room.bg==i:k=='move'?S.move==i:S.wear[k]==i;
  const show=()=>{const o=$('.room',left);const r=room(pick);o?o.replaceWith(r):left.prepend(r);return r};
  const set=(k,i)=>{if(k=='deco')S.room.deco=on(k,i)?S.room.deco.filter(x=>x!=i):[...S.room.deco,i];else if(k=='bg')S.room.bg=i;else if(k=='move')S.move=i;else S.wear[k]=on(k,i)?null:i;save()};
  const draw=()=>{const T=SHOP[tab];tabs.innerHTML='';SHOP.forEach((q,i)=>{const b=h('button',i==tab?'on':'',q.k=='move'?itemPic('move','jump'):`<img src="r/${q.i}${q.k=='bg'?'_s':''}.webp" alt="">`);b.setAttribute('aria-label',LABEL[q.k]);b.onclick=()=>{tab=i;pick=null;sfx.tap();draw();show()};tabs.append(b)});
    grid.innerHTML='';T.items.forEach(([i,p])=>{const own=owns(i,p),b=h('button','good'+(own?' own':'')+(own&&on(T.k,i)?' on':'')+(pick&&pick[1]==i?' pick':''),`<span>${itemPic(T.k,i)}</span>${own?`<em class="tk">${IC.tick}</em>`:p?`<em class="pr${p>S.coins?' far':''}"><img src="r/coin.webp" alt="">${p}</em>`:'<em class="pr"><img src="r/gold.webp" alt="Golden chest"></em>'}`);
      b.setAttribute('aria-label',`${LABEL[i]}. ${own?'Yours':p?p+' coins':'Hidden in the golden chest'}`);
      b.onclick=()=>{hush();if(own){set(T.k,i);pick=null;sfx.pop();draw();show().act();return}
        /* try it on first; the big coin button buys it */
        sfx.tap();pick=[T.k,i,p];draw();show().act()};grid.append(b)});
    buy.innerHTML='';if(pick&&pick[2]){const can=S.coins>=pick[2],b=h('button','buy'+(can?'':' far'),`<img src="r/coin.webp" alt=""><b>${pick[2]}</b>${can?IC.tick:''}`);b.setAttribute('aria-label',can?`Buy ${LABEL[pick[1]]} for ${pick[2]} coins`:'Not enough coins yet');b.onclick=()=>purchase(b);buy.append(b)}};
  const purchase=async b=>{const [k,i,p]=pick;if(S.coins<p){sfx.no();chip.animate([{transform:'translateX(0)'},{transform:'translateX(-9px)'},{transform:'translateX(9px)'},{transform:'translateX(0)'}],{duration:320});say('r_few',{cap:1});return}
    const c0=S.coins;S.coins-=p;S.own.push(i);pick=null;set(k,i);if(!on(k,i))set(k,i);b.disabled=true;count($('b',chip),c0,S.coins,700);await coinRain(mid(chip),mid(b),p);if(!live())return;draw();const r=show();sfx.win();const m=mid($('.friend',r));burst(m[0],m[1]-40,60,1.4);r.act();say('r_buy',{cap:1})};
  draw();show();setTimeout(()=>live()&&say('r_sto',{cap:1}),350)}

/* ── after a lesson: coins, and one more light on the chapter's chest ── */
async function winRewards(inn,n,list,live){const c=chapOf(n),k=chapDone(c),need=chapLevels(c).length,gold=c==LASTC,fresh=list.some(x=>x[0]=='coin'&&x[1]==10);
  const row=h('div','wrow'),co=h('div','wcoin',`<img src="r/coin.webp" alt=""><b>+0</b>`),ch=h('div','wchest'+(chestReady(c)?' ready':''),`<img src="r/${gold?'gold':'chest'}${G.claim[c]?'_open':''}.webp" alt=""><span class="pips">${[...Array(need)].map((_,i)=>`<i class="${i<k-(fresh?1:0)?'on':''}"></i>`).join('')}</span>`);
  row.append(co,ch);inn.insertBefore(row,$('.rw',inn));let sum=0;await wait(1000);
  for(const [t,v] of list){if(!live())return;sfx.coin();bump(co);count($('b',co),sum,sum+v,350);sum+=v;if(t!='coin'){const b=h('i','why',`<img src="${t=='star'?'s/star.webp':t=='sun'?'s/sun.webp':'s/flower.webp'}" alt="">+${v}`);co.append(b)}await wait(520)}
  $('b',co).textContent='+'+sum;if(!live())return;const p=ch.querySelectorAll('.pips i')[k-1];if(fresh&&p){p.classList.add('on','pop');sfx.stick();burstAt(p,14,.6)}if(chestReady(c)){sfx.magic();burstAt(ch,40)}}
