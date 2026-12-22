import asyncio,subprocess,sys,cv2,numpy as np
from playwright.async_api import async_playwright
W,H=map(int,sys.argv[1].split('x'))
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8136','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium'); pg=await b.new_page(viewport=dict(width=W,height=H)); await pg.goto('http://localhost:8136/'); await pg.wait_for_selector('.node')
        await pg.evaluate("()=>{for(let i=1;i<57;i++)S.stars[i]=3;map()}"); await pg.wait_for_timeout(1200)
        await pg.add_style_tag(content='.omap,.hud,.top,#cap,.walker{display:none!important}')
        R=await pg.evaluate("D.worlds.map(w=>[w.top,w.bot])"); T=[]
        for a,z in R:
            hh=int(z-a); await pg.set_viewport_size(dict(width=W,height=hh)); await pg.evaluate("y=>document.querySelector('#map').scrollTo({top:y,behavior:'instant'})",a); await pg.wait_for_timeout(250); await pg.screenshot(path='/tmp/m.png'); T.append(cv2.imread('/tmp/m.png'))
        await b.close(); k=int(sys.argv[2]) if len(sys.argv)>2 else 4; z=1900/k/W; T=[cv2.resize(t,None,fx=z,fy=z,interpolation=cv2.INTER_AREA) for t in T]; h=max(t.shape[0] for t in T); T=[cv2.copyMakeBorder(t,0,h-t.shape[0],0,0,cv2.BORDER_CONSTANT) for t in T]
        while len(T)%k:T.append(T[0]*0)
        cv2.imwrite('v2/x.jpg',np.vstack([np.hstack(T[i:i+k]) for i in range(0,len(T),k)]))
    srv.kill()
asyncio.run(main())
