import asyncio,subprocess,sys
from playwright.async_api import async_playwright
# step.py WxH ms sub:level:step …   shows single steps
async def main():
    W,H=map(int,sys.argv[1].split('x'));srv=subprocess.Popen(['python3','-m','http.server','8161','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);import cv2,numpy as np;I=[];er=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium',args=['--autoplay-policy=no-user-gesture-required']);
        for a in sys.argv[3:]:
            u,l,i=a.split(':');pg=await b.new_page(viewport=dict(width=W,height=H));pg.on('pageerror',lambda e:er.append(str(e)));await pg.goto('http://localhost:8161/');await pg.wait_for_selector('.portal');await pg.mouse.click(5,5)
            await pg.evaluate(f"useSubject('{u}');S.name='Asha';S.all=true;G.seen={{0:1}};window.enterClass=async()=>{{}};window.intro=async()=>{{}};window.greet=async()=>{{}};map();setTimeout(()=>{{const l=LEVELS[{int(l)-1}];l.steps=l.steps.slice({i});play(l)}},300);0")
            await pg.wait_for_timeout(int(sys.argv[2]));await pg.screenshot(path='/tmp/h.png');I.append(cv2.resize(cv2.imread('/tmp/h.png'),None,fx=480/H,fy=480/H,interpolation=cv2.INTER_AREA));await pg.close()
        await b.close()
    srv.kill();n=4
    while len(I)%n:I.append(I[0]*0)
    cv2.imwrite('/tmp/st.jpg',np.vstack([np.hstack(I[i:i+n]) for i in range(0,len(I),n)]));print(er[:4])
asyncio.run(main())
