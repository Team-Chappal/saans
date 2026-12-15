"""mix.py: original cool-jazz score, foley, ambience and voice for "One Breath at a Time" -> out/mix.wav, out/cues.json
Style palette (Mid-century Cartoon §7): vibraphone, pizzicato walking bass, brushes, flute, celesta; a real silence
before SAANS arrives; music ducks about 8 dB under the narrator; foley is not ducked.
"""
import os, sys, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from scipy.ndimage import uniform_filter1d
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, LIB)
from core.audio.sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, compress, limit

EVJ = json.load(open(os.path.join(D, 'events.json'), encoding='utf-8')); DUR = EVJ['dur']; EV = EVJ['ev']
N = int(DUR * SR); tt = np.arange(N) / SR; rng = np.random.default_rng(1957)
BEAT = 60 / 100; BAR = 4 * BEAT
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
VO = {e['id']: e['t'] for e in EV if e['type'] == 'vo'}
SIL_A, SIL_B = 33.4, 34.6

def sine(f, d, tau, ph=0): return np.sin(2 * np.pi * f * t_(d) + ph) * env_exp(d, tau)
def addst(buf, x, at, gain=1.0, pan=0.0):
    s = int(at * SR)
    if s >= len(buf) or s + len(x) <= 0: return
    p = np.clip(pan, -1, 1); y = np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], 1) * gain
    a = max(0, -s); e = min(len(buf), s + len(y)); buf[max(s, 0):e] += y[a:a + e - max(s, 0)]

# ─────────── instruments ───────────
def vib(f, d=2.4, v=1.0):
    tr = 1 + .22 * np.sin(2 * np.pi * 5.5 * t_(d))
    return (sine(f, d, 1.0) + sine(f * 4, d, .25) * .16 + sine(f * 10, d, .02) * .05 + bp(noise(d), 2000, 6000) * env_exp(d, .003) * .08) * tr * v
def bass(f, d=.55, v=1.0):
    x = sine(f, d, .22) + sine(2 * f, d, .12) * .45 + sine(3 * f, d, .06) * .2 + lp(noise(d), 600) * env_exp(d, .006) * .4
    return lp(x, 1400) * v
def flute(f, d=1.0, v=1.0):
    t = t_(d); att = np.minimum(t / .06, 1); rel = np.clip((d - t) / .12, 0, 1)
    vib5 = 1 + .006 * np.sin(2 * np.pi * 5 * t) * np.clip(t / .3, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * vib5) / SR
    x = np.sin(ph) + .25 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + lp(noise(d), 3000) * .05
    return x * att * rel * v
def celesta(f, d=1.2, v=1.0): return (sine(f, d, .45) + sine(f * 2, d, .2) * .3 + sine(f * 5.2, d, .03) * .1) * v
def brush(d=.25, v=1.0): return bp(noise(d), 2500, 9000) * np.sin(np.pi * t_(d) / d) ** 2 * v
def ride(v=1.0): d = .5; return hp(noise(d), 5000) * env_exp(d, .12) * .5 * v + sine(5200, d, .08) * .03 * v
def snap(v=1.0): d = .08; return bp(noise(d), 1500, 6000) * env_exp(d, .01) * v

mus = np.zeros((N, 2))
# chords as (root midi, voicing): a II-V-I family in F, warm and unhurried
CH = {'Gm9': (43, [58, 62, 65, 69]), 'C13': (48, [58, 64, 69, 70]), 'Fmaj9': (41, [57, 60, 64, 67]), 'D7b9': (50, [57, 60, 63, 66]),
      'Bbmaj7': (46, [57, 62, 65, 69]), 'Am7': (45, [55, 60, 64, 67]), 'Dm9': (50, [57, 60, 64, 65]), 'Ebmaj7': (51, [58, 62, 65, 67])}
