"""Records the narration packs in assets/voice/.

The words and the feelings are in tools/voice-script.txt.
English: Kokoro (open model, Apache 2.0). One storyteller with several feelings, and a voice for every character;
each sentence of a line is spoken with its own feeling, and the pieces are joined.
Kannada: copied from recordings already in the main app.

  pip install sherpa-onnx numpy
  python tools/make-voice.py <folder of kokoro-multi-lang-v1_0> [pack or pack.line ...]

The model: github.com/k2-fsa/sherpa-onnx/releases, tag tts-models. Needs node and ffmpeg.
Change a line in tools/voice-script.txt, run this again, and the new sound is in place.
"""
import base64, json, pathlib, re, subprocess, sys, tempfile
import numpy as np, sherpa_onnx

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/voice'
MODEL = pathlib.Path(sys.argv[1])
ONLY = {a.split('.')[0] for a in sys.argv[2:]}
LINES = {a for a in sys.argv[2:] if '.' in a}      # e.g. shared.yes2: record this line only, keep the rest
HEART, BELLA, JESSICA, NICOLE = 3, 2, 4, 6
# The storyteller has one voice and five feelings. Each: (its sound, whose melody, how lively, speed).
# Livelier than 1.35, or two melodies mixed, starts to blur the word endings.
FEEL = {
    'teach': ({HEART: .85, NICOLE: .15}, JESSICA, 1.15, .84),      # calm and clear
    'curious': ({HEART: .65, NICOLE: .35}, JESSICA, 1.2, .80),     # leaning in, almost a whisper
    'wow': ({HEART: 1}, JESSICA, 1.35, .88),                       # surprise and discovery
    'happy': ({HEART: .85, BELLA: .15}, JESSICA, 1.3, .88),        # bubbling over
    'count': ({HEART: .9, NICOLE: .1}, JESSICA, 1.25, .70),       # numbers, slowly, with a stop after each
    'word': ({HEART: 1}, HEART, 1.0, .80),                         # a single word or number, clear and plain
    'kind': ({HEART: .7, NICOLE: .3}, HEART, 1.0, .80),            # comforting, for a child who is stuck
}
# The others who speak: (their own voice, how lively, speed)
CAST = {'girl': (9, 1.2, .87), 'boy': (18, 1.2, .87), 'man': (16, 1.15, .87), 'woman': (5, 1.2, .87), 'gran': (21, 1.1, .82),
        'cloud': (1, 1.3, .86), 'sun': (2, 1.3, .86), 'moon': (6, 1.1, .82), 'elephant': (17, 1.2, .78), 'monkey': (18, 1.35, .95),
        'panda': (12, 1.1, .78), 'tiger': (14, 1.25, .84), 'parrot': (10, 1.35, .95)}
ROW = {n: 28 + i for i, n in enumerate([*FEEL, *CAST])}      # they take the places of voices for other languages
# words the model's dictionary lacks, or says wrongly. "a" is the little word; "ay" is the letter A
SAY = {'a': 'ɐ', 'bzzz': 'b ˈ z z z', 'shh': 'ʃ ʃ ː', 'tock': 't ˈ ɑ k', 'secrets': 's ˈ i k ɹ ə t s', 'carries': 'k ˈ æ ɹ i z', 'detectives': 'd ə t ˈ ɛ k t ɪ v z', 'yayyy': 'j ˈ A ː', 'woohoo': 'w ˌ u h ˈ u ː', 'tada': 't ə d ˈ ɑ ː', 'uhoh': 'ˈ ʌ ʔ ˌ O', 'hmm': 'h ˈ ʌ m ː', 'achoo': 'ə ʧ ˈ u ː', "where's": 'w ˈ ɛ ɹ z', "here's": 'h ˈ ɪ ɹ z', 'footballs': 'f ˈ ʊ t b ˌ ɔ l z', 'ay': 'ˈ A', "that's": 'ð ˈ æ t s', 'carrots': 'k ˈ æ ɹ ə t s', 'carrot': 'k ˈ æ ɹ ə t', 'wants': 'w ˈ ɑ n t s', 'frogs': 'f ɹ ˈ ɑ ɡ z',
       'ladybirds': 'l ˈ A d i b ˌ ɜ ɹ d z', 'begins': 'b ə ɡ ˈ ɪ n z', 'wheee': 'w ˈ i ː', 'hoo': 'h ˈ u', 'hee': 'h ˈ i', 'choo': 'ʧ ˈ u', 'splish': 's p l ˈ ɪ ʃ',
       'fireflies': 'f ˈ I ə ɹ f l ˌ I z', "what's": 'w ˈ ʌ t s', 'footprints': 'f ˈ ʊ t p ɹ ˌ ɪ n t s', 'gets': 'ɡ ˈ ɛ t s', 'pitter': 'p ˈ ɪ ɾ ə ɹ', 'vegetables': 'v ˈ ɛ ʤ t ə b ə l z', 'stomps': 's t ˈ ɑ m p s', 'buh': 'b ˈ ʌ', 'arrows': 'ˈ ɛ ɹ O z', 'washes': 'w ˈ ɔ ʃ ᵻ z', 'peacocks': 'p ˈ i k ˌ ɑ k s', 'doo': 'd ˈ u', 'makes': 'm ˌ A k s', 'remembered': 'ɹ ə m ˈ ɛ m b ə ɹ d', 'visits': 'v ˈ ɪ z ə t s', 'baskets': 'b ˈ æ s k ə t s', 'animals': 'ˈ æ n ə m ᵊ l z', 'patterns': 'p ˈ æ ɾ ə ɹ n z'}


