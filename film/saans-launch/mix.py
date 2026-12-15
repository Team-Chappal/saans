"""mix.py: original score, foley, voice and ducking for the SAANS launch film -> out/mix.wav, out/cues.json
Problem sounds are scattered (detuned, panned wide). SAANS sounds are one family (felt and glass, D major pentatonic, centred).
Run from anywhere: LIB must point at the Lemo-Opuscar library (build.sh sets it).
"""
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, add, compress, limit

EVJ = json.load(open(os.path.join(D, 'events.json'), encoding='utf-8')); DUR = EVJ['dur']; EV = EVJ['ev']
N = int(DUR * SR); tt = np.arange(N) / SR
rng = np.random.default_rng(2026)
BEAT = 60 / 96; BAR = BEAT * 4
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
VO = {e['id']: e['t'] for e in EV if e['type'] == 'vo'}
K = dict(freeze=30.4, zeroB=32.8, sweep=33.2, recap=67.0, shake=68.0, refuse=69.8, guard=77.4, off=92.0, word=98.5, end=DUR)

def sine(f, d, tau, ph=0): return np.sin(2 * np.pi * f * t_(d) + ph) * env_exp(d, tau)
def st(x, pan): pan = np.clip(pan, -1, 1); return np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1)
def addst(buf, x, at, gain=1.0, pan=0.0):
    s = int(at * SR)
    if s >= len(buf) or s + len(x) <= 0: return
    y = st(x * gain, pan); a = max(0, -s); e = min(len(buf), s + len(y)); buf[max(s, 0):e] += y[a:a + e - max(s, 0)]

# ─────────── instruments (synthesised) ───────────
def marimba(f, v=1.0, d=1.2):
    x = sine(f, d, .32) + sine(f * 4, d, .05) * .28 + sine(f * 9.9, d, .012) * .1 + lp(noise(d), 2500) * env_exp(d, .004) * .25
    return x * v
def vibes(f, v=1.0, d=3.2):
    tr = 1 + .25 * np.sin(2 * np.pi * 5.2 * t_(d))
    x = (sine(f, d, 1.4) + sine(f * 4, d, .35) * .18 + sine(f * 3, d, .5) * .05) * tr
    return x * v
def felt_piano(f, v=1.0, d=3.0):
    x = sine(f, d, 1.1) + sine(f * 2, d, .6) * .35 + sine(f * 3, d, .3) * .12 + lp(noise(d), 1200) * env_exp(d, .01) * .12
    return lp(x, 3000) * v
def glock(f, v=1.0, d=1.8): return (sine(f, d, .6) + sine(f * 2.76, d, .15) * .3) * v
def pad_chord(ms, d, v=1.0, att=1.2, rel=1.5):
    t = t_(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-.07, 0, .07):
            f = hz(m) * 2 ** (det / 12); x += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + .25 * np.sin(4 * np.pi * f * t)
    x = lp(x, 1800) / (len(ms) * 3)
    e = np.minimum(np.minimum(t / att, 1), np.minimum((d - t) / rel, 1)); return x * np.clip(e, 0, 1) * v

mus = np.zeros((N, 2))
# A and B, 0 to 17: a low pulse and a vibraphone line that adds one note per bar (D minor colour, the problem)
for k in range(int(17 / BEAT)):
    t0 = k * BEAT
    if t0 > 16.6: break
    addst(mus, sine(hz(38), .5, .16) * (1 if k % 4 == 0 else .55), t0, .22)
line = [62, 65, 69, 72, 69, 65]
for bar in range(7):
    for j in range(min(bar + 1, 6)):
        t0 = 0.4 + bar * BAR + j * BEAT * 0.5 * (1 + (j % 2) * .02)
        if t0 < 16.6: addst(mus, vibes(hz(line[j]), 1), t0, .07 * (0.6 + 0.4 * bar / 6), (j - 2.5) * .15)
addst(mus, pad_chord([50, 57, 62, 65], 7.0, 1, 2.0, 1.5), 10.0, .12)
# C, 17 to 30.4: the problem ostinato, detuned and scattered
pat = [62, 65, 69, 65, 64, 69, 72, 69]
k = 0; t0 = 17.0
while t0 < K['freeze'] - .02:
    sub = 2 if t0 < 27.4 else (3 if t0 < 29.0 else 4)   # the beat divides as tension builds
    det = rng.uniform(-.3, .3); f = hz(pat[k % 8]) * 2 ** (det / 12)
    addst(mus, marimba(f, 1, .8), t0, .11, rng.uniform(-.8, .8)); k += 1; t0 += BEAT / sub
