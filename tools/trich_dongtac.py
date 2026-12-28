# Trích động tác người thành góc xoay thân và hướng tay chân, để áp cho mọi bộ xương trong game.
# Đi: CMU Motion Capture (quay người thật). Đứng: tự dựng. Ngã, cử chỉ nói chuyện: Quaternius Universal Animation Library (CC0).
# trich_dongtac.py <thư mục bvh> <tệp .gltf> <tệp ra .js>
import json, sys, os, base64, numpy as np
MC, P, RA = sys.argv[1:4]; r = lambda a: [round(float(x), 4) for x in a]; dv = lambda a: a / np.linalg.norm(a)
def quat(M):
    M = M[:3, :3] / np.linalg.norm(M[:3, :3], axis=0); K = np.array([[M[0,0]-M[1,1]-M[2,2], 0, 0, 0], [M[0,1]+M[1,0], M[1,1]-M[0,0]-M[2,2], 0, 0], [M[0,2]+M[2,0], M[1,2]+M[2,1], M[2,2]-M[0,0]-M[1,1], 0], [M[2,1]-M[1,2], M[0,2]-M[2,0], M[1,0]-M[0,1], M[0,0]+M[1,1]+M[2,2]]]); w, V = np.linalg.eigh(K, 'L'); q = V[:, -1]; return q if q[3] >= 0 else -q
def ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
XOAY = ['hong', 'lung', 'nguc', 'dau', 'chanT', 'chanP']; HUONG = [k + s for s in 'TP' for k in ('vai', 'khuyu', 'tay', 'dui', 'goi')]
# ---------- BVH
def bvh(f):
    L = open(f).read().split('\n'); J = []; ch = []; i = 0; cha = []; n = 0
    while 'MOTION' not in L[i]:
        w = L[i].split()
        if w and w[0] in ('ROOT', 'JOINT', 'End'): J.append({'ten': w[1], 'cha': cha[-1] if cha else -1, 'kenh': [], 'o': None}); cha.append(len(J) - 1)
        elif w and w[0] == 'OFFSET': J[cha[-1]]['o'] = np.array(list(map(float, w[1:])))
        elif w and w[0] == 'CHANNELS': J[cha[-1]]['kenh'] = [(n + k, c) for k, c in enumerate(w[2:])]; n += int(w[1])
        elif w and w[0] == '}': cha.pop()
        i += 1
    dt = float(L[i + 2].split()[-1]); D = np.array([list(map(float, l.split())) for l in L[i + 3:] if l.strip()]); N = len(D); R, X = [], []
    for j in J:
        M = np.tile(np.eye(3), (N, 1, 1)); t = np.tile(j['o'], (N, 1))
        for c, k in j['kenh']:
            if 'pos' in k: t[:, 'XYZ'.index(k[0])] = D[:, c]
            else:
                a = np.radians(D[:, c]); m = np.tile(np.eye(3), (N, 1, 1)); u, v = {'X': (1, 2), 'Y': (2, 0), 'Z': (0, 1)}[k[0]]; m[:, u, u] = m[:, v, v] = np.cos(a); m[:, u, v] = -np.sin(a); m[:, v, u] = np.sin(a); M = M @ m
        if j['cha'] >= 0: q = j['cha']; X.append(X[q] + np.einsum('nij,nj->ni', R[q], t)); R.append(R[q] @ M)
        else: X.append(t); R.append(M)
    ten = {j['ten']: i for i, j in enumerate(J) if j['ten'] != 'Site'}; return dt, {k: R[i][1:] for k, i in ten.items()}, {k: X[i][1:] for k, i in ten.items()} # khung 0 là tư thế chữ T thêm vào
