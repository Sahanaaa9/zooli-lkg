import asyncio,subprocess
from playwright.async_api import async_playwright
async def main():
    srv=subprocess.Popen(['python3','-m','http.server','8171','-d','v2/app'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1);er=[];I=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chromium',args=['--autoplay-policy=no-user-gesture-required']);pg=await b.new_page(viewport=dict(width=750,height=715));pg.on('pageerror',lambda e:er.append(str(e)));pg.on('response',lambda r:r.status==404 and er.append(r.url));await pg.goto('http://localhost:8171/');await pg.wait_for_selector('.gift')
        async def sh():await pg.wait_for_timeout(250);await pg.screenshot(path='/tmp/h.png');I.append('/tmp/f%d.png'%len(I));import shutil;shutil.copy('/tmp/h.png',I[-1])
        await pg.wait_for_timeout(900);print(await pg.inner_text('.hi'));await pg.click('.hi');await pg.fill('.nameq input','Asha');await sh();await pg.click('.nameq .btn');await pg.wait_for_timeout(700);print(await pg.inner_text('.hi'))
        await pg.click('.gift',force=True);await pg.wait_for_timeout(1700);await sh();await pg.wait_for_selector('.gbox .scard',timeout=15000);await pg.wait_for_timeout(500);await sh();print('coins',await pg.evaluate("[S.coins,S.giftN]"));await pg.click('.gbox .rnd')
        await pg.click('.gift',force=True);await pg.wait_for_selector('.gbox .scard');print('again',await pg.evaluate("S.coins"));await pg.click('.gbox .scard');await pg.wait_for_timeout(3500);await sh();print('stars before',await pg.evaluate("JSON.stringify([S.stars,S.k.stars])"));await pg.click('.play-s .top .rnd');await pg.wait_for_selector('.gift')
        await pg.wait_for_timeout(700);await pg.click('.place.sto');await pg.wait_for_timeout(1300);await sh();await pg.click('.scard >> nth=1');await pg.wait_for_timeout(2500);await sh()
        for _ in range(12):
            if await pg.query_selector('.shelf-s'):break
            n=await pg.query_selector('.st0 .nav:not(.l)')
            if n:await n.click(force=True)
            await pg.wait_for_timeout(700)
        await pg.wait_for_selector('.shelf-s',timeout=9000);print('story ended → shelf; stars',await pg.evaluate("JSON.stringify([S.stars,S.k.stars,S.coins])"))
        await pg.wait_for_timeout(700);await pg.click('.shelf-s .top .rnd');await pg.wait_for_selector('.gift');await pg.wait_for_timeout(700);await pg.click('.place.rhy');await pg.wait_for_timeout(1200);await sh();await pg.click('.shelf-s .top .rnd');await pg.wait_for_timeout(900)
        await pg.click('.bdy');await pg.wait_for_selector('.store-s');await pg.wait_for_timeout(500);await pg.click('.store-s .top .rnd');await pg.wait_for_selector('.gift');await pg.wait_for_timeout(700)
        x=await (await pg.query_selector('.gear')).bounding_box();await pg.mouse.move(x['x']+20,x['y']+20);await pg.mouse.down();await pg.wait_for_timeout(1600);await pg.mouse.up();await pg.wait_for_selector('#c');await sh();await pg.click('#c');await pg.wait_for_selector('.gift');print('screens',await pg.evaluate("document.querySelectorAll('.screen').length"))
        await b.close()
    srv.kill();print('ERR',er);import cv2,numpy as np
    I=[cv2.resize(cv2.imread(i),(503,480),interpolation=cv2.INTER_AREA) for i in I]
    while len(I)%4:I.append(I[0]*0)
    cv2.imwrite('/tmp/fl.jpg',np.vstack([np.hstack(I[i:i+4]) for i in range(0,len(I),4)]))
asyncio.run(main())
