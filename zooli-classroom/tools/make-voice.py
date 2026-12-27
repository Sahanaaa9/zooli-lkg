"""Records the narration packs in assets/voice/.

English: Kokoro (open model, Apache 2.0), one warm voice for every lesson.
Kannada: copied from recordings already in the main app.

  pip install sherpa-onnx numpy
  python tools/make-voice.py <folder of kokoro-multi-lang-v1_0> [pack ...]

The model: github.com/k2-fsa/sherpa-onnx/releases, tag tts-models. Needs node and ffmpeg.
Change a line in js/lessons/*.js, run this again, and the new sound is in place.
"""
import base64, json, pathlib, re, subprocess, sys, tempfile
import numpy as np, sherpa_onnx

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/voice'
MODEL = pathlib.Path(sys.argv[1])
ONLY = sys.argv[2:]
VOICE, SPEED = 3, .88          # 3 = af_heart
# words the model's dictionary lacks, or says wrongly. "a" is the little word; "ay" is the letter A
SAY = {'a': 'ɐ', 'ay': 'ˈ A', "that's": 'ð ˈ æ t s', 'carrots': 'k ˈ æ ɹ ə t s', 'carrot': 'k ˈ æ ɹ ə t', 'wants': 'w ˈ ɑ n t s', 'frogs': 'f ɹ ˈ ɑ ɡ z',
       'ladybirds': 'l ˈ A d i b ˌ ɜ ɹ d z', 'begins': 'b ə ɡ ˈ ɪ n z', 'wheee': 'w ˈ i ː',
       'doo': 'd ˈ u', 'makes': 'm ˌ A k s', 'remembered': 'ɹ ə m ˈ ɛ m b ə ɹ d', 'visits': 'v ˈ ɪ z ə t s', 'baskets': 'b ˈ æ s k ə t s', 'animals': 'ˈ æ n ə m ᵊ l z', 'patterns': 'p ˈ æ ɾ ə ɹ n z'}


def lexicon():
    keep = [l for l in (MODEL / 'lexicon-us-en.txt').read_text(encoding='utf8').splitlines() if l.split(' ')[0].lower() not in SAY]
    f = pathlib.Path(tempfile.mkdtemp()) / 'lexicon.txt'
    f.write_text('\n'.join([f'{w} {p}' for w, p in SAY.items()] + keep) + '\n', encoding='utf8')
    return f


def mp3(x, rate):
    loud = np.abs(x) > .012
    if loud.any():
        i = np.flatnonzero(loud)
        x = x[max(0, i[0] - int(.07 * rate)):i[-1] + int(.12 * rate)]
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11,apad=pad_dur=0.05',
                        '-ar', '24000', '-b:a', '48k', '-f', 'mp3', '-'], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return base64.b64encode(r.stdout).decode()


def english():
    m = MODEL
    tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
        kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=str(m / 'model.onnx'), voices=str(m / 'voices.bin'), tokens=str(m / 'tokens.txt'), data_dir=str(m / 'espeak-ng-data'),
                                                       dict_dir=str(m / 'dict'), lexicon=f"{lexicon()},{m / 'lexicon-zh.txt'}"), num_threads=4)))
    packs = json.loads(subprocess.run(['node', str(ROOT / 'tools/dump-lines.mjs')], capture_output=True, text=True, check=True).stdout)
    for name, lines in packs.items():
        if ONLY and name not in ONLY:
            continue
        pack = {}
        for key, text in lines.items():
            # the letter's name, not the little word "a"
            t = re.sub(r'\bA\b(?=[.!?,]| again| is for| into| things)', 'Ay', text)
            a = tts.generate(t, sid=VOICE, speed=.96 if len(t.split()) < 3 else SPEED)   # single words come out clearer a little faster
            pack[key] = mp3(np.array(a.samples), a.sample_rate)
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


if not ONLY or set(ONLY) - {'kannada-a'}:
    english()
if not ONLY or 'kannada-a' in ONLY:
    kannada()
