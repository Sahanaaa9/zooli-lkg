"""Turns pictures from assets/img into chalk drawings in assets/chalk, for the blackboard.

  pip install pillow numpy
  python tools/make-chalk.py apple ant ...
"""
import pathlib, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parent.parent
(ROOT / 'assets/chalk').mkdir(exist_ok=True)
rng = np.random.default_rng(4)
for name in sys.argv[1:]:
    im = Image.open(ROOT / f'assets/img/{name}.webp').convert('RGBA')
    k = 400 / max(im.size); im = im.resize((round(im.width * k), round(im.height * k)))
    c = Image.new('RGBA', (im.width + 24, im.height + 24)); c.paste(im, (12, 12)); im = c
    alpha = im.getchannel('A').point(lambda v: 255 if v > 110 else 0)
    flat = Image.new('RGB', im.size, 'white'); flat.paste(im, mask=im.getchannel('A')); g = flat.convert('L')
    blur = lambda x, r: np.asarray(x.filter(ImageFilter.GaussianBlur(r)), float)
    inside = np.clip((blur(g, 4.2) - blur(g, 1.5) - 5) / 9, 0, 1) * (np.asarray(alpha.filter(ImageFilter.MinFilter(9))) > 0)      # the darker lines of the painting
    edge = np.abs(blur(alpha, 1.6) / 255 - .5); outline = np.clip((.47 - edge) / .12, 0, 1)                                       # its outer edge
    ink = np.maximum(inside * .85, outline)
    grain = np.asarray(Image.fromarray((rng.random((im.height, im.width)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.7)), float) / 255
    fill = (np.asarray(alpha) > 0) * .10                                                                                          # a breath of chalk dust inside
    a = np.maximum(ink * np.clip(.45 + (grain - .36) * 3.2, .25, 1), fill)
    out = np.zeros((im.height, im.width, 4), 'uint8'); out[..., :3] = 255; out[..., 3] = (a * 255).astype('uint8')
    Image.fromarray(out).save(ROOT / f'assets/chalk/{name}.webp', quality=70, alpha_quality=60)
