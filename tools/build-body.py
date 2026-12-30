"""Builds assets/3d/body.bin + body.json from the CC0 MakeHuman base mesh.
Usage: python3 tools/build-body.py <makehuman data dir> <output dir>   (needs numpy, scipy)
Female and male share one topology, so the site can morph between them."""
import json, sys
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import dijkstra

src, out = sys.argv[1], sys.argv[2]
V, faces, group = [], [], ''
for l in open(f'{src}/3dobjs/base.obj'):
    if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
    elif l.startswith('g '): group = l.split()[1]
    elif l.startswith('f ') and group == 'body':
        faces.append([int(p.split('/')[0]) - 1 for p in l.split()[1:]])
V = np.array(V)

def target(name, k=1):
    d = np.zeros_like(V)
    for l in open(f'{src}/targets/{name}.target'):
        if l.startswith('#') or not l.strip(): continue
        p = l.split(); d[int(p[0])] += [float(x) * k for x in p[1:4]]
    return d

def person(sex):
    return (V + target(f'macrodetails/caucasian-{sex}-young', .45) + target(f'macrodetails/asian-{sex}-young', .55)
            + target(f'macrodetails/universal-{sex}-young-averagemuscle-averageweight')
            + target('expression/units/caucasian/eye-left-closure') + target('expression/units/caucasian/eye-right-closure'))

skel = json.load(open(f'{src}/rigs/default.mhskel')); W = json.load(open(f'{src}/rigs/default_weights.mhw'))['weights']
bones = skel['bones']
def below(b): return {b}.union(*[below(k) for k, v in bones.items() if v['parent'] == b])
def weight(names):
    w = np.zeros(len(V))
    for b in names:
        for i, x in W.get(b, []): w[i] += x
    return np.clip(w, 0, 1)
def joint(P, bone, end='head'): return P[skel['joints'][bones[bone][end]]].mean(0)
def turn(P, bone, axis, deg):
    c = joint(P, bone); a = np.radians(deg); x, y, z = axis
    K = np.array([[0, -z, y], [z, 0, -x], [-y, x, 0]]); R = np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
    w = weight(below(bone))[:, None]
    Q = P.copy(); Q += w * ((P - c) @ R.T + c - P); return Q

used = sorted({i for f in faces for i in f}); remap = -np.ones(len(V), int); remap[used] = range(len(used))
F = remap[np.array([f if len(f) == 4 else f + [f[2]] for f in faces])]
tri = np.vstack([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); tri = tri[(tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2])]
n = len(used)
e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 3]], F[:, [3, 0]]]); e = e[e[:, 0] != e[:, 1]]
A = coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); A.data[:] = 1
L = diags(1 / np.asarray(A.sum(1)).ravel()) @ A

def soften(P, mask, it):
    m = mask[:, None]
    for _ in range(it): P = P + m * .6 * (L @ P - P)
    return P
def build(sex):
    P = person(sex)
    for side, s in (('L', 1), ('R', -1)):
        P = turn(P, f'upperarm01.{side}', (0, 0, 1), -17 * s)      # arms relax towards the body
        P = turn(P, f'lowerarm01.{side}', (0, 0, 1), -5 * s)
    # Turn it into a shop-window mannequin: no surface detail on chest or groin.
    chest = np.clip(weight(['breast.L', 'breast.R']) * 1.6, 0, 1)[used]
    crotch = (joint(P, 'pelvis.L', 'tail') + joint(P, 'pelvis.R', 'tail')) / 2
    P = P[used]
    d = np.linalg.norm((P - crotch - [0, -.35, .5]) * [1, .8, .8], axis=1); groin = np.clip(1.9 - d, 0, 1)
    P = soften(P, chest, 45); P = soften(P, groin, 60)
    P = P * .1; P[:, 1] -= P[:, 1].min(); P[:, 2] -= P[:, 2].mean(); return P
B = {'f': build('female'), 'm': build('male')}