def lexicon():
    keep = [l for l in (MODEL / 'lexicon-us-en.txt').read_text(encoding='utf8').splitlines() if l.split(' ')[0].lower() not in SAY]
    f = pathlib.Path(tempfile.mkdtemp()) / 'lexicon.txt'
    f.write_text('\n'.join([f'{w} {p}' for w, p in SAY.items()] + keep) + '\n', encoding='utf8')
    return f


def voice():
    """The voices file with our storyteller and cast in it. In each style, the first half is the sound and the second half is the melody."""
    v = np.fromfile(MODEL / 'voices.bin', np.float32).reshape(-1, 510, 256)
    old = v.copy()
    women, men = old[:11].mean(0), old[11:20].mean(0)
    for n, (sound, tune, lively, _) in FEEL.items():
        v[ROW[n], :, :128] = sum(k * old[i] for i, k in sound.items())[:, :128]
        v[ROW[n], :, 128:] = (women + lively * (old[tune] - women))[:, 128:]
    for n, (who, lively, _) in CAST.items():
        base = men if 11 <= who < 20 else women
        v[ROW[n]] = old[who]
        v[ROW[n], :, 128:] = (base + lively * (old[who] - base))[:, 128:]
    f = pathlib.Path(tempfile.mkdtemp()) / 'voices.bin'
    v.tofile(f)
    return f


PAUSE, GAP = .22, .34      # seconds added at each little stop inside a sentence, and between two feelings


def feeling(q):
    """The feeling of a sentence that has no tag."""
    w = re.sub(r'[^a-z ]', '', q.lower()).split() or ['']
    if w[0] in ('wow', 'yay', 'yayyy', 'woohoo', 'hooray', 'surprise', 'tada', 'yippee', 'boom', 'whoa', 'wheee'):
        return 'wow'
    if w[0] in ('ooh', 'hmm', 'psst', 'shh', 'oh', 'knock') or q.endswith('?'):
        return 'curious'
    if w[0] in ('uhoh', 'oops', 'almost'):
        return 'kind'
    return 'happy' if q.endswith('!') else 'teach'


def parts(t, first=None):
    """'Ooh! Who is it? [elephant] Hello!' -> [('curious', 'Ooh! Who is it?'), ('elephant', 'Hello!')]"""
    if not first and '[' not in t and len(t.split()) < 3:
        return [('word', t)]
    out, tag = [], first
    for q in re.split(r'(\[\w+\])|(?<=[.!?])\s+', t.strip()):
        if not q or not q.strip():
            continue
        q = q.strip()
        if q[0] == '[':
            tag = q[1:-1]
            continue
        f = tag or feeling(q)
        if f in FEEL and ROWS.match(q):
            out.append(('count', q))
            continue
        if out and out[-1][0] != 'count' and (out[-1][0] == f or (not tag and len(out[-1][1].split()) < 3)):      # a little "Ooh!" lends its feeling to what follows
            out[-1] = (out[-1][0], out[-1][1] + ' ' + q)
        else:
            out.append((f, q))
    if len(out) > 1 and len(out[-1][1].split()) < 3 and out[-1][0] in FEEL and out[-2][0] in FEEL and 'count' not in (out[-1][0], out[-2][0]):      # too short to stand alone
        f, q = out.pop()
        out[-1] = (out[-1][0], out[-1][1] + ' ' + q)
    return out


