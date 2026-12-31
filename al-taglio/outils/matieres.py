"""Matières du comptoir : planche en hêtre et ardoise raccordable. usage : python3 matieres.py <dossier>"""
import cv2, numpy as np, sys
o = sys.argv[1]; r = np.random.default_rng(7)
def bruit(h, w, fx, fy, per=False):
    a = r.random((max(2, int(fy)), max(2, int(fx)))).astype(np.float32)
    if per: a = np.pad(a, 3, mode='wrap'); s = cv2.resize(a, (int(w * a.shape[1] / (a.shape[1] - 6)), int(h * a.shape[0] / (a.shape[0] - 6))), interpolation=cv2.INTER_CUBIC); y, x = (s.shape[0] - h) // 2, (s.shape[1] - w) // 2; return s[y:y + h, x:x + w]
    return cv2.resize(a, (w, h), interpolation=cv2.INTER_CUBIC)
N = 640; y, x = np.mgrid[0:N, 0:N].astype(np.float32); c = (N - 1) / 2; d = np.hypot(x - c, y - c)
lames = [0, 118, 236, 338, 470, 560, N]; bois = np.zeros((N, N, 3), np.float32)
for i in range(len(lames) - 1):
    a, b = lames[i], lames[i + 1]; w = b - a; ond = bruit(N, w, 2, 3) * 26; veine = np.sin((x[:, a:b] + ond + r.random() * 60) * .42 + bruit(N, w, 3, 4) * 7) * .5 + .5
    fil = bruit(N, w, w / 2, 14); t = .5 * veine + .5 * fil; base = np.array([228, 190, 138]) * r.uniform(.95, 1.04)
    bois[:, a:b] = base * (1.05 - .16 * t)[..., None]; bois[:, a:a + 1] *= .82
pores = (r.random((N // 14, N)) > .93).astype(np.float32); pores = cv2.GaussianBlur(cv2.resize(pores, (N, N), interpolation=cv2.INTER_NEAREST), (0, 0), .7); bois *= (1 - .13 * pores)[..., None]
R = N / 2 - 5; bord = np.clip((R - d) / 9, 0, 1); ang = np.arctan2(y - c, x - c); lum = np.cos(ang + 2.27)            # chanfrein éclairé en haut à gauche
bois *= (1 + (1 - bord) * .2 * lum)[..., None]; bois *= (1 - .06 * (d / R) ** 3)[..., None]
al = np.clip(R - d + .5, 0, 1) * 255; im = np.dstack([np.clip(bois, 0, 255), al]).astype(np.uint8); cv2.imwrite(o + '/planche-bois.webp', cv2.cvtColor(im, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 82])
M = 512; n = .5 * bruit(M, M, 5, 4, True) + .25 * bruit(M, M, 16, 9, True) + .15 * bruit(M, M, 60, 26, True) + .1 * bruit(M, M, 200, 120, True)
n = (n - n.mean()) / n.std(); L = 45 + 2.6 * n + r.normal(0, 1.1, (M, M)); ard = np.dstack([L * .94, L * 1.02, L * 1.08]); cv2.imwrite(o + '/ardoise-fond.webp', cv2.cvtColor(np.clip(ard, 0, 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 90])