TEN = {'hong': 'Hips', 'lung': 'Spine', 'nguc': 'Spine1', 'dau': 'Head', 'chanT': 'LeftFoot', 'chanP': 'RightFoot'}; KHUC = {}
for s, A in (('T', 'Left'), ('P', 'Right')): KHUC.update({'vai' + s: (A + 'Arm', A + 'ForeArm'), 'khuyu' + s: (A + 'ForeArm', A + 'Hand'), 'tay' + s: (A + 'ForeArm', A + 'Hand'), 'dui' + s: (A + 'UpLeg', A + 'Leg'), 'goi' + s: (A + 'Leg', A + 'Foot')})
def dai(X): return np.median(np.linalg.norm(X['LeftUpLeg'] - X['LeftLeg'], axis=1) + np.linalg.norm(X['LeftLeg'] - X['LeftFoot'], axis=1))
def bien(R, X, ids, quay, goc, chan): # một dãy khung (n x số thành phần), đã xoay cho mặt nhìn +Z
    ra = []
    for i in ids:
        Q = ry(-quay[i] if np.ndim(quay) else -quay); g = goc[i] if goc.ndim > 1 else goc; v = list(Q @ (X['Hips'][i] - g) / chan)
        for k in XOAY: v += list(quat(Q @ R[TEN[k]][i] @ (BAN[k[-1]] if k[:4] == 'chan' else np.eye(3))))
        for k in HUONG: a, b = KHUC[k]; v += list(Q @ dv(X[b][i] - X[a][i]))
        ra.append(v)
    return np.array(ra)
def khep(K, n): # khép vòng: n khung cuối trộn dần sang n khung ngay trước đoạn
    m = len(K) - n; A = K[n:].copy()
    for k in range(n):
        w = (k + 1) / (n + 1); w = w * w * (3 - 2 * w); b = K[k].copy()
        for q in range(len(XOAY)):
            s = slice(3 + q * 4, 7 + q * 4)
            if A[m - n + k][s] @ b[s] < 0: b[s] = -b[s]
        A[m - n + k] = A[m - n + k] * (1 - w) + b * w
    return chuan(A)
def chuan(A):
    for v in A:
        for q in range(len(XOAY)): v[3 + q * 4:7 + q * 4] = dv(v[3 + q * 4:7 + q * 4])
        for q in range(len(HUONG)): s = 3 + len(XOAY) * 4 + q * 3; v[s:s + 3] = dv(v[s:s + 3])
    return A
