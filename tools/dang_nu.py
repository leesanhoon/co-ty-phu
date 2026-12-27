# Hạ tay mẫu nữ công sở f4b22e (không có xương, tay dang ngang) bằng cách xoay đỉnh quanh vai, khuỷu.
import math
from mathutils import Vector, Matrix
def muot(x, a, b): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def dang_nu(moi, vai=(.17, .58), khuyu=.45):
    ms = [o for o in moi if o.type == 'MESH']; P = [o.matrix_world @ v.co for o in ms for v in o.data.vertices]
    z0, z1 = min(p.z for p in P), max(p.z for p in P); k = (z1 - z0) / 2; zc = (z0 + z1) / 2
    tay = [p for p in P if abs(p.x) > .3 * k]; yv = sum(p.y for p in tay) / len(tay); zv = sum(p.z for p in tay) / len(tay)
    for o in ms:
        W = o.matrix_world.copy(); I = W.inverted()
        for v in o.data.vertices:
            p = W @ v.co; s = 1 if p.x > 0 else -1; x = abs(p.x) / k
            if x < vai[0] - .05 or (p.z - zc) / k < .3: continue
            ha, gap = (48, 62) if s > 0 else (70, 12)
            g = Vector((s * khuyu * k, yv, zv)); a = muot(x, khuyu - .05, khuyu + .05)
            p = g + Matrix.Rotation(math.radians(-s * gap * a), 3, 'Z') @ (p - g)
            g = Vector((s * vai[0] * k, yv, zv)); a = muot(x, vai[0] - .05, vai[0] + .09)
            p = g + Matrix.Rotation(math.radians(s * ha * a), 3, 'Y') @ (p - g); v.co = I @ p
        o.data.update()
