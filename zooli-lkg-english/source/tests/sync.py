import asyncio,subprocess,json,numpy as np
from playwright.async_api import async_playwright
IDS=['path','gift','name']
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8135','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium',args=['--autoplay-policy=no-user-gesture-required']); pg=await b.new_page(viewport=dict(width=1366,height=768)); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('response',lambda r:er.append(r.url) if r.status>=400 else 0)
        await pg.goto('http://localhost:8135/'); await pg.wait_for_selector('.node'); await pg.evaluate("()=>{wake();play(LEVELS[1])}"); await pg.wait_for_timeout(7000)
        res=[]
        for k in IDS+[None]:
            sid=k or await pg.evaluate("D.letters.B.a")
            r=await pg.evaluate("""async id=>{const G=[],o=document.querySelector('.oplay');let go=1,s0=null;const cs=AC.createBufferSource.bind(AC);AC.createBufferSource=()=>{const s=cs(),st=s.start.bind(s);s.start=()=>{s0=AC.currentTime;st()};return s};
              const f=()=>{if(!go)return;if(s0!=null)G.push([AC.currentTime-s0,+o.dataset.beak||0]);requestAnimationFrame(f)};requestAnimationFrame(f);await say(id);go=0;AC.createBufferSource=cs;return{G,lat:AC.outputLatency,base:AC.baseLatency,end:+o.dataset.beak}}""",sid)
            subprocess.run(['ffmpeg','-v','error','-y','-i',f'v2/a_new/{sid}.en.mp3','-ac','1','-ar','16000','-f','f32le','/tmp/a.raw']); a=np.fromfile('/tmp/a.raw','float32'); n=160; e=np.sqrt((a[:len(a)//n*n].reshape(-1,n)**2).mean(1)); e=np.convolve(e,np.ones(5)/5,'same')
            G=np.array(r['G']); t=np.arange(0,len(e))*.01; y=np.interp(t,G[:,0],G[:,1]); best=max((np.corrcoef(np.roll(y,-L)[20:-20],np.sqrt(e)[20:-20])[0,1],L*10) for L in range(-20,21))
            sil=e<e.max()*.04; print(sid,'frames',len(G),'latency',round(r['lat'] or 0,3),round(r['base'],3),'best match',round(best[0],2),'at lag ms',best[1],'| beak in silence',round(float((y[sil]>.5).mean()),2),'| shapes used',sorted(set(G[:,1].astype(int).tolist())),'closed after',r['end'])
        # pictures while speaking
        asyncio.ensure_future(pg.evaluate("say('gift')")); fs=[]
        for i in range(16):
            await pg.wait_for_timeout(70); f=f'/tmp/k{i}.png'; await pg.locator('.oplay').screenshot(path=f); fs.append(f)
        import cv2; T=[cv2.resize(cv2.imread(f),(230,300)) for f in fs]; cv2.imwrite('v2/x.jpg',np.vstack([np.hstack(T[:8]),np.hstack(T[8:])])); print('errors',er); await b.close()
    srv.kill()
asyncio.run(main())
