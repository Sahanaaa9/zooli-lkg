"""Plays every lesson from start to finish with a real mouse or finger, in a real browser.

  node serve.mjs            (in another window)
  pip install playwright
  python tests/play.py [lesson ...] [--size 1280x720] [--touch] [--wrong] [--shots folder] [--chrome path]

The player looks only at what the activity itself offers as its next hint, then really taps, drags, traces, writes or rubs there.
--wrong also gives wrong answers, and scribbles, on purpose first. Exit code 1 if a lesson does not finish or the page reports an error.
"""
import argparse, asyncio, json, math, pathlib, sys, time
from playwright.async_api import async_playwright

ALL = ['counting', 'letter-a', 'kannada-a',
       'listen', 'memory', 'sort', 'zoo-animals', 'move-count']
LOOK = """() => {
  const p = document.getElementById('classroom').player, s = p?.stage; if (!s) return null;
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height]; };
  const out = { step: p.at, done: p.at >= p.lesson.steps.length, asked: s.asked || '' };
  const ok = e => e && e.isConnected && !e.classList.contains('gone');
  const rub = s.el.querySelector('.it:not(.gone) .rub'), tr = s.el.querySelector('.it:not(.gone) .trace');
  if (rub && rub.onpointerdown) return { ...out, kind: 'rub', at: mid(rub) };
  if (tr && tr.onpointerdown) { const g = tr.querySelectorAll('path[stroke-dashoffset]'), q = g[g.length - 1], n = q.getTotalLength(), m = tr.getScreenCTM(), pts = [];
    for (let i = 0; i <= 60; i++) { const a = q.getPointAtLength(n * i / 60), b = new DOMPoint(a.x, a.y).matrixTransform(m); pts.push([b.x, b.y]); } return { ...out, kind: 'trace', pts }; }
  const sl = s.el.querySelector('.it:not(.gone).slate');
  if (sl && sl.querySelector('canvas').onpointerdown) { const h = s.helper && s.helper(); if (!h) return { ...out, kind: 'wait' }; const r = sl.querySelector('canvas').getBoundingClientRect();
    return { ...out, kind: 'write', strokes: sl.pattern.d.map(d => { const q = document.createElementNS('http://www.w3.org/2000/svg', 'path'); q.setAttribute('d', d); const n = q.getTotalLength(); return Array.from({ length: 41 }, (_, i) => { const a = q.getPointAtLength(n * i / 40); return [r.left + r.width * (.16 + a.x * .0065 + Math.sin(i / 4) * .008), r.top + r.height * (.14 + a.y * .0072)]; }); }) }; }
  const h = s.helper && s.helper(); if (!h) return { ...out, kind: 'wait' };
  const [a, b] = [].concat(h); if (!ok(a)) return { ...out, kind: 'wait' };
  const hit = document.elementFromPoint(...mid(a).slice(0, 2)), free = !!hit && (a === hit || a.contains(hit) || hit.closest('.it') === a || a.tagName === 'line');
  const bowl = a.classList.contains('bowl') && a.style.touchAction === 'none';
  const wrong = [...s.el.querySelectorAll('button.it')].filter(e => e !== a && ok(e) && !e.classList.contains('dim') && e.onclick && !e.matches('.go, .playbtn') && !(s.asked === 'find' && e.dataset.l === 'A')).map(mid);
  const other = b && [...s.el.querySelectorAll('button.it')].find(e => e !== a && e !== b && ok(e) && !e.classList.contains('drag') && !e.dataset.full && e.getBoundingClientRect().width > 20 && e.style.visibility !== 'hidden');
  const r = mid(a);
  return { ...out, kind: bowl ? 'stir' : b ? 'drag' : 'tap', at: r, to: b && mid(b), other: other && mid(other), free, wrong, label: a.getAttribute('aria-label'), off: r[0] < 0 || r[1] < 0 || r[0] > innerWidth || r[1] > innerHeight };
}"""