for k in range(int((K['freeze'] - 17) / BEAT)): addst(mus, sine(hz(38), .45, .14), 17 + k * BEAT, .2)
addst(mus, pad_chord([50, 53, 57, 60], 13.5, 1, 1.5, .1), 17.0, .1)
sh = bp(noise(DUR), 4000, 9000)
shE = np.clip((tt - 24) / 6.4, 0, 1) ** 2 * (tt < K['freeze'])
whine = np.sin(2 * np.pi * (2400 + 900 * np.clip((tt - 28.8) / 1.6, 0, 1)) * tt) * .012 * np.clip((tt - 28.8) / 1.6, 0, 1) ** 2 * (tt < K['freeze'])
mus[:, 0] += sh * .02 * shE + whine; mus[:, 1] += np.roll(sh, 91) * .02 * shE + whine
# D, the answer, 33.2 onwards: one family, D major pentatonic, centred
DMAJ = [62, 64, 66, 69, 71, 74, 76, 78, 81]
addst(mus, pad_chord([50, 57, 62, 66, 69], 7.5, 1, .6, 2.5), K['sweep'] - .2, .16)
for i, m in enumerate([86, 81, 78, 74]): addst(mus, glock(hz(m)), K['sweep'] + 0.9 + i * BEAT * .5, .06)
prog = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 50, 59, 62], [45, 52, 57, 61]]   # D, Bm, G, A
ost = [62, 66, 69, 74, 69, 66, 71, 69]
def section(a, b, dens=1.0, piano=True, ostin=True, gain=1.0):
    nb = int((b - a) / BAR)
    for bi in range(nb):
        t0 = a + bi * BAR; ch = prog[bi % 4]
        addst(mus, pad_chord(ch, BAR + 1.0, 1, .4, 1.0), t0, .1 * gain)
        if piano: addst(mus, felt_piano(hz(ch[0] + 12), 1), t0, .1 * gain); addst(mus, felt_piano(hz(ch[2] + 12), 1), t0 + BEAT * 2, .06 * gain)
        for q in range(4): addst(mus, sine(hz(ch[0] - 12) * 2, .5, .14), t0 + q * BEAT, .12 * gain)
        if ostin:
            for j in range(8):
                if hash_skip(bi, j, dens): continue
                m = ost[j] + (0 if ch[0] in (50, 47) else -2 if ch[0] == 45 else -3)
                m = min(DMAJ, key=lambda x: abs(x - m))
                addst(mus, marimba(hz(m), 1, .9), t0 + j * BEAT / 2, .08 * gain)
def hash_skip(bi, j, dens): return ((bi * 7 + j * 13) % 10) / 10 >= dens
section(40.0, 67.0, dens=.85)
# refusal: strip back to pad and pulse, then a resolving chord on the refusal card
for k in range(int((K['refuse'] - K['recap']) / BEAT)): addst(mus, sine(hz(38), .45, .14), K['recap'] + k * BEAT, .14)
addst(mus, pad_chord([50, 55, 59, 62], K['refuse'] - K['recap'] + .4, 1, .3, .3), K['recap'], .08)
addst(mus, pad_chord([50, 57, 62, 66, 71], K['guard'] - K['refuse'], 1, .2, 1.2), K['refuse'], .13)
addst(mus, felt_piano(hz(62), 1, 4), K['refuse'], .12); addst(mus, felt_piano(hz(57), 1, 4), K['refuse'], .08)
section(K['guard'], K['off'], dens=.6, gain=.85)
# offline and close: subtractive, one note fewer each bar, then the final chord
for bi in range(3):
    t0 = K['off'] + bi * BAR
    addst(mus, pad_chord(prog[bi % 4], BAR + 1, 1, .4, 1), t0, .09)
    for j in range(8 - bi * 3): addst(mus, marimba(hz(ost[j]), 1, .9), t0 + j * BEAT / 2, .06)
addst(mus, pad_chord([50, 57, 62, 66, 69, 76], DUR - K['word'] + .2, 1, .5, 3.0), K['word'] - .1, .17)
addst(mus, vibes(hz(74), 1, 5), K['word'] + .9, .08); addst(mus, vibes(hz(81), 1, 5), K['word'] + 1.2, .05); addst(mus, felt_piano(hz(50), 1, 5), VO['n14'], .12)

