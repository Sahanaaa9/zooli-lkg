"""Records the narration packs in assets/voice/.

English: Kokoro (open model, Apache 2.0), one calm, warm voice that still sounds excited. Its sound is a clear
voice (heart) softened with a gentle one (nicole); its melody comes from a bouncy one (jessica), toned down.
A line is told calmly, and only its last sentence lifts.
Kannada: copied from recordings already in the main app.

  pip install sherpa-onnx numpy
  python tools/make-voice.py <folder of kokoro-multi-lang-v1_0> [pack or pack.line ...]

The model: github.com/k2-fsa/sherpa-onnx/releases, tag tts-models. Needs node and ffmpeg.
Change a line in js/lessons/*.js, run this again, and the new sound is in place.
"""
import base64, json, pathlib, re, subprocess, sys, tempfile
import numpy as np, sherpa_onnx

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/voice'
MODEL = pathlib.Path(sys.argv[1])
ONLY = {a.split('.')[0] for a in sys.argv[2:]}
LINES = {a for a in sys.argv[2:] if '.' in a}      # e.g. shared.yes2: record this line only, keep the rest
SOUND, SOFT, BOUNCE, LIVELY = 3, 6, 4, 1.2   # heart, nicole, jessica; a higher LIVELY gives bigger ups and downs: 1.0 is sleepy, 1.3 is busy. Mixing two melodies blurs the word endings
# words the model's dictionary lacks, or says wrongly. "a" is the little word; "ay" is the letter A
SAY = {'a': 'ɐ', 'footballs': 'f ˈ ʊ t b ˌ ɔ l z', 'ay': 'ˈ A', "that's": 'ð ˈ æ t s', 'carrots': 'k ˈ æ ɹ ə t s', 'carrot': 'k ˈ æ ɹ ə t', 'wants': 'w ˈ ɑ n t s', 'frogs': 'f ɹ ˈ ɑ ɡ z',
       'ladybirds': 'l ˈ A d i b ˌ ɜ ɹ d z', 'begins': 'b ə ɡ ˈ ɪ n z', 'wheee': 'w ˈ i ː', 'hoo': 'h ˈ u', 'hee': 'h ˈ i', 'choo': 'ʧ ˈ u', 'splish': 's p l ˈ ɪ ʃ',
       'fireflies': 'f ˈ I ə ɹ f l ˌ I z', "what's": 'w ˈ ʌ t s', 'footprints': 'f ˈ ʊ t p ɹ ˌ ɪ n t s', 'gets': 'ɡ ˈ ɛ t s', 'pitter': 'p ˈ ɪ ɾ ə ɹ', 'vegetables': 'v ˈ ɛ ʤ t ə b ə l z', 'stomps': 's t ˈ ɑ m p s', 'buh': 'b ˈ ʌ', 'arrows': 'ˈ ɛ ɹ O z', 'washes': 'w ˈ ɔ ʃ ᵻ z', 'peacocks': 'p ˈ i k ˌ ɑ k s', 'doo': 'd ˈ u', 'makes': 'm ˌ A k s', 'remembered': 'ɹ ə m ˈ ɛ m b ə ɹ d', 'visits': 'v ˈ ɪ z ə t s', 'baskets': 'b ˈ æ s k ə t s', 'animals': 'ˈ æ n ə m ᵊ l z', 'patterns': 'p ˈ æ ɾ ə ɹ n z'}


def lexicon():
    keep = [l for l in (MODEL / 'lexicon-us-en.txt').read_text(encoding='utf8').splitlines() if l.split(' ')[0].lower() not in SAY]
    f = pathlib.Path(tempfile.mkdtemp()) / 'lexicon.txt'
    f.write_text('\n'.join([f'{w} {p}' for w, p in SAY.items()] + keep) + '\n', encoding='utf8')
    return f


def voice():
    """The voices file with speaker 0 replaced. In each style, the first half is the sound and the second half is the melody."""
    v = np.fromfile(MODEL / 'voices.bin', np.float32).reshape(-1, 510, 256)
    mean = v[:11].mean(0)      # the American women
    v[0, :, :128] = (.8 * v[SOUND] + .2 * v[SOFT])[:, :128]
    v[0, :, 128:] = (mean + LIVELY * (v[BOUNCE] - mean))[:, 128:]
    f = pathlib.Path(tempfile.mkdtemp()) / 'voices.bin'
    v.tofile(f)
    return f


# characters: a line id that ends in @man, for example 'thanks@man', is spoken by that voice
PEOPLE = {'girl': 9, 'boy': 18, 'man': 16, 'woman': 5, 'gran': 21}
TEACH, CHEER, PAUSE = .83, .93, .28   # speeds: lessons are told slowly, the cheers in shared.json are a little quicker; seconds added at each full stop and comma


def lift(t):
    """Calm first, exciting at the end: only the last sentence keeps its exclamation mark."""
    p = re.split(r'(?<=[.!?])\s+', t.strip())
    p = [q[:-1] + '.' if q.endswith('!') else q for q in p[:-1]] + [re.sub(r'\.$', '!', p[-1])]
    return ' '.join(p)


def breathe(x, rate):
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
            out += [x[last:cut], np.zeros(int(PAUSE * rate), x.dtype)]
            last = cut
        i = max(j, i + 1)
    return np.concatenate(out + [x[last:]])


def mp3(x, rate):
    loud = np.abs(x) > .012
    if loud.any():
        i = np.flatnonzero(loud)
        x = x[max(0, i[0] - int(.07 * rate)):i[-1] + int(.12 * rate)]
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
            t = re.sub(r'\bA\b(?=[.!?,]| again| is for| into| things)', 'Ay', text)
            who = PEOPLE.get(key.partition('@')[2])      # a character in the lesson speaks
            t = lift(t) if who is None else re.sub(r'\.(?=\s|$)', '!', t)
            short = len(t.split()) < 3      # single words: the clear voice alone, a touch slower
            a = tts.generate(t, sid=who if who is not None else SOUND if short else 0, speed=CHEER if name == 'shared' and not short else TEACH)
            x = np.array(a.samples)
            pack[key] = mp3(x if name == 'shared' else breathe(x, a.sample_rate), a.sample_rate)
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
