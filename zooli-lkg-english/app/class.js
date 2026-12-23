/* ═════════ the magic classroom: how a lesson opens, and how the blackboard teaches ═════════ */
/* gold dust. One canvas; every speck is a small bright dot that fades */
function dust(cv){const g=cv.getContext('2d'),P=[];let k=1,W=0,H=0,on=1,tick=null;const lay=()=>{k=Math.min(devicePixelRatio||1,1.5);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*k;cv.height=H*k};lay();
  const dot=[['255,214,110','255,246,205'],['120,196,255','226,244,255']].map(([a,b])=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),q=x.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,`rgba(${b},1)`);q.addColorStop(.22,`rgba(${a},.85)`);q.addColorStop(1,`rgba(${a},0)`);x.fillStyle=q;x.fillRect(0,0,32,32);return c});
  const D={get w(){return W},get h(){return H},lay,add(x,y,vx=0,vy=0,r=5,life=900,c=0,o=0){if(P.length<900)P.push({x,y,vx,vy,r,life,t:0,c,o})},each(f){tick=f},stop(){on=0},burst(x,y,n=60,v=3.4){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=v*(.25+Math.random());D.add(x,y,Math.cos(a)*s,Math.sin(a)*s-.4,3+Math.random()*7,700+Math.random()*700,i%4==3?1:0)}}};
  let last=0;(function f(now){if(!on||!cv.isConnected)return;const dt=Math.min(40,now-last||16);last=now;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';tick&&tick(now,dt);
    for(let i=P.length;i--;){const p=P[i];p.t+=dt;if(p.t>=p.life){P[i]=P[P.length-1];P.pop();continue}const u=dt/16;p.x+=p.vx*u;p.y+=p.vy*u;p.vx*=.975;p.vy=p.vy*.975+.012*u;const a=1-p.t/p.life;g.globalAlpha=a*(p.o||.95);const r=p.r*(.6+.4*a);g.drawImage(dot[p.c],p.x-r,p.y-r,r*2,r*2)}g.globalAlpha=1;requestAnimationFrame(f)})(0);D.g=g;D.dot=dot;return D}

/* a glowing shape made of light that turns slowly in the air, with sparks circling it. `x` is a letter or word; without it only the sparks are drawn */
function holo(el,x){const cv=h('canvas','holo');el.classList.add('holod');el.append(cv);if(RM)return null;const D=dust(cv);let pts=[];
  const shape=async()=>{if(!x)return;await document.fonts.load('800 160px "Baloo Tamma 2"',x).catch(()=>{});const S0=220,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true}),f='800 160px "Baloo 2","Baloo Tamma 2"';g.font=f;const w=Math.ceil(g.measureText(x).width)+20;c.width=w;c.height=S0;g.font=f;g.textBaseline='alphabetic';g.fillText(x,10,158);const d=g.getImageData(0,0,w,S0).data,at=(i,j)=>i>=0&&j>=0&&i<w&&j<S0&&d[(j*w+i)*4+3]>120,E=[];let a=1e9,b=0,l=1e9,r=0;for(let j=0;j<S0;j+=2)for(let i=0;i<w;i+=2)if(at(i,j)){a=Math.min(a,j);b=Math.max(b,j);l=Math.min(l,i);r=Math.max(r,i);if(!(at(i-3,j)&&at(i+3,j)&&at(i,j-3)&&at(i,j+3)))E.push([i,j])}
    const n=Math.min(420,E.length);pts=shuf(E).slice(0,n).map(([i,j])=>({x:(i-(l+r)/2)/(b-a||1),y:(j-(a+b)/2)/(b-a||1),p:Math.random()*6.28}))};shape();
  /* sit exactly on the printed letter */
  const T=()=>{const t=el.querySelector('b');if(!t||!x)return null;const q=document.createRange();q.selectNodeContents(t);const r=q.getBoundingClientRect(),o=cv.getBoundingClientRect(),z=parseFloat(getComputedStyle(t).fontSize)/160;return{x:r.left+r.width/2-o.left,y:r.top+r.height/2-o.top,z}};let sc=null,n=0,boom=0;
  D.each((now,dt)=>{if(n++%50==0){sc=T();if(Math.abs(cv.clientWidth-D.w)>2||Math.abs(cv.clientHeight-D.h)>2)D.lay()}const w=D.w,H=D.h,cx=w/2,cy=H/2,R=Math.min(w,H)*.44;
    for(let i=0;i<3;i++){const a=now*.0011+i*2.09,e=.34;if(Math.random()<.55)D.add(cx+Math.cos(a)*R,cy+Math.sin(a+i)*R*e+Math.sin(a*.7+i)*R*.35,0,-.1,3+Math.random()*3,700,i==1?1:0,.8)}
    if(Math.random()<.16&&pts.length&&el._box){const p=pts[Math.random()*pts.length|0];D.add(el._box.x+p.x*el._box.h,el._box.y+p.y*el._box.h,(Math.random()-.5)*.5,-.4-Math.random()*.5,3+Math.random()*3,900,0)}
    if(sc&&pts.length){const h0=sc.z*112;el._box={x:sc.x,y:sc.y,h:h0}}});
  D.pop=()=>{const r=Math.min(D.w,D.h);for(let i=0;i<70;i++){const a=i/70*6.283*2,q=r*(.12+.3*i/70);D.add(D.w/2+Math.cos(a)*q,D.h/2+Math.sin(a)*q*.8,-Math.sin(a)*3,Math.cos(a)*2.4,4+Math.random()*6,900+i*8,i%3==2?1:0)}};return D}