PROG = ['Fmaj9', 'D7b9', 'Gm9', 'C13']
def comp(t0, bars, prog=PROG, gain=1.0, walk=True, drums=True, vibes=True, swing=0.6):
    for b in range(bars):
        name = prog[b % len(prog)]; root, voic = CH[name]; s = t0 + b * BAR
        if vibes:
            for m in voic: addst(mus, vib(hz(m), 2.2), s, .045 * gain, (m - 62) / 14)
            addst(mus, vib(hz(voic[-1] + 12), 1.2), s + BEAT * 2.5, .02 * gain, .4)
        if walk:
            nxt = CH[prog[(b + 1) % len(prog)]][0]
            line = [root, root + 4 if 'maj' in name else root + 3, root + 7, nxt + (1 if nxt < root else -1)]
            for q, m in enumerate(line): addst(mus, bass(hz(m)), s + q * BEAT, .16 * gain, -.1)
        if drums:
            for q in range(4):
                addst(mus, brush(BEAT * .9), s + q * BEAT, .035 * gain, .25)
                if q % 2: addst(mus, snap(), s + q * BEAT, .03 * gain, -.3)
                addst(mus, ride(), s + q * BEAT + (BEAT * swing if q % 2 else 0), .025 * gain, .45)
def melody(t0, notes, gain=1.0, inst=flute):
    for (b, m, d) in notes: addst(mus, inst(hz(m), d * BEAT), t0 + b * BEAT, .07 * gain, .1)

