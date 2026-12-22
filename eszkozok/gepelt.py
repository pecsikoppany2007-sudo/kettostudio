"""A gépelt felirat átalakulása: a régi terminál betűinek (VT323, OFL) körvonala pontról pontra megfeleltetve az Unique betűinek.

Használat: python3 gepelt.py <VT323.ttf> <Unique-VF.ttf> <ki: js/gepelt.js>
Kimenet: betűnként a körvonalak pontpárjai [vt-x, vt-y, unique-x, unique-y], ezred emben, y lefelé.
"""
import json, sys
import numpy as np
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from shapely.geometry import Polygon, box
from shapely.geometry.polygon import orient
from shapely.ops import unary_union


class Sokszog(BasePen):
    """Körvonal sokszögként, a görbék finoman felosztva."""

    def __init__(self, gs):
        super().__init__(gs)
        self.k = []

    def _moveTo(self, p): self.k.append([p])
    def _lineTo(self, p): self.k[-1].append(p)
    def _closePath(self): pass

    def _curveToOne(self, a, b, c):
        p = self._getCurrentPoint()
        for t in np.linspace(0, 1, 13)[1:]:
            u = 1 - t
            self.k[-1].append(tuple(u**3 * p[i] + 3*u*u*t * a[i] + 3*u*t*t * b[i] + t**3 * c[i] for i in (0, 1)))


def korvonal(font, betu, hely=None):
    gs = font.getGlyphSet(location=hely) if hely else font.getGlyphSet()
    pen = Sokszog(gs)
    gs[font.getBestCmap()[ord(betu)]].draw(pen)
    m = 1000 / font['head'].unitsPerEm
    # nem nulla szabály: az egyik irány tölt, a másik kivág
    terulet = lambda r: sum(a[0]*b[1] - b[0]*a[1] for a, b in zip(r, r[1:] + r[:1])) / 2
    k = [r for r in pen.k if len(r) > 2]
    fo = np.sign(terulet(max(k, key=lambda r: abs(terulet(r)))))
    tele = unary_union([Polygon(r).buffer(0) for r in k if np.sign(terulet(r)) == fo])
    lyuk = [Polygon(r).buffer(0) for r in k if np.sign(terulet(r)) != fo]
    if betu == 'd' and not hely:                                          # a terminál d-jében a has csak a sarkával éri a szárat
        tele = tele.union(box(212, 296, 268, 344)).union(box(212, 56, 268, 104))
    tele = tele.buffer(4, join_style=2).buffer(-4, join_style=2)          # az egymáshoz érő képpont-sorok egy alakká olvadnak
    if lyuk:
        tele = tele.difference(unary_union(lyuk))
    reszek = sorted(getattr(tele, 'geoms', [tele]), key=lambda g: -g.area)
    ki = []
    for g in reszek:
        g = orient(g)
        ki.append(('kulso', np.array(g.exterior.coords[:-1]) * m))
        ki += [('belso', np.array(r.coords[:-1]) * m) for r in g.interiors if Polygon(r).area > 60]
    return ki


def surit(p, lepes):
    """A csúcsok megmaradnak, a hosszú élek közé pontok kerülnek."""
    ki = []
    for a, b in zip(p, np.roll(p, -1, 0)):
        n = max(1, int(np.ceil(np.hypot(*(b - a)) / lepes)))
        ki += [a + (b - a) * i / n for i in range(n)]
    return np.array(ki)


def parosit(a, b, da, db):
    """Ciklikus illesztés: minden pont a helyben és irányban legközelebbi párját kapja, a sorrend megmarad."""
    def egyseg(p, d): return (p - d[0]) / (d[1] - d[0])
    ua, ub = egyseg(a, da), egyseg(b, db)

    def irany(u):
        v = np.roll(u, -1, 0) - np.roll(u, 1, 0)
        return v / np.maximum(1e-6, np.hypot(*v.T))[:, None]
    ia, ib = irany(ua), irany(ub)
    alap = ((ua[:, None] - ub[None]) ** 2).sum(2) + .10 * (1 - (ia[:, None] * ib[None]).sum(2))
    legjobb = None
    for s in np.argsort(alap[0])[:14]:
        c = np.roll(alap, -s, 1)
        n, m = c.shape
        D = np.full((n, m), np.inf)
        D[0] = np.cumsum(c[0])
        for i in range(1, n):
            D[i, 0] = D[i-1, 0] + c[i, 0]
            for j in range(1, m):
                D[i, j] = c[i, j] + min(D[i-1, j-1], D[i-1, j], D[i, j-1])
        if legjobb is None or D[-1, -1] < legjobb[0]:
            legjobb = (D[-1, -1], s, D)
    _, s, D = legjobb
    i, j = len(a) - 1, len(b) - 1
    ut = [(i, j)]
    while i or j:
        v = []
        if i and j: v.append((D[i-1, j-1], i-1, j-1))
        if i: v.append((D[i-1, j], i-1, j))
        if j: v.append((D[i, j-1], i, j-1))
        _, i, j = min(v)
        ut.append((i, j))
    return np.array([[*a[i], *b[(j + s) % len(b)]] for i, j in ut[::-1]])


def ritkit(p, tures=.5):
    """Kihagyja azokat a párokat, amelyek mindkét alakban egyenesen fekszenek."""
    ki, a = [0], 0
    for i in range(2, len(p)):
        tav = 0
        for t in (0, 2):
            v, w = p[i, t:t+2] - p[a, t:t+2], p[a+1:i, t:t+2] - p[a, t:t+2]
            h = np.hypot(*v)
            tav = max(tav, (np.abs(v[0]*w[:, 1] - v[1]*w[:, 0]) / h if h > 1e-6 else np.hypot(*w.T)).max())
        if tav > tures or np.abs(p[i] - p[a]).max() > 170:
            a = i - 1
            ki.append(a)
    return p[ki + [len(p) - 1]]


def main(regi, uj, cel):
    vt, un = TTFont(regi), TTFont(uj)
    adat = {}
    for b in 'ketosudi':
        A, B = korvonal(vt, b), korvonal(un, b, {'wght': 700})
        fajta = lambda k: [n for n, _ in k]
        assert sorted(fajta(A)) == sorted(fajta(B)), (b, fajta(A), fajta(B))
        doboz = lambda k: (np.min([p.min(0) for _, p in k], 0), np.max([p.max(0) for _, p in k], 0))
        da, db = doboz(A), doboz(B)
        ki = []
        for f in ('kulso', 'belso'):
            for (_, p), (_, q) in zip([x for x in A if x[0] == f], [x for x in B if x[0] == f]):
                r = ritkit(parosit(surit(p, 24), surit(q, 24), da, db))
                r[:, [1, 3]] *= -1
                ki.append(np.round(r).astype(int).ravel().tolist())
        adat[b] = ki
        print(b, [len(k) // 4 for k in ki], 'doboz', *[np.round(d).astype(int).tolist() for d in (da[0], da[1], db[0], db[1])])
    open(cel, 'w').write('/* a gépelt felirat és a logó betűinek pontpárjai, készítette: eszkoz/gepelt.py */\n'
                         f"export const LEPTEK={vt['hmtx'][vt.getBestCmap()[ord('k')]][0] * 1000 // vt['head'].unitsPerEm};\nexport const PAROK={json.dumps(adat, separators=(',', ':'))};\n")


main(*sys.argv[1:4])