/* walking down the corridor and through the doors into the classroom. A tap moves on */
async function enterClass(s,live){if(RM)return;const f=h('div','cfilm'),v=h('video');v.src='v/class.mp4';v.poster='i/class0.jpg';v.muted=v.playsInline=true;v.playbackRate=1.1;f.append(v);s.classList.add('incls');s.append(f);let end;const over=new Promise(r=>end=r);f.onclick=()=>end();v.onended=()=>end();v.onerror=()=>end();sfx.whoosh();
  v.play().catch(()=>end());const slow=setTimeout(()=>v.currentTime<.05&&end(),2500);await Promise.race([over,wait(6000)]);clearTimeout(slow);if(!live())return;f.classList.add('go');s.classList.remove('incls');setTimeout(()=>f.remove(),650)}

/* the blackboard: golden magic writes the lesson's name, the frame lights up and the lesson's pictures rise out of the light */
async function intro(l,st,c){const id=(KN()?'J_':'i_')+l.n;if(!D.txt[id])return;const s=st.closest('.play-s'),ol=$('.oplay',s),P=preview(l),b=h('div','cboard n'+P.length),pl=h('div','cplate'),wr=h('div','cwr'),ti=h('h2','ctitle'),cv=h('canvas','cdust'),n=h('button','btn go nav',IC.next);n.setAttribute('aria-label','Start the lesson');
  const row=h('div','chs',P.map((p,i)=>`<i style="--i:${i}" class="${p[0]=='#'?'lt':p[0]=='='?'lt wd':/^s[tc]:/.test(M[p]||p)?'ph':''}"><span>${p[0]=='~'?`<svg viewBox="-12 -12 124 124" fill="none" stroke="#ffe08a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="${p.slice(1)}"/></svg>`:pic(p)}</span></i>`).join(''));ti.textContent=l.title;wr.append(ti,row);b.append(pl,wr,cv,n);
  st.innerHTML='';s.append(b);const box={};
  const lay=()=>{const W=innerWidth,H=innerHeight,cover=Math.max(W/1344,H/768),k=Math.min(cover*1.62,Math.max(cover,W*.93/556)),top=Math.min(0,Math.max(H-768*k,H*.1-178*k)),left=Math.min(0,Math.max(W-1344*k,W/2-708*k));pl.style.cssText=`width:${1344*k}px;height:${768*k}px;left:${left}px;top:${top}px`;box.x=Math.max(10,left+446*k);box.y=top+190*k;box.w=Math.min(W-10,left+970*k)-box.x;box.h=250*k;wr.style.cssText=`left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`;Q.lay()};
  const Q=dust(cv);lay();const old=onSize;onSize=lay;let end;const skip=new Promise(r=>end=r);n.onclick=b.onclick=()=>{sfx.tap();hush();end(1)};
  /* light runs round the board's frame once the name is written */
  let run=0;Q.each(now=>{if(!run)return;const w=box.w+16,q=box.h+16,L=2*(w+q);for(let i=0;i<4;i++){let d=(now*.42+L*i/4)%L,x,y;if(d<w)x=d,y=0;else if((d-=w)<q)x=w,y=d;else if((d-=q)<w)x=w-d,y=q;else x=0,y=q-(d-w);Q.add(box.x-8+x,box.y-8+y,(Math.random()-.5)*.9,(Math.random()-.5)*.9,4+Math.random()*6,900,i==2?1:0)}});
  /* the teacher steps up beside the board */
  s.classList.add('teach');if(!RM)ol.animate([{transform:'translateY(40%) scale(.6)',opacity:0},{transform:'translateY(-4%) scale(1.04)',opacity:1,offset:.7},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,.8,.3,1)'});
  const go=async()=>{await wait(RM?0:420);if(!c.live())return;const r=c.ask(id);b.classList.add('write');sfx.magic();
    if(!RM){const T=1000,t0=performance.now();await new Promise(ok=>{(function f(now){if(!b.isConnected)return ok();const u=Math.min(1,Math.max(0,(now-t0)/T)),R=ti.getBoundingClientRect(),x=R.left+R.width*u,y=R.top+R.height*(.5+.26*Math.sin(u*26));ti.style.setProperty('--w',u*108-4+'%');for(let i=0;i<4;i++)Q.add(x,y,(Math.random()-.7)*1.8,(Math.random()-.4)*1.6,4+Math.random()*7,650+Math.random()*500,0);u<1?requestAnimationFrame(f):ok()})(t0)})}ti.style.setProperty('--w','110%');if(!c.live())return;
    run=1;b.classList.add('lit');Q.burst(box.x+box.w/2,box.y+box.h*.5,110,6);sfx.tada();[...row.children].forEach((e,i)=>setTimeout(()=>{if(!e.isConnected||!c.live())return;e.classList.add('in');sfx.boing(i);const R=e.getBoundingClientRect();Q.burst(R.left+R.width/2,R.top+R.height/2,26,2.6)},i*190));c.clap();
    await r;await wait(450)};
  await Promise.race([go(),skip]);onSize=old;if(!c.live())return;run=0;
  /* into the board: it opens up and becomes the lesson */
  s.classList.remove('teach');if(!RM){sfx.whoosh();b.classList.add('off');Q.burst(box.x+box.w/2,box.y+box.h*.5,70,7);await wait(420)}Q.stop();b.remove()}