ra = {}
# ---------- đi bộ: một chu kỳ khép kín nhất
dt, R, X = bvh(f'{MC}/07_01.bvh'); N = len(X['Hips']); L = dai(X); H = X['Hips']; d = H[-1] - H[0]; quay = np.arctan2(d[0], d[2]); tien = (H - H[0]) @ dv(np.array([d[0], 0, d[2]]))
# bàn chân phẳng lúc trụ: góc nghỉ của khớp cổ chân, lấy trung vị các khung mũi và gót cùng đứng yên
BAN = {}
for s, A in (('T', 'Left'), ('P', 'Right')):
    v = np.linalg.norm(np.gradient(X[A + 'Foot'], axis=0), axis=1) + np.linalg.norm(np.gradient(X[A + 'ToeBase'], axis=0), axis=1); ids = np.argsort(v)[:max(6, N // 12)]; F = [ry(-quay) @ R[A + 'Foot'][i] for i in ids]; pit = np.median([np.arctan2(-f[1, 2], f[2, 2]) for f in F]); lan = np.median([np.arctan2(f[1, 0], f[0, 0]) for f in F]); print('ban chan', s, 'ngua', np.degrees(pit), 'lan', np.degrees(lan))
    c, z = np.cos(-pit), np.sin(-pit); BAN[s] = np.array([[1, 0, 0], [0, c, -z], [0, z, c]])
G = np.concatenate([(X[k] - H) / L for k in ('LeftFoot', 'RightFoot', 'LeftHand', 'RightHand', 'LeftLeg', 'RightLeg')], 1); hay = min(((np.linalg.norm(G[a] - G[a + n]) + np.linalg.norm((G[a + 1] - G[a]) - (G[a + n + 1] - G[a + n])) * 8, a, n) for n in range(int(.85 / dt), int(1.4 / dt)) for a in range(10, N - n - 2))); print('chu ky', hay, 'giay', hay[2] * dt, 'toc do m/s theo chan .83m', (tien[hay[1] + hay[2]] - tien[hay[1]]) / L * .83 / (hay[2] * dt))
_, a, n = hay; m = min(10, a); g = np.stack([H[:, 0], 0 * H[:, 1], H[:, 2]], 1); du = dv(np.array([d[0], 0, d[2]])); w = np.array([dv(d)[2], 0, -dv(d)[0]]); lech = (H - H[0]) @ w; p = np.polyfit(range(N), lech, 1); g = np.outer(tien, du) + np.outer(np.polyval(p, range(N)), w) + H[0] * [1, 0, 1]
K = khep(bien(R, X, range(a - m, a + n), quay, g, L), m); t = tien[a:a + n + 1]; B = 32; f = np.arange(B) * n / B; i = f.astype(int); u = (f - i)[:, None]; K2 = np.vstack([K, K[:1]])
for q in range(1, len(K2)):
    for e in range(len(XOAY)):
        s = slice(3 + e * 4, 7 + e * 4)
        if K2[q][s] @ K2[q - 1][s] < 0: K2[q][s] *= -1
K = chuan(K2[i] * (1 - u) + K2[i + 1] * u); ra['di'] = {'dai': r([n * dt])[0], 'di': r((np.interp(np.arange(B + 1) * n / B, range(n + 1), t) - t[0]) / L), 'k': K}; print('quang/vong', ra['di']['di'][-1])
# ---------- đứng chờ: tự dựng (các đoạn quay sẵn đều khuỵu gối hoặc ngả người). Bàn chân cố định, hông dồn trọng tâm qua lại, thở, ngó quanh
def qx(x=0, y=0, z=0): # góc nhỏ, độ
    a = np.radians([x, y, z]) / 2; return dv(np.array([a[0], a[1], a[2], 1.]))
K = []; n = 96
for f in range(n):
    t = 2 * np.pi * f / n; dx = .045 * np.sin(t); dz = .008 * np.sin(2 * t + 1); tho = np.sin(3 * t); v = [dx, 0, dz]
    for q in (qx(0, 2 * np.sin(t), 1.5 * np.sin(t)), qx(1 + .4 * tho, 1 * np.sin(t), -.5 * np.sin(t)), qx(1 - .9 * tho, 0, -1 * np.sin(t)), qx(2 + 1.5 * np.sin(2 * t), 14 * np.sin(t + .6) + 5 * np.sin(2 * t), 0), qx(0, 7), qx(0, -7)): v += list(q)
    for s in (1, -1):
        v += list(dv(np.array([s * (.17 + .006 * tho), -1, -.03 + .015 * np.sin(t + s)]))) + list(dv(np.array([s * .05, -1, .17 + .02 * np.sin(t + s)]))) + list(dv(np.array([0, -1, .12]))); d = np.array([s * .05 - dx, -1, -dz])
        v += list(dv(d + [0, 0, .035])) + list(dv(d - [0, 0, .035]))
    K.append(v)
ra['dung'] = {'dai': 9.6, 'k': chuan(np.array(K))}
# ---------- Quaternius: ngã, và tay lúc nói chuyện
j = json.load(open(P)); A = j['accessors']; BV = j['bufferViews']; NO = j['nodes']; BU = [base64.b64decode(b['uri'].split(',')[1]) if b['uri'].startswith('data:') else open(os.path.join(os.path.dirname(P), b['uri']), 'rb').read() for b in j['buffers']]
def acc(i): a = A[i]; v = BV[a['bufferView']]; n = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]; return np.frombuffer(BU[v['buffer']], np.float32, a['count'] * n, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, n)
cha = {c: i for i, q in enumerate(NO) for c in q.get('children', [])}; ten = {q.get('name'): i for i, q in enumerate(NO)}
def mat(t, q, s): x, y, z, w = q; M = np.eye(4); M[:3, :3] = np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]]) * s; M[:3, 3] = t; return M
def the(kenh, t):
    nho = {}
    def g(i):
        if i in nho: return nho[i]
        q = NO[i]; v = {'translation': np.array(q.get('translation', [0, 0, 0.])), 'rotation': np.array(q.get('rotation', [0, 0, 0, 1.])), 'scale': np.array(q.get('scale', [1, 1, 1.]))}
        for p in v:
            if (i, p) in kenh:
                T, V = kenh[i, p]; k = int(np.clip(np.searchsorted(T, t) - 1, 0, len(T) - 1)); m = min(k + 1, len(T) - 1); f = 0 if m == k else np.clip((t - T[k]) / (T[m] - T[k]), 0, 1); b = V[m] if p != 'rotation' or V[k] @ V[m] >= 0 else -V[m]; v[p] = V[k] + (b - V[k]) * f
                if p == 'rotation': v[p] = dv(v[p])
        M = mat(v['translation'], v['rotation'], v['scale']); nho[i] = g(cha[i]) @ M if i in cha else M; return nho[i]
    return g
