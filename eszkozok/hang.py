"""A billentyűhangok elkészítése egy valódi mechanikus billentyűzet felvételéből.

Forrás: Hải Nguyễn, Mechvibes (MIT), a clackety npm-csomag csomagjaiban (lásd js/hang-licenc.txt).
Használat: python3 -I hang.py <clackety/dist/generated> <ki: js mappa>

A felvételekhez alig nyúlunk: minden betűnek a saját gombja szól, a hangszín marad. Csak a mély zúgás megy ki,
a gombok hangereje közelebb kerül egymáshoz, és a vágások helye lágyan elhalkul.
"""
import base64, json, re, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt

SR = 44100
KESZLET = {'minta': 'cherry-mx-red-pbt'}
GOMBOK = {**{c: 'Key' + c.upper() for c in 'abcdefghijklmnopqrstuvwxyz'}, **{str(n): f'Digit{n}' for n in range(10)},
          ' ': 'Space', 'enter': 'Enter', 'backspace': 'Backspace', ',': 'Comma', '.': 'Period', '-': 'Slash', 'ö': 'Semicolon', 'é': 'Quote'}


def ff(be, *arg):
    return subprocess.run(['ffmpeg', '-v', 'error', *arg], input=be, capture_output=True, check=True).stdout


def olvas(fajl):
    s = open(fajl).read()
    hang = base64.b64decode(re.search(r'"data":\s*"([^"]+)"', s).group(1))
    x = np.frombuffer(ff(hang, '-f', 'mp3', '-i', '-', '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'), np.float32).astype(float)
    x = sosfiltfilt(butter(2, 55, 'high', fs=SR, output='sos'), x)
    return x, json.loads(re.search(r'"keys":\s*(\{.*\})\s*\}\s*;', s, re.S).group(1))


def ero(s):
    """A hallott hangerő: a leghangosabb 15 ms energiája."""
    n = int(.015 * SR)
    return np.sqrt(np.convolve(s ** 2, np.ones(n) / n, 'same').max())


def vag(x, a, hossz, ki_ms):
    """Az ujj első érintésétől a lecsengés végéig, kattanásmentes szélekkel."""
    s = x[a:a + hossz].copy()
    elso = int(np.argmax(np.abs(s) > np.abs(s).max() * .10))
    s = s[max(0, elso - int(.0025 * SR)):]
    n = min(40, len(s))
    s[:n] *= np.linspace(0, 1, n)
    v = min(int(ki_ms / 1000 * SR), len(s) // 2)
    s[len(s) - v:] *= np.cos(np.linspace(0, np.pi / 2, v)) ** 2
    return s


def main(be, ki):
    for szam, nev in KESZLET.items():
        x, k = olvas(f'{be}/{nev}.js')
        le = {c: vag(x, *k[kod]['down'][0], 24) for c, kod in GOMBOK.items() if kod in k}
        # felengedés: a valóban hallható, tiszta felvételekből a tíz legjobb
        fel = sorted((vag(x, *h, 14) for g in k.values() for h in g['up'] if h[1] > 900), key=lambda s: -ero(s))
        fel = fel[4:24:2]
        kozep = np.median([ero(s) for s in le.values()])
        cel = .10
        for s in le.values():
            s *= cel / kozep * (kozep / ero(s)) ** .65                      # a gombok közti különbség harmada megmarad
        for s in fel:
            s *= cel * .42 / ero(s)
        reszek, hely, t = [np.zeros(int(.05 * SR))], {'fel': []}, int(.05 * SR)
        for c, s in [*le.items(), *(('fel', s) for s in fel)]:
            h = [round(t / SR, 4), round(len(s) / SR, 4)]
            if c == 'fel':
                hely['fel'].append(h)
            else:
                hely[c] = h
            reszek += [s, np.zeros(int(.018 * SR))]
            t += len(s) + int(.018 * SR)
        y = np.concatenate(reszek)
        cs = np.abs(y).max()
        y = np.where(np.abs(y) > .85, np.sign(y) * (.85 + .14 * np.tanh((np.abs(y) - .85) / .14)), y)
        mp3 = ff(y.astype(np.float32).tobytes(), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-b:a', '128k', '-f', 'mp3', '-')
        # az mp3-kódoló elején csúszás lehet: a böngésző az első hang kezdetéből számolja vissza
        n = int((hely['a'][0] + .03) * SR)
        kuszob = float(np.abs(y[:n]).max() * .35)
        kezdet = int(np.argmax(np.abs(y) > kuszob)) / SR
        with open(f'{ki}/hang-{szam}.js', 'w') as f:
            f.write(f'/* {nev}, készítette: eszkoz/hang.py, forrás és licenc: hang-licenc.txt */\n'
                    f'export const HELY={json.dumps(hely, ensure_ascii=False, separators=(",", ":"))};\nexport const KEZDET={kezdet:.5f},KUSZOB={kuszob:.4f};\n'
                    f"export const MINTA='{base64.b64encode(mp3).decode()}';\n")
        cs_ms = np.median([np.abs(s).argmax() for s in le.values()]) / SR * 1000
        print(szam, nev, f'{len(le)} gomb, {t / SR:.1f} s, csúcs {cs:.2f}, koppanás {cs_ms:.0f} ms, mp3 {len(mp3) // 1024} KB, felengedés {len(fel)} db {np.mean([len(s) for s in fel]) / SR * 1000:.0f} ms')


main(*sys.argv[1:3])