def normals(P):
    fn = np.cross(P[tri[:, 1]] - P[tri[:, 0]], P[tri[:, 2]] - P[tri[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, tri[:, k], fn)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
N = {k: normals(p) for k, p in B.items()}

# Landmarks as (x, y) in body heights on the female figure; f/b = front or back surface.
H = B['f'][:, 1].max(); P = B['f']
def pick(x, y, side='f'):
    d = np.hypot(P[:, 0] - x * H, P[:, 1] - y * H); z = P[:, 2] * (1 if side == 'f' else -1)
    near = np.where(d < max(d.min() * 1.6, .018 * H))[0]; return near[np.argmax(z[near] - d[near] * 2)]
hand = {s: int(np.argmin(np.linalg.norm(P - (joint(turn(turn(person('female'), f'upperarm01.{s}', (0, 0, 1), -17 * k), f'lowerarm01.{s}', (0, 0, 1), -5 * k), f'metacarpal3.{s}', 'tail') * .1 - [0, (person('female')[used][:, 1].min()) * .1, 0]), axis=1))) for s, k in (('L', 1), ('R', -1))}
info = {'height': {k: float(p[:, 1].max()) for k, p in B.items()}, 'span': float(P[:, 0].max()), 'hand': [float(x) for x in P[hand['L']] / H]}
print(info)
hx, hy = P[hand['L']][0] / H, P[hand['L']][1] / H
paths = [[(0, .835), (0, .76), (0, .66), (0, .56), (0, .50)],
         [(0, .84, 'b'), (0, .72, 'b'), (0, .60, 'b'), (0, .53, 'b')]]
for s in (1, -1):
    paths += [[(s * .045, .815), (s * .05, .74), (s * .045, .63), (s * .06, .52), (s * .065, .40), (s * .062, .28), (s * .066, .15), (s * .07, .045)],
              [(s * .06, .815), (s * .10, .80), (s * (.09 + hx) / 2, (.81 + hy) / 2), (s * hx, hy)],
              [(s * .05, .82, 'b'), (s * .10, .80, 'b'), (s * (.095 + hx) / 2, (.80 + hy) / 2, 'b'), (s * hx, hy, 'b')],
              [(s * .03, .84, 'b'), (s * .04, .70, 'b'), (s * .055, .55, 'b'), (s * .06, .40, 'b'), (s * .065, .27, 'b'), (s * .068, .12, 'b'), (s * .07, .03, 'b')],
              [(s * .10, .78), (s * .075, .70), (s * .07, .62), (s * .088, .53), (s * .095, .42), (s * .085, .28), (s * .08, .12), (s * .085, .03)]]
G = coo_matrix((np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1), (e[:, 0], e[:, 1])), (n, n)).tocsr()
flow = {'f': [], 'm': []}; meta = []
for pi, path in enumerate(paths):
    ids = [pick(*p) for p in path]; chain = [ids[0]]
    for a, b in zip(ids, ids[1:]):
        _, pre = dijkstra(G, directed=False, indices=a, return_predecessors=True); seg = [b]
        while seg[-1] != a: seg.append(pre[seg[-1]])
        chain += seg[::-1][1:]
    c = np.array(chain); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[c], axis=0), axis=1))]
    m = int(s[-1] / .0085); u = np.linspace(0, s[-1], m)
    for k in 'fm':
        Q = np.stack([np.interp(u, s, (B[k] + N[k] * .004)[c][:, j]) for j in range(3)], 1)
        for _ in range(40): Q[1:-1] = Q[1:-1] * .5 + (Q[:-2] + Q[2:]) * .25
        flow[k].append(Q)
    meta += [[i / (m - 1), pi + (.5 if i % 13 == 6 else 0), s[-1]] for i in range(m)]

anchors = {'physical': (.066, .285), 'emotional': (.028, .755), 'mental': (0, .952), 'intellectual': (-.038, .945), 'spiritual': (0, .999),
           'social': (0, .85), 'occupational': None, 'financial': (0, .655), 'environmental': (.075, .035)}
A3 = {}
for k, a in anchors.items():
    i = hand['R'] if a is None else pick(*a)
    A3[k] = {s: [round(float(x), 4) for x in np.r_[B[s][i], N[s][i]]] for s in 'fm'}

S = 2.2 / 32767
q = lambda a: np.round(np.asarray(a) / S).astype('<i2').tobytes()
flowF, flowM, meta = np.vstack(flow['f']), np.vstack(flow['m']), np.array(meta, '<f4')
blob = q(B['f']) + q(B['m']) + q(flowF) + q(flowM); blob += b'\0' * (-len(blob) % 4) + meta.tobytes() + tri.astype('<u2').tobytes()
open(f'{out}/body.bin', 'wb').write(blob)
json.dump({'verts': n, 'tris': len(tri), 'flow': len(meta), 'scale': S, 'height': info['height'], 'anchors': A3}, open(f'{out}/body.json', 'w'))
print(n, len(tri), len(meta), len(blob))
