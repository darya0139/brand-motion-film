"""Synthesises every sound effect from film.json. No recordings and no music.
  sound.py film.json out.wav"""
import json
import sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

STOPS = [s['demo'] for s in json.load(open(sys.argv[1], encoding='utf-8-sig'))['stops']]
SR, LEN = 48000, 12.8 + 1.8 * len(STOPS)
OFF = 0.0  # added to every event time
N = int(SR * LEN)
rng = np.random.default_rng(7)
dry, wet = np.zeros((N, 2)), np.zeros((N, 2))


def put(at, s, g=1.0, pan=0.0, rev=0.25):
    i = int((at + OFF) * SR)
    s = s[: N - i] * g
    st = np.stack([s * np.cos((pan + 1) * np.pi / 4), s * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    dry[i:i + len(s)] += st
    wet[i:i + len(s)] += st * rev


def tt(d): return np.arange(int(d * SR)) / SR
def band(x, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)
def sweep(t, f0, f1, tau): return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / tau)) / SR)


def pock(at, g=1.0, f=1.0, pan=0.0):
    """soft round 'pop' with a low thump: circles, chips, words"""
    t = tt(.26)
    s = .55 * sweep(t, 1500 * f, 600 * f, .016) * np.exp(-t / .034) + .75 * sweep(t, 190, 72, .03) * np.exp(-t / .06)
    s += .12 * band(rng.standard_normal(len(t)), 1500, 5000) * np.exp(-t / .006)
    put(at, s * np.minimum(1, t / .0012), g, pan)


def tick(at, g=1.0, f=5000, pan=0.0):
    t = tt(.09)
    s = .5 * np.sin(2 * np.pi * f * t) * np.exp(-t / .011) + .25 * np.sin(2 * np.pi * f * .84 * t) * np.exp(-t / .018)
    s += .5 * band(rng.standard_normal(len(t)), f * .6, min(f * 1.7, 18000)) * np.exp(-t / .006)
    put(at, s, g * .5, pan, .35)


def click(at, g=1.0, up=False):
    """mouse button: a dry snap with short wooden resonances"""
    t = tt(.12)
    k = 1.25 if up else 1.0
    s = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / d) for f, a, d in ((726, .5, .014), (1453, .55, .012), (2600, .35, .007), (5100, .28, .006)))
    s += .9 * band(rng.standard_normal(len(t)), 1200, 9000) * np.exp(-t / .0035)
    put(at, s, g * .8, 0, .15)


def noise(a, b, env, lo, hi, g, pan=(0, 0)):
    t = tt(b - a)
    u = t / (b - a)
    e = np.interp(u, *zip(*env))
    n = rng.standard_normal(len(t))
    s = band(n, lo, hi) * (.8 + .2 * np.sin(2 * np.pi * 7 * t)) * e ** 1.5
    i, p = int((a + OFF) * SR), np.linspace(*pan, len(t))
    st = np.stack([s * np.cos((p + 1) * np.pi / 4), s * np.sin((p + 1) * np.pi / 4)], 1) * g
    dry[i:i + len(s)] += st
    wet[i:i + len(s)] += st * .3


def tone(a, b, fs, env, g, trem=0.0):
    t = tt(b - a)
    e = np.interp(t / (b - a), *zip(*env))
    s = sum(w * np.sin(2 * np.pi * f * t + .6 * np.sin(2 * np.pi * 4.3 * t + i)) for i, (f, w) in enumerate(fs))
    put(a, s * e * (1 - trem + trem * np.sin(2 * np.pi * 8 * t)), g, 0, .5)


# 0.27 light lands and becomes the logo, then the line types itself
t = tt(.5)
put(.27, .8 * sweep(t, 3200, 640, .03) * np.exp(-t / .06) + sweep(t, 230, 48, .05) * np.exp(-t / .13) + .7 * band(rng.standard_normal(len(t)), 700, 9000) * np.exp(-t / .03), .75, 0, .5)
for i, a in enumerate((.34, .45, .51, .56, .64, .71, .77, .84, .89)):
    pock(a, .5 if i else .7, 1 + .06 * ((i * 2) % 3), -.25 + i * .06)
tick(1.08, .6, 4300, .2); tick(1.17, .8, 4800, -.1); tick(1.175, .5, 1570)
# circles
for a, g, f, p in ((1.35, 1, 1, 0), (1.44, .7, 1.08, .3), (1.51, .95, .96, .5), (1.60, .5, 1.1, -.3), (1.70, .95, 1, -.5)):
    pock(a, g, f, p)
# the word changes: falling run of grains
for a, f in zip(np.arange(2.0, 2.33, .0165), np.geomspace(5200, 1750, 20)):
    tick(a, .42 + .2 * rng.random(), f * (1 + .05 * rng.standard_normal()), rng.uniform(-.4, .4))
tick(2.42, .8, 5050)
click(2.61, .45); click(2.70, .5, True); tick(2.74, .5, 2560); tick(2.82, .35, 4240)
# the click on the button
click(3.19, 1.0); click(3.30, .95, True); tick(3.35, .45, 1750)
# scroll: glassy riser with a fast ratchet
tone(3.45, 4.2, ((890, 1), (1780, .5), (445, .7)), ((0, 0), (.3, .22), (.8, 1), (.93, .8), (1, 0)), .16, .25)
for a in (3.45, 3.50, 3.55, 3.61, 3.65, 3.68, 3.73, 3.79, 3.82, 3.86, 3.90, 4.0, 4.04, 4.10):
    tick(a, .5, 5000 + 250 * rng.standard_normal(), rng.uniform(-.6, .6))
