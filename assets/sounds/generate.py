"""Original soft, child-friendly UI sounds. CC0. Python standard library only.
Voices are warm mallet/bell tones (a few sine partials with their own decay), a light echo and gentle fades.
Run: python3 generate.py  -> click.wav, error.wav, success.wav, pageturn.wav"""
import math, wave, struct, random
from pathlib import Path
RATE = 32000
ROOT = Path(__file__).parent

def mallet(buf, start, freq, length, amp, bright=1.0):
    """Marimba/glockenspiel-like note: soft attack, partials that die away faster than the fundamental."""
    parts = [(1, 1.0, 1.0), (2.0, .30 * bright, 2.2), (3.01, .12 * bright, 3.5), (4.2, .05 * bright, 5.0)]
    n0 = int(start * RATE)
    for i in range(int(length * RATE)):
        j = n0 + i
        if j >= len(buf): break
        x = i / RATE
        attack = min(x / .006, 1)
        v = 0
        for mult, a, decay in parts:
            v += a * math.exp(-x * decay * 5.5 / length) * math.sin(2 * math.pi * freq * mult * x)
        tail = min(1, (length - x) / .03)
        buf[j] += amp * attack * tail * v

def echo(buf, delay=.13, gain=.28, times=2):
    out = buf[:]
    for k in range(1, times + 1):
        d = int(delay * k * RATE)
        for i in range(len(buf) - d):
            out[i + d] += buf[i] * gain ** k
    return out

def smooth_noise(n, cutoff_hi, seed):
    rnd = random.Random(seed); lo = 0.0; out = []
    for _ in range(n):
        lo += (rnd.uniform(-1, 1) - lo) * cutoff_hi
        out.append(lo)
    return out

def save(name, buf, peak=.55):
    m = max(1e-9, max(abs(v) for v in buf))
    k = min(1, peak / m) if m > peak else 1
    k = peak / m
    fade = int(.01 * RATE)
    for i in range(fade):
        buf[-1 - i] *= i / fade
    with wave.open(str(ROOT / (name + '.wav')), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v * k)) * 32767)) for v in buf))

def blank(sec): return [0.0] * int(sec * RATE)

# Correct: a bright, happy rising run of bells ending on a warm chord. Clearly different from the wrong cue.
b = blank(1.7)
for t, f in [(0, 523.25), (.09, 659.25), (.18, 783.99), (.30, 1046.5)]:
    mallet(b, t, f, .55, .5, 1.1)
for f, a in [(523.25, .3), (659.25, .28), (783.99, .3), (1046.5, .22)]:
    mallet(b, .46, f, 1.1, a, .8)
mallet(b, .50, 2093, .5, .08, 1.4)   # little sparkle on top
save('success', echo(b, .16, .22, 2), .55)

# Wrong: two soft, rounded notes stepping down ("oh-oh"), low and gentle, no buzz. Clearly "not quite", never scary.
b = blank(.75)
mallet(b, 0, 392.0, .32, .5, .45)
mallet(b, .2, 311.13, .5, .5, .45)
save('error', echo(b, .11, .2, 1), .42)

# Button tap: a tiny round "tok" like a water drop.
b = blank(.16)
for i in range(int(.14 * RATE)):
    x = i / RATE; f = 700 + 380 * math.exp(-x * 40)
    b[i] += math.sin(2 * math.pi * f * x) * math.exp(-x * 38) * min(x / .003, 1)
mallet(b, 0, 1400, .08, .12, 1)
save('click', b, .38)

# Page turn: a soft paper swish (band-limited noise that opens up and fades) with a gentle settle at the end.
dur = .85
n = int(dur * RATE)
b = blank(dur + .05)
a = smooth_noise(n, .30, 7); c = smooth_noise(n, .06, 11)
for i in range(n):
    x = i / n
    env = math.sin(math.pi * min(1, x * 1.05)) ** 1.6
    mix = c[i] * (1 - x) + a[i] * x * .9          # starts breathy/low, ends airy
    b[i] += mix * env * .9
for i in range(n):                                   # faint paper crinkle in the middle
    x = i / n
    if .25 < x < .6 and random.Random(i).random() < .004:
        for k in range(int(.012 * RATE)):
            if i + k < len(b): b[i + k] += (random.Random(i * 7 + k).uniform(-1, 1)) * math.exp(-k / (.003 * RATE)) * .35
mallet(b, dur - .12, 196.0, .22, .12, .3)           # soft thud as the page lands
save('pageturn', b, .5)