nghi = the({}, 0); vt = lambda g, q: g(ten[q])[:3, 3]; XQ = {'hong': 'DEF-hips', 'lung': 'DEF-spine.001', 'nguc': 'DEF-spine.003', 'dau': 'DEF-head', 'chanT': 'DEF-foot.L', 'chanP': 'DEF-foot.R'}; KQ = {}
for s, q in (('T', 'L'), ('P', 'R')): KQ.update({'vai' + s: (f'DEF-upper_arm.{q}', f'DEF-forearm.{q}'), 'khuyu' + s: (f'DEF-forearm.{q}', f'DEF-hand.{q}'), 'tay' + s: (f'DEF-hand.{q}', f'DEF-f_middle.01.{q}'), 'dui' + s: (f'DEF-thigh.{q}', f'DEF-shin.{q}'), 'goi' + s: (f'DEF-shin.{q}', f'DEF-foot.{q}')})
LQ = np.linalg.norm(vt(nghi, 'DEF-thigh.L') - vt(nghi, 'DEF-shin.L')) + np.linalg.norm(vt(nghi, 'DEF-shin.L') - vt(nghi, 'DEF-foot.L')); tru = {k: np.linalg.inv(nghi(ten[q])[:3, :3]) for k, q in XQ.items()}
def clip(tenclip, n, het):
    a = next(q for q in j['animations'] if q['name'] == tenclip); kenh = {(c['target']['node'], c['target']['path']): (acc(a['samplers'][c['sampler']]['input'])[:, 0], acc(a['samplers'][c['sampler']]['output'])) for c in a['channels']}; T = max(v[0][-1] for v in kenh.values()); K = []
    for f in range(n + het):
        g = the(kenh, T * f / n); v = list((vt(g, 'DEF-hips') - vt(nghi, 'DEF-hips')) / LQ)
        for k in XOAY: v += list(quat(g(ten[XQ[k]])[:3, :3] @ tru[k]))
        for k in HUONG: v += list(dv(vt(g, KQ[k][1]) - vt(g, KQ[k][0])))
        K.append(v)
    return float(T), chuan(np.array(K))
T, K = clip('Death01', 28, 1); ra['nga'] = {'dai': T, 'k': K}
D = ra['dung']['k']; n = len(D); T, K = clip('Idle_Talking_Loop', n // 2, 0); K = np.vstack([K, K, K[:n - 2 * len(K)]]); N_ = D.copy()
for k in ('vaiT', 'khuyuT', 'tayT', 'vaiP', 'khuyuP', 'tayP'): s = 3 + len(XOAY) * 4 + HUONG.index(k) * 3; N_[:, s:s + 3] = K[:n, s:s + 3]
ra['noi'] = {'dai': ra['dung']['dai'], 'k': N_}
for k, c in ra.items(): y = c['k'][:, 1]; print(k, c['dai'], len(c['k']), 'hong y', y.min().round(3), y.max().round(3)); c['k'] = [r(v) for v in c['k']]
open(RA, 'w').write('/* Động tác người, trích bằng tools/trich_dongtac.py. Đi: CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu). Ngã, cử chỉ tay: Quaternius Universal Animation Library (CC0). */\nself.DONGTAC = ' + json.dumps({'xoay': XOAY, 'huong': HUONG, 'clip': ra}, separators=(',', ':')) + ';\n'); print(os.path.getsize(RA) // 1024, 'KB')