noise(3.5, 5.3, ((0, 0), (.25, .7), (.45, 1), (.75, .55), (1, 0)), 380, 1500, .42, (-.5, .4))
noise(3.5, 5.0, ((0, 0), (.3, 1), (.6, .6), (1, 0)), 45, 170, .8)
for a, g in ((4.14, .5), (4.21, .5), (4.35, .6), (4.44, .65), (4.54, .45), (4.58, .75), (4.65, .5), (4.73, .5), (4.82, .6), (4.89, .45), (5.03, .7), (5.08, .7), (5.18, .4)):
    pock(a, g * .7, rng.uniform(.85, 1.2), rng.uniform(-.7, .7))
OFF = 5.2
for k, demo in enumerate(STOPS):      # one trip and one landing per product, then the sounds of its demo
    a, kind = .62 + 1.8 * k, demo['type']
    s0, side = a - .62, -.6 if k % 2 else .6
    noise(s0, a + .12, ((0, 0), (.3, .6), (.62, 1), (1, 0)), 380, 1800, .5, (-side, side))
    noise(s0, a + .1, ((0, 0), (.55, 1), (1, 0)), 45, 170, .85)
    noise(s0 + .1, a, ((0, 0), (.6, 1), (1, 0)), 2000, 6500, .12)
    for j in range(8):
        tick(s0 + .05 + j * .055, .4, 4500 + 260 * j, side * (j / 4 - 1))
    for j in range(4):
        pock(s0 + .2 + j * .09, .4, .9 + .08 * j, side * (j / 2 - 1))
    pock(a - .02, 1.1, .92)
    if kind == 'chat':                # keys, then the answer
        for j in range(13):
            tick(a + .06 + j * .028, .3 + .15 * rng.random(), rng.uniform(3300, 4600), rng.uniform(-.2, .3))
        pock(a + .48, .8, 1.15, -.2)
        for j in range(14):
            tick(a + .58 + j * .03, .26, rng.uniform(2600, 3400), -.2)
    elif kind == 'list':              # a row slides in, a tick is drawn
        for j in range(len(demo['points'])):
            pock(a + .05 + j * .22, .7, 1 + .08 * j, -.3 + .3 * j); tick(a + .24 + j * .22, .5, 4200 + 400 * j)
    elif kind == 'number':            # counting, then it lands
        for j in range(22):
            tick(a + .1 + j * .038, .3, 2600 + 110 * j, rng.uniform(-.3, .3))
        pock(a + .98, .9, 1.1)
    else:                             # play, then soft pulses
        click(a + .1, .9); tick(a + .16, .5, 4300)
        for j in range(5):
            pock(a + .34 + j * .17, .28, .8 + .06 * (j % 2), .3 if j % 2 else -.3)
OFF = 1.8 * len(STOPS)
# second flight, rushing past the cards
noise(5.3, 7.1, ((0, 0), (.25, .35), (.6, .85), (.75, 1), (.88, .6), (1, 0)), 380, 1700, .5, (.4, -.4))
noise(5.6, 7.05, ((0, 0), (.7, 1), (1, 0)), 1800, 6500, .13)
noise(5.6, 7.0, ((0, 0), (.6, 1), (1, 0)), 45, 170, .8)
for a in (5.56, 5.66, 5.74, 5.83, 5.93, 6.0, 6.1, 6.18, 6.25, 6.34, 6.42):
    tick(a, .4, rng.uniform(4400, 7600), rng.uniform(-.7, .7))
for a in (5.93, 6.11, 6.18, 6.29, 6.35, 6.41, 6.5, 6.58, 6.64, 6.7, 6.78, 6.89):
    pock(a, .45, rng.uniform(.85, 1.2), rng.uniform(-.7, .7))
# chips
pock(7.18, 1, 1, 0); pock(7.39, 1, 1.05, -.2); click(7.75, .55); pock(7.83, 1, .97, -.2); tick(8.03, .35, 4300)
# ring bursts out into a warm chord
click(8.31, .6); tick(8.42, .7, 5060); tick(8.46, .5, 5100)
noise(8.28, 8.75, ((0, 0), (.45, 1), (1, 0)), 500, 3500, .3)
tone(8.32, 9.3, ((492, .7), (562, 1), (656, .8), (890, .5), (984, .2), (246, .5)), ((0, 0), (.2, .6), (.45, 1), (.7, .7), (1, 0)), .07, .1)
# next line: pop, then a rising run of grains
pock(9.21, 1, 1.05)
for a, f in zip(np.arange(9.35, 9.58, .0145), np.geomspace(1650, 3950, 16)):
    tick(a, .42 + .2 * rng.random(), f * (1 + .04 * rng.standard_normal()), rng.uniform(-.4, .4))
pock(9.63, .4, .9); tick(9.75, .7, 5150)
# logo comes home
pock(10.37, 1, 1.15); pock(10.45, 1.15, 1)
for i, a in enumerate((10.59, 10.69, 10.77, 10.85)):
    pock(a, .3, 1 + i * .06, .5 - i * .25)
tone(10.45, 12.75, ((539, .7), (609, .35), (632, 1), (937, .45), (316, .7), (158, .5)), ((0, 0), (.12, 1), (.35, .75), (1, 0)), .085, .08)
tick(11.24, .5, 4800); pock(11.24, .45, 1.1)

ir_t = tt(.9)
ir = np.stack([band(rng.standard_normal(len(ir_t)), 250, 9000) * np.exp(-ir_t / .16) for _ in range(2)], 1)
ir /= np.sqrt((ir ** 2).sum(0))
mix = dry + .55 * np.stack([fftconvolve(wet[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
mix = np.tanh(mix * 1.15)
mix *= .84 / np.abs(mix).max()
mix[-2400:] *= np.linspace(1, 0, 2400)[:, None]
wavfile.write(sys.argv[2], SR, (mix * 32767).astype(np.int16))