async def play(b, lesson, o):
    W, H = map(int, o.size.split('x'))
    c = await b.new_context(viewport={'width': W, 'height': H}, has_touch=o.touch)
    pg = await c.new_page(); errors, notes = [], []
    pg.on('pageerror', lambda e: errors.append(str(e))); pg.on('response', lambda r: r.status > 399 and errors.append(f'{r.status} {r.url}'))
    pg.on('console', lambda m: m.type == 'error' and errors.append(m.text))
    if o.talk:      # writes down every line that is spoken, what is on the screen then, and whether something cut it short
        await pg.add_init_script("window.TALK = []")
        async def spy(r):
            t = await (await r.fetch()).text()
            t = t.replace("export async function speak(id, text, names) {", "export async function speak(id, text, names) { const q = { id, t: performance.now() / 1000, step: document.getElementById('classroom').player?.at, cap: document.querySelector('.cap')?.textContent || '' }; window.TALK.push(q); const v = await speak0(id, text, names, q); q.end = performance.now() / 1000; q.whole = v; return v; }\nasync function speak0(id, text, names, q) {", 1).replace("ms = buf.duration * 1000 + 60;", "ms = buf.duration * 1000 + 60; q.len = buf.duration;", 1)
            await r.fulfill(body=t, content_type='text/javascript')
        await pg.route('**/js/audio.js*', spy)
    await pg.goto(f'{o.url}/?lesson={lesson}&fresh' + (f'&step={o.step}' if o.step else ''))
    cdp = await c.new_cdp_session(pg)

    async def finger(pts, gap=8):
        if o.touch:
            for i, (x, y) in enumerate(pts):
                await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove' if i else 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}); await pg.wait_for_timeout(gap)
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        else:
            await pg.mouse.move(*pts[0]); await pg.mouse.down()
            for x, y in pts[1:]:
                await pg.mouse.move(x, y); await pg.wait_for_timeout(gap)
            await pg.mouse.up()

    async def tap(x, y): await (pg.touchscreen.tap(x, y) if o.touch else pg.mouse.click(x, y))
    t0 = last = time.time(); step = -1; turn = 0; kinds = {}; missed = set()
    asked = ''
    while True:
        s = await pg.evaluate(LOOK)
        if s and s['asked'] != asked: asked = s['asked']; last = time.time()
        if s and s['step'] != step:
            print(f'  {lesson} {s["step"]} at {time.time() - t0:.0f}s', flush=True); step = s['step']; last = time.time()
            if s['done'] or o.step and step >= o.step: break
        if time.time() - last > (80 if o.step else 150):
            errors.append(f'stuck in activity {step + 1}: {s}'); break
        k = s and s['kind']
        if not s or k == 'wait': await pg.wait_for_timeout(150); continue
        if o.pace: await pg.wait_for_timeout(o.pace)
        turn += 1; kinds[k] = kinds.get(k, 0) + 1
        if o.shots: await pg.wait_for_timeout(700); await pg.screenshot(path=f'{o.shots}/{lesson}-{W}-{step + 1}-{turn:03d}.jpg', type='jpeg', quality=70)
        if k in ('tap', 'drag'):
            if s.get('off'): notes.append(f'activity {step + 1}: {s["label"]} is off the screen')
            if not s['free']: notes.append(f'activity {step + 1}: {s["label"]} is covered at {s["at"][:2]}')
            if o.wrong and s['wrong'] and (step, s['asked']) not in missed:
                missed.add((step, s['asked']))
                for w in s['wrong'][:2]: await tap(*w[:2]); await pg.wait_for_timeout(500)
                await pg.wait_for_timeout(300); continue
            if o.wrong and s.get('other') and turn % 3 == 0:
                (x, y), (u, v) = s['at'][:2], s['other'][:2]; await finger([(x + (u - x) * i / 12, y + (v - y) * i / 12) for i in range(13)], 14); await pg.wait_for_timeout(700); continue
        if k == 'tap': await tap(*s['at'][:2])
        elif k == 'drag':
            (x, y), (u, v) = s['at'][:2], s['to'][:2]; await finger([(x + (u - x) * i / 12, y + (v - y) * i / 12) for i in range(13)], 14)
        elif k == 'write':
            if o.wrong and (step, s['asked']) not in missed:          # a scribble first
                missed.add((step, s['asked'])); p = s['strokes'][0]; x, y = p[0]; await finger([(x + i * 4, y + (i % 2) * 14) for i in range(30)], 8); await pg.wait_for_timeout(3600)
            else:
                for p in s['strokes']: await finger(p, 8); await pg.wait_for_timeout(200)
        elif k == 'trace': await finger(s['pts'], 10)
        elif k == 'stir':
            x, y, w, h = s['at']; await finger([(x + math.cos(i / 4) * w * .3, y + math.sin(i / 4) * h * .2) for i in range(90)], 6)
        elif k == 'rub':
            x, y, w, h = s['at']; n = 13; await finger([(x - w * .47 + w * .94 * (i if j % 2 == 0 else 14 - i) / 14, y - h * .47 + h * .94 * j / n) for j in range(n + 1) for i in range(15)], 3)
        await pg.wait_for_timeout(450)
    await pg.wait_for_timeout(900)
    if o.talk: json.dump(await pg.evaluate('TALK'), open(f'{o.talk}/{lesson}.json', 'w'))
    if o.step: await c.close(); print('FAIL' if errors else 'ok  ', lesson, 'activity', o.step, o.size, f'{time.time() - t0:.0f}s {kinds}', *dict.fromkeys(errors), *sorted(set(notes)), sep='\n     '); return not errors
    saved = await pg.evaluate("JSON.parse(localStorage.getItem('zooli.classroom.v1')).lessons")
    if not saved.get(lesson, {}).get('done'): errors.append('completion was not saved')
    await pg.wait_for_timeout(2500)
    if o.shots: await pg.screenshot(path=f'{o.shots}/{lesson}-{W}-end.jpg', type='jpeg', quality=70)
    await c.close()
    print(f'{"FAIL" if errors else "ok"}   {lesson} {o.size} {time.time() - t0:.0f}s, saved {saved.get(lesson)}, {kinds}', *dict.fromkeys(errors), *sorted(set(notes)), sep='\n     ')
    return not errors


async def main():
    a = argparse.ArgumentParser(); a.add_argument('lessons', nargs='*'); a.add_argument('--size', default='1280x720'); a.add_argument('--touch', action='store_true'); a.add_argument('--wrong', action='store_true')
    a.add_argument('--step', type=int, help='play one activity only'); a.add_argument('--shots'); a.add_argument('--talk', help='folder for a list of what was spoken when'); a.add_argument('--pace', type=int, default=0, help='milliseconds to wait before each touch'); a.add_argument('--chrome'); a.add_argument('--url', default='http://localhost:8095'); o = a.parse_args()
    if o.shots: pathlib.Path(o.shots).mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=o.chrome)
        good = await asyncio.gather(*[play(b, l, o) for l in o.lessons or ALL]); await b.close()
    sys.exit(0 if all(good) else 1)

asyncio.run(main())