ROWS = re.compile(r'^((one|two|three|four|five|and|then)\W*){2,}$', re.I)


def breathe(x, rate, pause=PAUSE):
    """Makes every little silence inside a line longer, so that each idea can sink in."""
    n = int(.01 * rate)
    quiet = np.array([np.abs(x[i:i + n]).max() < .012 for i in range(0, len(x), n)])
    out, last, i = [], 0, 0
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        if j - i >= 13 and i > 0 and j < len(quiet):
            cut = (i + j) // 2 * n
            out += [x[last:cut], np.zeros(int(pause * rate), x.dtype)]
            last = cut
        i = max(j, i + 1)
    return np.concatenate(out + [x[last:]])


def trim(x, rate):
    i = np.flatnonzero(np.abs(x) > .012)
    return x[max(0, i[0] - int(.07 * rate)):i[-1] + int(.12 * rate)] if len(i) else x


def mp3(x, rate):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-af', 'equalizer=f=220:t=q:w=1:g=1.5,highshelf=f=5000:g=-3,loudnorm=I=-17:TP=-1.5:LRA=11,apad=pad_dur=0.05',
                        '-ar', '24000', '-b:a', '48k', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return base64.b64encode(r.stdout).decode()


def english():
    m = MODEL
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=str(m / 'model.onnx'), voices=str(voice()), tokens=str(m / 'tokens.txt'), data_dir=str(m / 'espeak-ng-data'),
                                                       dict_dir=str(m / 'dict'), lexicon=f"{lexicon()},{m / 'lexicon-zh.txt'}"), num_threads=1)))
    packs = json.loads(subprocess.run(['node', str(ROOT / 'tools/dump-lines.mjs')], capture_output=True, text=True, check=True).stdout)
    for name, lines in packs.items():
        if ONLY and name not in ONLY:
            continue
        some = {k for k in lines if f'{name}.{k}' in LINES}
        pack = json.loads((OUT / f'{name}.json').read_text()) if some else {}
        for key, text in lines.items():
            if some and key not in some:
                continue
            # the letter's name, not the little word "a"
            t = re.sub(r'\bA\b(?=[.!?,]| again| is | into| things| together)', 'Ay', text)
            sound = []
            for f, q in parts(t, key.partition('@')[2] or None):
                a = tts.generate(q, sid=ROW[f], speed=(FEEL.get(f) or CAST[f])[-1])
                x = trim(breathe(np.array(a.samples), a.sample_rate, .5 if f == 'count' else PAUSE), a.sample_rate)
                sound += [x * (.1 / max(.02, np.sqrt((x[np.abs(x) > .01] ** 2).mean()))) * (.85 if f == 'curious' else 1), np.zeros(int(GAP * a.sample_rate))]
            pack[key] = mp3(np.concatenate(sound[:-1]), a.sample_rate)
        (OUT / f'{name}.json').write_text(json.dumps(pack))
        print(name, len(pack), 'lines')


def kannada():
    ids = re.findall(r'\b(q[0-9a-f]{7}|J_13|K_\w+)\b', (ROOT / 'js/lessons/kannada-a.js').read_text() + (ROOT / 'js/lines.js').read_text())
    src = {}
    for f in ('kcore', 'kw1', 'kw2', 'kw3'):
        src = {**json.loads((ROOT.parent / f'zooli-lkg-english/app/a/{f}.json').read_text()), **src}
    pack = {}
    for i in dict.fromkeys(ids):
        if f'{i}.kn' in src:
            pack[i] = src[f'{i}.kn']
        else:
            print('not recorded:', i)
    (OUT / 'kannada-a.json').write_text(json.dumps(pack))
    print('kannada-a', len(pack), 'lines')


if not ONLY or ONLY - {'kannada-a'}:
    english()
if not ONLY or 'kannada-a' in ONLY:
    kannada()