# story, 0 to 33.4
comp(0.0, int(SIL_A // BAR) - 1, gain=.9)
mel = [(0, 72, 1.5), (1.5, 74, .5), (2, 77, 2), (4, 76, 1.5), (5.5, 74, .5), (6, 72, 2), (8, 70, 1.5), (9.5, 72, .5), (10, 74, 2), (12, 72, 3)]
melody(0.4, mel, .8); melody(0.4 + 4 * BAR, [(b, m - 2, d) for b, m, d in mel], .7)
# the miscount: bass alone, then the stamp, then nothing
for k in range(int((SIL_A - 24.0) / BEAT)): addst(mus, bass(hz([41, 41, 40, 38][k % 4])), 24.0 + k * BEAT, .12, -.1)
# SAANS arrives, 34.6: a celesta glissando and a bright chord
for i, m in enumerate([77, 81, 84, 88, 89, 93]): addst(mus, celesta(hz(m)), SIL_B + 0.05 + i * .07, .05, (i - 3) * .15)
for m in CH['Bbmaj7'][1]: addst(mus, vib(hz(m + 12), 4.0), SIL_B + 0.5, .04)
# the three steps, each with its own vibraphone chord on the step stamp
comp(40.0, int((72.4 - 40.0) // BAR), prog=['Bbmaj7', 'Am7', 'Gm9', 'C13'], gain=.85)
for ts, ch in [(40.0, 'Fmaj9'), (49.0, 'Dm9'), (62.0, 'Ebmaj7')]:
    for m in CH[ch][1]: addst(mus, vib(hz(m + 12), 3.0), ts, .045)
    addst(mus, celesta(hz(CH[ch][1][-1] + 24)), ts + .05, .04)
# trust: half-time feel
comp(72.4, 3, prog=['Bbmaj7', 'Ebmaj7', 'Dm9'], gain=.75, drums=True, swing=.66)
# the walk: up a step, the melody returns, and the band lands on the final chord
comp(80.4, 3, prog=['Gm9', 'C13', 'Fmaj9'], gain=1.0)
melody(80.6, [(b, m + 2, d) for b, m, d in mel[:8]], .9)
for m in CH['Fmaj9'][1] + [72, 76]: addst(mus, vib(hz(m + 12), 5.5), 89.4, .045)
addst(mus, bass(hz(41), 3.0), 89.4, .2)
melody(90.2, [(0, 77, 2), (2, 81, 2), (4, 84, 4)], .6, inst=vib)

# ─────────── foley ───────────
fol = np.zeros((N, 2))
def tick(f=3200): d = .025; return norm(bp(noise(d), 2000, 7000) * env_exp(d, .002) + sine(f, d, .003) * .4)
def click(): d = .05; return norm(bp(noise(d), 1200, 5000) * env_exp(d, .004) + sine(900, d, .01) * .5)
def pencil(): d = .09; return norm(bp(noise(d), 2500, 8000) * np.sin(np.pi * t_(d) / d) ** .6 * (1 + .5 * np.sin(2 * np.pi * 120 * t_(d))))
def swish(d=.3, lo=600, hi=5000):
    n = noise(d); out = np.zeros_like(n); L = len(n); st = 480
    for i in range(0, L, st):
        u = i / L; f = lo * (hi / lo) ** u; w = min(st, L - i); out[i:i + w] = bp(n[max(0, i - 1500):i + w], f * .7, min(f * 1.3, SR / 2 - 100))[-w:]
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.5)
def paper(): return norm(swish(.35, 900, 7000) + bp(noise(.35), 300, 2000) * np.sin(np.pi * t_(.35) / .35) * .3)
def stamp(soft=False):
    d = .4; t = t_(d); x = sine(70, d, .06) + lp(noise(d), 900) * env_exp(d, .015) * .9 + sine(160, d, .03) * .4
    return norm(x) * (.6 if soft else 1)
def pop_(): d = .12; t = t_(d); f = 600 * (1 + 1.2 * np.exp(-t / .015)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .03))
def iris(): d = .4; return norm(swish(d, 300, 4000) * .8 + bp(noise(d), 4000, 9000) * env_exp(d, .1) * .2)
def knock(): d = .18; return norm(sine(220, d, .03) + lp(noise(d), 1500) * env_exp(d, .01) * .7)
def chime(): return norm(celesta(hz(84), 1.6) + celesta(hz(88), 1.6) * .7 + celesta(hz(91), 1.6) * .5)
def pip(): return norm(sine(hz(88), .2, .05))
def sparkle_(): return norm(sum(celesta(hz(m), .8) * (.5 ** i) for i, m in enumerate([96, 100, 103])))
def cough(soft=False):
    d = .32; t = t_(d); e = np.exp(-((t - .05) / .05) ** 2) + .6 * np.exp(-((t - .18) / .05) ** 2)
    return norm(bp(noise(d), 300, 2800) * e + sine(330, d, .05) * .2) * (.5 if soft else 1)
def fuss(): d = 1.6; t = t_(d); f = 420 + 80 * np.sin(2 * np.pi * 2.3 * t); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.1 * t)) ** 2 * np.sin(np.pi * t / d)) * .5
def place(): d = .3; return norm(sine(140, d, .05) + lp(noise(d), 700) * env_exp(d, .012))
def refuse(): d = .9; return norm(celesta(hz(79), d) + celesta(hz(75), d) * .7)
def step(): d = .12; return norm(lp(noise(d), 900) * env_exp(d, .02) + sine(90, d, .03) * .3)
def rings(): d = 1.8; return norm(sum(sine(hz(m), d, .5) * np.clip((t_(d) - i * .35) * 8, 0, 1) for i, m in enumerate([81, 84, 88])))
def count_(): out = np.zeros(int(.9 * SR)); [addst(np.zeros((1, 2)), np.zeros(1), 0)]; return out
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'pen': addst(fol, pencil() * 1.0, t, .05); addst(fol, pencil(), t + .2, .04)
    elif ty == 'swish': addst(fol, swish(.3), t, .05)
    elif ty == 'cough': addst(fol, cough(e.get('soft')), t, .16, .35)
    elif ty == 'iris': addst(fol, iris(), t, .08)
    elif ty == 'wipe': addst(fol, paper(), t, .08)
    elif ty == 'cut': addst(fol, paper(), t, .05)
    elif ty == 'pop': addst(fol, pop_(), t, .05, .2)
    elif ty == 'click': addst(fol, click(), t, .1)
    elif ty == 'tick': addst(fol, tick(3600 if e.get('soft') else 2800), t, .02 if e.get('soft') else .04, -.2)
    elif ty == 'pencil': addst(fol, pencil(), t, .035, .3)
    elif ty == 'knock': addst(fol, knock(), t, .1)
    elif ty == 'stamp': addst(fol, stamp(e.get('soft')), t, .3)
    elif ty == 'paper': addst(fol, paper(), t, .1)
    elif ty == 'sparkle': addst(fol, sparkle_(), t, .04)
    elif ty == 'place': addst(fol, place(), t, .22)
    elif ty == 'rings': addst(fol, rings(), t, .04)
    elif ty == 'count':
        for i in range(10): addst(fol, tick(2400 + 120 * i), t + i * .09, .04)
    elif ty == 'pip': addst(fol, pip(), t, .05)
    elif ty == 'chime': addst(fol, chime(), t, .07)
    elif ty == 'fuss': addst(fol, fuss(), t, .1, -.2)
    elif ty == 'refuse': addst(fol, refuse(), t, .07)
    elif ty == 'medal': addst(fol, stamp(True), t, .22); addst(fol, celesta(hz([84, 88, 91][e['i']]), 1.0), t + .03, .04)
    elif ty == 'step': addst(fol, step(), t, .05, rng.uniform(-.3, .3))
    elif ty == 'irisout': addst(fol, iris(), t, .1)