# ─────────── foley ───────────
fol = np.zeros((N, 2))
def tick(f=2100, v=1.0): d = .03; return norm(bp(noise(d), 1500, 3500) * env_exp(d, .0025) + sine(f, d, .004) * .6) * v
def felt(f=320): d = .1; return norm(sine(f, d, .02) + lp(noise(d), 1400) * env_exp(d, .006) * .7 + sine(f * 2.01, d, .01) * .3)
def glass(f, d=.6): return norm(sine(f, d, d * .35) + sine(2 * f, d, d * .18) * .35 + sine(2.76 * f, d, d * .1) * .2 + hp(noise(d), 5000) * env_exp(d, .002) * .3)
def whoosh(d=.35, lo=400, hi=4000, up=True):
    n = noise(d); out = np.zeros_like(n); L = len(n); step = 480
    for i in range(0, L, step):
        u = i / L; u = u if up else 1 - u; f = lo * (hi / lo) ** u; w = min(step, L - i)
        out[i:i + w] = bp(n[max(0, i - 1500):i + w], f * .75, min(f * 1.3, SR / 2 - 100))[-w:]
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.5)
def shimmer(d=1.6):
    x = whoosh(d, 3000, 9500) * .7
    for m, a in [(98, .2), (105, .14), (110, .1)]: x += np.sin(2 * np.pi * hz(m) * t_(d)) * np.sin(np.pi * t_(d) / d) ** 2 * a
    return norm(x)
def thump(f=60, d=.45): t = t_(d); return norm(np.sin(2 * np.pi * f * t * (1 - .25 * t)) * env_exp(d, .1) + lp(noise(d), 260) * env_exp(d, .02) * .6)
def scratch(): d = .07; return norm(bp(noise(d), 2500, 7000) * np.sin(np.pi * t_(d) / d) ** .7 * (1 + .5 * np.sin(2 * np.pi * 90 * t_(d))))
def key(): d = .06; p = 1 + rng.uniform(-.07, .07); return norm(bp(noise(d), 1400 * p, 5200 * p) * env_exp(d, .004) + sine(190 * p, d, .012) * .4)
def glitch(): d = .2; t = t_(d); sq = np.sign(np.sin(2 * np.pi * np.cumsum(900 * (1 - .8 * t / d)) / SR)); return norm(sq * env_exp(d, .05) * .5 + bp(noise(d), 800, 7000) * env_exp(d, .03))
def press():
    d = 2.2; t = t_(d); f = 45 + 18 * np.exp(-t / .3)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .45) + lp(noise(d), 700) * env_exp(d, .012) * .8 + sine(146.8, d, .08) * .5)
def crt_off(): d = .5; t = t_(d); f = 900 * np.exp(-t / .12) + 120; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .15) * .5 + whoosh(d, 3000, 300) * .6)
def grains(d=1.0):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - .01:
        c = bp(noise(.006), 2500, 9000) * env_exp(.006, .001) * rng.uniform(.4, 1); s = int(t * SR); out[s:s + len(c)] += c[:len(out) - s]; t += .04 * (1 - .7 * t / d) + rng.uniform(0, .01)
    return norm(out)
PENT = [74, 76, 78, 81, 83, 86, 88, 90, 93]
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'grains': addst(fol, grains(.85), t, .05)
    elif ty == 'lock': addst(fol, felt(300 + 25 * e['i']), t, .12)
    elif ty == 'lockd': addst(fol, felt(380 + 40 * e['i']), t, .14); addst(fol, glass(hz(86 + 3 * e['i']), .3), t, .04)
    elif ty == 'rise': addst(fol, whoosh(.5, 600, 3000), t - .1, .05)
    elif ty == 'collapse': addst(fol, crt_off(), t - .1, .12)
    elif ty == 'expand': addst(fol, whoosh(.32, 500, 5000), t - .05, .07)
    elif ty == 'tick': addst(fol, tick(), t, .08)
    elif ty == 'focus': addst(fol, glass(hz(81), .5), t, .05)
    elif ty == 'push': addst(fol, whoosh(1.1, 300, 6000), t, .07)
    elif ty == 'clock': addst(fol, tick(3000 * 2 ** (rng.uniform(-.2, .2) / 12), 1), t, .07, -.3)
    elif ty == 'tally': addst(fol, scratch(), t, .05, rng.uniform(.1, .7))
    elif ty == 'chip': addst(fol, felt(260), t, .08, .3)
    elif ty == 'bad': addst(fol, thump(70, .35), t, .2); addst(fol, glitch(), t, .05, .3)
    elif ty == 'whoosh': addst(fol, whoosh(.45, 400, 3500), t - .1, .07)
    elif ty == 'tremble': pass
    elif ty == 'sweep': addst(fol, shimmer(1.9), t - .4, .11)
    elif ty == 'soft': addst(fol, glass(hz(93), .4), t, .025)
    elif ty == 'place': addst(fol, felt(220), t, .16); addst(fol, thump(90, .2), t, .06)
    elif ty == 'breathe': addst(fol, lp(bp(noise(.5), 300, 1600), 1200) * np.sin(np.pi * t_(.5) / .5) ** 2, t, .012)
    elif ty == 'ring': addst(fol, glass(hz(86), .8), t, .05)
    elif ty == 'peak': addst(fol, felt(420), t, .05)
    elif ty == 'done': addst(fol, glass(hz(93), .5), t, .05); addst(fol, whoosh(.2, 2000, 600, True), t, .04)
    elif ty == 'marker': addst(fol, glass(hz(90), .4), t, .05)
    elif ty == 'press': addst(fol, press(), t, .5); addst(fol, glass(hz(86), .9), t + .02, .05)
    elif ty == 'callout': addst(fol, tick(1800), t, .05, .4)
    elif ty == 'shake': addst(fol, glitch(), t, .12, -.3); addst(fol, glitch(), t + .45, .08, .3); addst(fol, lp(noise(1.3), 400) * np.sin(np.pi * t_(1.3) / 1.3), t, .06)
    elif ty == 'refuse': addst(fol, thump(55, .6), t, .26); addst(fol, felt(300), t, .12)
    elif ty == 'lockb': addst(fol, felt(500), t, .1); addst(fol, tick(2600), t + .05, .06)
    elif ty == 'key': addst(fol, key(), t, .05 if e.get('soft') else .08, .2)
    elif ty == 'scan': addst(fol, shimmer(.7), t, .06, .3)
    elif ty == 'strike': addst(fol, glitch(), t, .1, .3)
    elif ty == 'block': addst(fol, felt(360), t, .12, .3)
    elif ty == 'cross': addst(fol, felt(320 + 60 * e['i']), t, .14, (e['i'] - 1) * .5); addst(fol, whoosh(.2, 1500, 6000), t, .03, (e['i'] - 1) * .5)
    elif ty == 'ringon': addst(fol, glass(hz(81), 1.0), t, .07)
    elif ty == 'crtoff': addst(fol, crt_off(), t, .1)

