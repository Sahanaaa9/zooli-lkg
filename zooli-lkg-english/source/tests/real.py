import asyncio,subprocess,time
from playwright.async_api import async_playwright
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8134','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium'); pg=await b.new_page(viewport=dict(width=1366,height=768)); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('response',lambda r:er.append(f'{r.status} {r.url[-40:]}') if r.status>=400 else 0)
        await pg.add_init_script("if(!localStorage.zooli1)localStorage.zooli1=JSON.stringify({stars:{1:3,2:3,3:3,4:2,5:3,6:3,7:3,8:3,9:3}})")
        await pg.goto('http://localhost:8134/'); await pg.wait_for_selector('.node.now'); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{window.TL=[];const o=say,t0=performance.now();say=async(i,p)=>{const s=performance.now(),r=await o(i,p);TL.push([Math.round((s-t0)/100)/10,Math.round((performance.now()-s)/100)/10,[].concat(i).join(),r]);return r}}")
        r=await pg.locator('.node.now').bounding_box(); await pg.mouse.click(r['x']+40,r['y']+40); t=time.time()
        while time.time()-t<75:
            await pg.wait_for_timeout(300)
            if await pg.query_selector('.win .btn.go'): break
            pts=await pg.evaluate("()=>{const s=document.querySelector('.play-s svg.tr');if(!s||!s.onpointerdown)return null;const c=[...s.querySelectorAll('path[fill=none]')].at(-1),m=s.getScreenCTM(),N=c.getTotalLength(),o=[];for(let i=0;i<=20;i++){const p=c.getPointAtLength(N*i/20),q=new DOMPoint(p.x,p.y).matrixTransform(m);o.push([q.x,q.y])}return o}")
            if pts:
                await pg.mouse.move(*pts[0]); await pg.mouse.down()
                for q in pts: await pg.mouse.move(*q,steps=2)
                await pg.mouse.up(); continue
            d=await pg.evaluate("()=>{const e=[...document.querySelectorAll('.chip:not(.gone)')][0];if(!e)return null;const it=e.getAttribute('aria-label'),to={carrot:0,banana:1,bone:2,bamboo:3}[it],c=x=>{const r=x.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};return[c(e),c(document.querySelectorAll('.home')[to])]}")
            if d:
                await pg.mouse.move(*d[0]); await pg.mouse.down(); await pg.mouse.move(*d[1],steps=8); await pg.mouse.up(); await pg.wait_for_timeout(900)
        await pg.wait_for_timeout(2600); print('stars',await pg.evaluate("S.stars[10]")); await pg.click('.win .btn.go'); await pg.wait_for_timeout(3500); print('now level',await pg.evaluate("document.querySelector('.node.now').innerText"),'errors',er)
        for x in await pg.evaluate('TL'): print(x)
        await b.close()
    srv.kill()
asyncio.run(main())
