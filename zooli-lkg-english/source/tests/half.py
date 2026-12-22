import asyncio,subprocess
from playwright.async_api import async_playwright
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8138','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium')
        for mode in ('wait','tick'):
            for lv,st in ((2,2),(6,0),(36,0)):
                pg=await b.new_page(viewport=dict(width=390,height=844)); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200]))
                await pg.goto('http://localhost:8138/'); await pg.wait_for_selector('.node'); await pg.evaluate("([n,s])=>{S.name='A';const l=LEVELS[n-1],k={...l,steps:l.steps.slice(s,s+1)};D.worlds[0].levels.push(k);play(k)}",[lv,st]); await pg.wait_for_selector('canvas.cv'); await pg.wait_for_timeout(1500)
                r=await pg.locator('canvas.cv').bounding_box(); X=lambda f:r['x']+r['width']*f; Y=lambda f:r['y']+r['height']*f
                n=0
                # short strokes from the top until the tick shows up
                for i in range(60):
                    if await pg.query_selector('.st0>.nav') or await pg.query_selector('.win'): break
                    y=.08+i*.03; await pg.mouse.move(X(.1),Y(y)); await pg.mouse.down(); await pg.mouse.move(X(.9),Y(y),steps=14); await pg.mouse.up(); n+=1
                t='tick after %d strokes'%n if await pg.query_selector('.st0>.nav') else 'NO TICK'
                if mode=='tick': await pg.click('.st0>.nav')
                await pg.wait_for_timeout(9000); print(mode,'level',lv,t,'| finished:',await pg.evaluate("!!document.querySelector('.win')"),er); await pg.close()
        await b.close()
    srv.kill()
asyncio.run(main())