# ─────────── ambience ───────────
amb = np.zeros((N, 2)); room = lp(brown(DUR), 220) * .012
voices_far = bp(noise(DUR), 300, 1800) * .004 * np.clip((tt - 17) / .5, 0, 1) * (tt < K['freeze'])
mono = room * ((tt < K['freeze']) | (tt > K['zeroB'])) + voices_far
amb[:, 0] += mono; amb[:, 1] += np.roll(mono, 41)

# ─────────── voice ───────────
lines = json.load(open(os.path.join(D, 'lines.json'), encoding='utf-8'))
vox = np.zeros((N, 2)); vo_int = []; cues = []
dur = json.load(open(os.path.join(D, 'voices', 'dur.json')))
for L in lines:
    t0 = VO[L['id']]
    y, sr = sf.read(os.path.join(D, 'voices', L['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = resample_poly(y, SR, sr); y = compress(y / (np.abs(y).max() + 1e-9) * .9, .3, 3.0)
    if L.get('phone'):   # the phone's own speaker: band-limited, a touch of small-room reflection
        y = bp(y, 320, 5200, 3); y = y + np.concatenate([np.zeros(int(.011 * SR)), y])[:len(y)] * .18; y = norm(y, .9)
        addst(vox, y, t0, .42, .12)
    else: addst(vox, y, t0, .55)
    vo_int.append((t0, t0 + len(y) / SR))
    cues.append({'t0': round(t0, 3), 't1': round(t0 + max(1.8, dur[L['id']] + 0.6), 3), 'text': L['sub']})

# ─────────── mix ───────────
duck = np.ones(N); duckF = np.ones(N)
for a, b in vo_int:
    s, e = int((a - .1) * SR), int((b + .15) * SR); duck[s:e] = 10 ** (-9 / 20); duckF[s:e] = 10 ** (-4 / 20)
duck = uniform_filter1d(duck, int(.15 * SR)); duckF = uniform_filter1d(duckF, int(.15 * SR))
MUSIC_G = 0.55
mix = mus * MUSIC_G * duck[:, None] + fol * duckF[:, None] + amb + vox
z0, z1 = int(K['freeze'] * SR), int(K['zeroB'] * SR)
tail = int(.25 * SR); mix[z0 - tail:z0] *= np.linspace(1, 0, tail)[:, None] ** 3   # a fast dip into the freeze
f = int(1.2 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix[z0:z1] = 0   # digital silence: the frozen frame
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
sf.write(os.path.join(D, 'out', 'mix.wav'), mix.astype(np.float32), SR)
json.dump(cues, open(os.path.join(D, 'out', 'cues.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('mix.wav', mix.shape, 'peak %.3f' % np.abs(mix).max(), 'lines', len(cues))