# ─────────── ambience: evening village, then a warm room ───────────
amb = np.zeros((N, 2)); room = lp(brown(DUR), 220) * .012
def birds(a, b, dens=.6):
    t = a
    while t < b:
        f0 = rng.uniform(2600, 4200); d = rng.uniform(.06, .14); x = t_(d)
        ch = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .25 * np.sin(2 * np.pi * 18 * x))) / SR) * np.sin(np.pi * x / d) ** 2
        addst(amb, ch, t, .006, rng.uniform(-.8, .8)); t += rng.exponential(1 / dens)
birds(0.2, 11.6, .9); birds(80.4, 88.6, .9)
breeze = lp(noise(DUR), 500) * .006
envV = ((tt < 11.8) | ((tt > 80.4) & (tt < 89))).astype(float)
amb[:, 0] += room * (1 - envV) + breeze * envV; amb[:, 1] += np.roll(room * (1 - envV) + breeze * envV, 37)

# ─────────── voice ───────────
lines = json.load(open(os.path.join(D, 'lines.json'), encoding='utf-8'))
durs = json.load(open(os.path.join(D, 'voices', 'dur.json')))
vox = np.zeros((N, 2)); vo_int = []; cues = []
for L in lines:
    t0 = VO[L['id']]; y, sr = sf.read(os.path.join(D, 'voices', L['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    y = resample_poly(y, SR, sr); y = compress(y / (np.abs(y).max() + 1e-9) * .9, .3, 3.0)
    if L.get('phone'):
        y = bp(y, 320, 5200, 3); y = y + np.concatenate([np.zeros(int(.011 * SR)), y])[:len(y)] * .18; y = norm(y, .9); addst(vox, y, t0, .42, .15)
    else: addst(vox, y, t0, .56)
    vo_int.append((t0, t0 + len(y) / SR))
    cues.append({'t0': round(t0, 3), 't1': round(t0 + max(1.8, durs[L['id']] + .6), 3), 'text': L['sub']})
for i in range(len(cues) - 1): cues[i]['t1'] = min(cues[i]['t1'], round(cues[i + 1]['t0'] - .05, 3))

# ─────────── mix ───────────
duck = np.ones(N)
for a, b in vo_int: s, e = int((a - .1) * SR), int((b + .15) * SR); duck[s:e] = 10 ** (-8 / 20)
duck = uniform_filter1d(duck, int(.15 * SR))
mix = mus * .6 * duck[:, None] + fol + amb + vox
a, b = int(SIL_A * SR), int(SIL_B * SR); f = int(.2 * SR)
mix[a - f:a] *= np.linspace(1, 0, f)[:, None] ** 2
fo = int(1.4 * SR); mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
mix[a:b] = 0   # the silence before SAANS arrives: everything, ambience included
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
sf.write(os.path.join(D, 'out', 'mix.wav'), mix.astype(np.float32), SR)
json.dump(cues, open(os.path.join(D, 'out', 'cues.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('mix.wav', mix.shape, 'peak %.3f' % np.abs(mix).max(), 'cues', len(cues))
