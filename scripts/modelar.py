"""Esculpe os quatro aparelhos como sólidos (campos de distância) e grava as malhas.

Uso: python3 scripts/modelar.py [sphere|ultra|virto|lyric ...]
Requer numpy, scipy, scikit-image e fast-simplification.

Proporções e detalhes seguem as fotos oficiais. Eixos: y para cima, z para quem
olha. O aparelho atrás da orelha tem altura 2 e as costas (com o botão) em +z.
"""
import base64, json, os, sys
import numpy as np
import fast_simplification
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d
from skimage.measure import marching_cubes

SAIDA = 'src/assets/modelos'
os.makedirs(SAIDA, exist_ok=True)

# ------------------------------------------------------------------ ferramentas
def smax(a, b, k): h = np.clip(.5 - .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h + k * h * (1 - h)
def smin(a, b, k): return -smax(-a, -b, k)
def curva(*p): xs, ys = zip(*p); return PchipInterpolator(xs, ys, extrapolate=True)
def pilula(x, y, meia, r): return np.hypot(x, y - np.clip(y, -meia, meia)) - r
def grade(f, lo, hi, h):
    eixos = [np.arange(a, b + h, h, dtype=np.float32) for a, b in zip(lo, hi)]
    n = [len(e) for e in eixos]; v = np.empty(n, np.float32); passo = 24
    Y, Z = np.meshgrid(eixos[1], eixos[2], indexing='ij')
    for i in range(0, n[0], passo):
        X = eixos[0][i:i + passo, None, None]
        v[i:i + passo] = f(*np.broadcast_arrays(X, Y[None], Z[None]))
    return v
def grad(f, p, e=.0015):
    g = np.stack([f(*(p + np.eye(3)[i] * e).T) - f(*(p - np.eye(3)[i] * e).T) for i in range(3)], 1) / (2 * e)
    return g
def malha(f, lo, hi, h, tris, sombra=None):
    v = grade(f, lo, hi, h)
    p, t, _, _ = marching_cubes(v, 0, spacing=(h,) * 3); p = p + np.array(lo)
    if len(t) > tris: p, t = fast_simplification.simplify(p.astype(np.float32), t.astype(np.int32), target_count=tris, agg=2)
    p = p.astype(float)
    for _ in range(3):
        g = grad(f, p); q = np.maximum((g * g).sum(1), .05); p -= np.clip(f(*p.T) / q, -h, h)[:, None] * g
    g = grad(f, p, .003); n = g / np.maximum(np.linalg.norm(g, axis=1), 1e-6)[:, None]
    # Oclusão: quanto o próprio sólido fecha o espaço à frente de cada ponto.
    s = sombra or f; ao = np.zeros(len(p))
    for d, w in ((.02, .28), (.05, .30), (.1, .25), (.2, .17)): ao += w * np.clip(s(*(p + n * d).T) / d, 0, 1)
    a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]
    if (np.cross(b - a, c - a) * n[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return p, n, np.clip(ao, 0, 1), t
def tubo(caminho, r, lados=14, n=90):
    P = np.array(caminho, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; s /= s[-1]
    u = np.linspace(0, 1, n); from scipy.interpolate import CubicSpline
    c = CubicSpline(s, P); C = c(u); T = c(u, 1); T /= np.linalg.norm(T, axis=1)[:, None]
    N = np.cross(T[0], [.3, .9, .2]); N /= np.linalg.norm(N); V, M = [], []
    for i in range(n):
        N = N - T[i] * N.dot(T[i]); N /= np.linalg.norm(N); B = np.cross(T[i], N)
        for a in np.arange(lados) / lados * 2 * np.pi:
            d = N * np.cos(a) + B * np.sin(a); V.append(C[i] + d * r); M.append(d)
    t = [[i * lados + a, i * lados + (a + 1) % lados, (i + 1) * lados + b] for i in range(n - 1) for a in range(lados) for b in (a,)]
    t += [[i * lados + (a + 1) % lados, (i + 1) * lados + (a + 1) % lados, (i + 1) * lados + a] for i in range(n - 1) for a in range(lados)]
    return np.array(V), np.array(M), np.ones(len(V)), np.array(t)
def gravar(nome, partes):
    d = {}; q = lambda v, tp: base64.b64encode(np.ascontiguousarray(v).astype(tp).tobytes()).decode()
    for k, (p, n, ao, t) in partes.items():
        assert len(p) < 65536, k
        d[k] = dict(p=q(np.round(p * 8192), '<i2'), n=q(np.round(n * 127), 'i1'), o=q(np.round(ao * 255), 'u1'), t=q(t, '<u2'))
        print(f'  {nome}.{k}: {len(p)} pontos, {len(t)} faces')
    json.dump(d, open(f'{SAIDA}/{nome}.json', 'w')); print(nome, os.path.getsize(f'{SAIDA}/{nome}.json') // 1024, 'KB')

# ------------------------------------------------- aparelhos atrás da orelha
def retro(nome, W, D, botao, ressalto, corte):
    w, d = curva(*W), curva(*D)
    zc = lambda y: .10 - .30 * ((y + .15) / 1.15) ** 2
    tampa = lambda y: np.maximum(1 - np.clip((-.50 - y) / .50, 0, 1) ** 2.5, 1e-5) ** (1 / 2.5) * np.maximum(1 - np.clip((y - .62) / .38, 0, 1) ** 2.1, 1e-5) ** (1 / 2.1)
    corta = curva(*corte)
    costas = lambda y: zc(y) + d(y) * tampa(y)  # linha das costas, sem corte
    by, bm, br = botao
    def bruto(x, y, z):
        y = np.clip(y, -1.2, 1.2); c = tampa(y); a, b = w(y) * c, d(y) * c
        n = 2.35; r = (np.abs(x / a) ** n + np.abs((z - zc(y)) / b) ** n) ** (1 / n)
        return np.clip((r - 1) * np.minimum(a, b), -1, 1)
    painel = lambda x, y: zc(y) + d(y) * corta(y) - .35 * x * x
    def casco(x, y, z):
        f = bruto(x, y, z)
        f = np.where(np.abs(y) > .995, np.maximum(f, np.abs(y) - 1), f)
        return smax(f, z - painel(x, y), .035)
    # altura das costas em x = 0, tabelada, para apoiar botão, luz e furos
    ys = np.linspace(-.98, .98, 240); zs = np.linspace(-.6, .8, 2801)
    def raiz(y):
        f = casco(0 * zs, 0 * zs + y, zs); i = np.nonzero(f < 0)[0].max(); return zs[i] + (zs[i + 1] - zs[i]) * f[i] / (f[i] - f[i + 1])
    topo = gaussian_filter1d(np.array([raiz(y) for y in ys]), 4)
    sup = PchipInterpolator(ys, topo, extrapolate=True); inc = lambda y: np.interp(y, ys, np.gradient(topo, ys))
    comp = lambda y: 1 / np.sqrt(1 + inc(y) ** 2)
    curv = 1.15
    def corpo(x, y, z):
        f = casco(x, y, z); s = sup(np.clip(y, -.97, .97)) - curv * x * x; prof = (z - s) * comp(y)
        # rebaixo do botão
        f = smax(f, -np.maximum(pilula(x, y - by, bm, br + .013), -prof - .085), .016)
        # microfones: dois no alto e dois no meio
        for yy, m, r, xx in ((.80, .006, .024, .118), (-.03, .032, .025, .165)):
            f = smax(f, -np.maximum(pilula(np.abs(x) - xx, y - yy, m, r), -prof - .10), .014)
        # contatos de recarga, na base
        cy, cz = -.80, .10
        f = smax(f, -np.maximum(np.hypot(y - cy, z - cz) - .026, .10 - np.abs(x)), .008)
        return f
    def tecla(x, y, z):
        v = np.clip((y - by) / (bm + br), -1, 1)
        alto = ressalto[0] + ressalto[1] * np.exp(-((v - .62) / .24) ** 2) + ressalto[2] * np.exp(-((v + .70) / .17) ** 2)
        s = sup(np.clip(y, -.97, .97)); prof = (z - (s + alto - (1.7 + 3 * alto) * x * x)) * comp(y)
        f = smax(pilula(x, y - by, bm, br), prof, .032)
        f = smax(f, -np.maximum(pilula(x, y - by - .02, .042, .020), -prof - .006), .003)
        return np.maximum(f, -prof - .16)
    def luz(x, y, z):
        s = sup(np.clip(y, -.97, .97)); prof = (z - (s + ressalto[0] - .003 - 1.7 * x * x)) * comp(y)
        return smax(np.maximum(pilula(x, y - by - .02, .041, .0185), -prof - .03), prof, .004)
    fundo = lambda x, y, z: np.minimum(corpo(x, y, z), tecla(x, y, z))
    contato = lambda x, y, z: np.maximum(np.hypot(y + .80, z - .10) - .022, np.abs(np.abs(x) - (w(-.8) * tampa(np.array(-.8)) - .035)) - .012)
    lo, hi = (-.36, -1.03, -.55), (.36, 1.03, .66)
    zt = zc(.93)
    fio = [(0, .93, zt - .02), (0, 1.06, zt - .10), (-.01, 1.13, zt - .28), (-.03, 1.06, zt - .50), (-.05, .82, zt - .66), (-.07, .50, zt - .74), (-.09, .20, zt - .78), (-.12, -.02, zt - .84)]
    e = np.array(fio[-1]); ex = np.array([-.42, -.30, -.86]); ex /= np.linalg.norm(ex)
    def eixo(x, y, z): q = np.stack([x - e[0], y - e[1], z - e[2]], -1); a = q @ ex; return a, np.sqrt(np.maximum((q * q).sum(-1) - a * a, 0))
    def receptor(x, y, z): a, r = eixo(x, y, z); return smin(np.hypot(np.maximum(np.abs(a - .15) - .13, 0), r) - .068, np.hypot(np.maximum(np.abs(a - .33) - .05, 0), r) - .035, .02)
    perfil = curva((.12, .175), (.2, .185), (.3, .16), (.38, .10), (.43, .03))
    def oliva(x, y, z):
        a, r = eixo(x, y, z); R = perfil(np.clip(a, .12, .43)); return np.maximum(np.abs(r - R) - .007, np.maximum(.12 - a, a - .425)) * .75
    lb, hb = e - .62, e + np.array([.3, .3, .2])
    gravar(nome, dict(corpo=malha(corpo, lo, hi, .005, 56000, fundo), tecla=malha(tecla, (-.16, by - .5, -.1), (.16, by + .5, .75), .0045, 12000),
        luz=malha(luz, (-.04, by - .1, 0), (.04, by + .12, .75), .003, 700), contato=malha(contato, (-.36, -.86, .04), (.36, -.74, .16), .004, 700),
        fio=tubo(fio, .021), alma=tubo(fio, .0055, 6), receptor=malha(receptor, lb, hb, .01, 2600), oliva=malha(oliva, lb, hb, .006, 7000)))

def sphere():
    retro('sphere', [(-1.2, .285), (-.6, .29), (-.2, .28), (.3, .235), (.7, .20), (1.2, .19)],
        [(-1.2, .42), (-.6, .43), (-.2, .425), (.3, .36), (.7, .28), (1.2, .24)],
        (.43, .222, .108), (.018, .016, .018), [(-1.2, .80), (-.7, .82), (-.3, .88), (.1, .97), (.4, 1.03), (1.2, 1.05)])
def ultra():
    retro('ultra', [(-1.2, .30), (-.6, .31), (-.2, .30), (.3, .265), (.7, .235), (1.2, .22)],
        [(-1.2, .41), (-.6, .43), (-.2, .43), (.3, .375), (.7, .30), (1.2, .26)],
        (.41, .222, .115), (.034, .058, .030), [(-1.2, .78), (-.7, .80), (-.3, .87), (.1, .97), (.4, 1.03), (1.2, 1.05)])

# ------------------------------------------------------------- dentro da orelha
def virto():
    # contorno da placa, lido na foto frontal (graus, raio)
    g = [(0, .99), (25, .98), (50, .90), (75, .82), (100, .82), (125, .86), (150, .86), (180, .80), (205, .82), (228, 1.0), (245, 1.0), (265, .90), (290, .88), (315, .93), (340, .97)]
    A = np.radians(np.r_[[a - 360 for a, _ in g], [a for a, _ in g], [a + 360 for a, _ in g]]); R = np.tile([r for _, r in g], 3)
    from scipy.interpolate import CubicSpline
    raio = CubicSpline(A, R)
    cont = lambda x, y, e=0.: (np.hypot(x, y) - raio(np.arctan2(y, x)) - e) * .93
    face = lambda x, y: .30 - .13 * (x * x + y * y)
    def casco(x, y, z):
        # placa e molde: afina e desvia para trás até virar o canal
        t = np.clip((.25 - z) / 1.25, 0, 1); dx, dy = -.42 * t ** 1.3, .06 * t
        k = 1 - .52 * t ** 1.35
        f = cont((x - dx) / k, (y - dy) / k) * k
        f = smax(f, -(z + .62), .30)
        canal = np.sqrt(((x + .50) / .36) ** 2 + ((y - .08) / .42) ** 2); canal = (canal - 1) * .36
        canal = smax(canal, np.abs(z + .75) - .58, .22)
        f = smin(f, canal, .22)
        # vinco macio logo atrás da placa
        f = f + .030 * np.exp(-((z - .02) / .075) ** 2) * np.clip(1 - np.abs(z - .02), 0, 1)
        return smax(f, z - face(x, y), .085)
    def corpo(x, y, z):
        f = casco(x, y, z); p = z - face(x, y)
        f = smax(f, -np.maximum(pilula(y - .60, x, .105, .088), -p - .10), .035)      # poço do botão
        v = np.array([-.66, -.80, .02]); u = np.array([-.35, -.45, .82]); u /= np.linalg.norm(u)   # ventilação
        q = np.stack([x - v[0], y - v[1], z - v[2]], -1); s = q @ u
        f = smax(f, -np.maximum(np.sqrt(np.maximum((q * q).sum(-1) - s * s, 0)) - .062, np.abs(s) - .42), .035)
        return f
    tecla = lambda x, y, z: smax(pilula(y - .60, x, .10, .064), z - face(x, y) - .035 + 1.6 * (y - .60) ** 2, .03)
    def tecla2(x, y, z): return np.maximum(tecla(x, y, z), .10 - z)
    gravar('virto', dict(corpo=malha(corpo, (-1.12, -1.12, -1.45), (1.12, 1.12, .42), .009, 46000, lambda x, y, z: np.minimum(corpo(x, y, z), tecla2(x, y, z))),
        tecla=malha(tecla2, (-.2, .5, .05), (.2, .7, .42), .005, 3000)))

# --------------------------------------------------------- dentro do canal: Lyric
def lyric():
    # eixo em z: a boca com o microfone olha para +z
    frente = curva((-.42, .50), (-.30, .72), (-.05, .80), (.2, .765), (.5, .62), (.8, .455), (.95, .39), (1.05, .36), (1.4, .33))
    tras = curva((-1.5, .3), (-1.12, .52), (-.95, .72), (-.7, .82), (-.45, .77), (-.2, .55), (0, .4))
    def foma(x, y, z):
        r = np.hypot(x * 1.17, y)
        a = smax((r - frente(np.clip(z, -.42, 1.4))) * .78, np.abs(z - .33) - .72, .09)
        b = smax((r - tras(np.clip(z, -1.5, 0))) * .78, np.abs(z + .66) - .47, .16)
        f = smin(a, b, .035)
        return smax(f, -np.maximum(np.sqrt((x / .225) ** 2 + ((y + .02) / .325) ** 2) * .225 - .225, .42 - z), .035)
    nucleo = lambda x, y, z: smin(np.sqrt(x * x + ((y + .13) * .92) ** 2 + ((z - .70) * .8) ** 2) - .150, np.maximum(np.hypot(x, y + .02) - .19, np.abs(z - .46) - .05), .03)
    mic = lambda x, y, z: smax(np.hypot(x, y - .125) - .122, np.abs(z - .77) - .13, .03)
    def aro(x, y, z):
        r = np.hypot(x, y - .125); f = np.abs(r - .092) - .009
        for a in (90, 210, 330):
            c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); u = x * c + (y - .125) * s; v = -x * s + (y - .125) * c
            f = np.minimum(f, np.maximum(np.abs(v) - .008, np.maximum(-u, u - .09)))
        return np.maximum(f, np.abs(z - .905) - .012)
    laco = [(.03, .02, -1.05), (.10, .07, -1.30), (.15, .12, -1.52), (.06, .15, -1.66), (-.06, .13, -1.62), (-.10, .06, -1.42), (-.03, .0, -1.05)]
    gravar('lyric', dict(espuma=malha(foma, (-.78, -.9, -1.2), (.78, .9, 1.12), .0125, 26000), nucleo=malha(nucleo, (-.22, -.32, .38), (.22, .2, .92), .009, 3000),
        mic=malha(mic, (-.15, -.02, .6), (.15, .28, .93), .007, 2500), aro=malha(aro, (-.12, 0, .88), (.12, .25, .93), .0035, 2500), laco=tubo(laco, .011, 10)))

for m in sys.argv[1:] or ['sphere', 'ultra', 'virto', 'lyric']: globals()[m]()
