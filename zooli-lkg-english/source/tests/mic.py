import asyncio,subprocess
from playwright.async_api import async_playwright
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8133','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); await asyncio.sleep(1)
    async with async_playwright() as p:
        for fl in (['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream'],[]):
            b=await p.chromium.launch(channel='chromium',args=['--autoplay-policy=no-user-gesture-required']+fl); pg=await b.new_page(viewport=dict(width=1366,height=768)); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200]))
            await pg.goto('http://localhost:8133/'); await pg.wait_for_selector('.node'); await pg.evaluate("()=>{wake();window.SAID=[];const o=say;say=(i,p)=>{SAID.push([].concat(i).join('+'));return o(i,p)};const l=LEVELS[39];D.worlds[5].levels.push(window.K={...l,steps:l.steps.slice(2)});play(K)}")
            await pg.wait_for_selector('.micb.ready',timeout=20000); await pg.click('.micb'); await pg.wait_for_timeout(1200); r=await pg.evaluate("!!document.querySelector('.micb.rec')"); await pg.wait_for_timeout(9500)
            print('mic' if fl else 'refused','recording shown',r,await pg.evaluate("[SAID.join(' '),!!document.querySelector('.micb'),document.querySelector('.speak .nav,.st0>.nav')?.className]"),er)
            await pg.click('.st0 .nav'); await pg.wait_for_timeout(2500); print(await pg.evaluate("document.querySelector('.sw')?.textContent")); await b.close()
    srv.kill()
asyncio.run(main())
