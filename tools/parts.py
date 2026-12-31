# Models the coach's rigid parts in Blender and writes them, packed, to parts.js.
# blender -b --factory-startup -P tools/parts.py -- parts.js
# Axes match figure.js: x forward, y up, z to the character's right. Material numbers are the K list in figure.js.
import bpy, bmesh, sys, math, base64, struct
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
SKIN, SHIRT, PANTS, SHOE, SOLE, GOLD, DARK, METAL, WHITE = range(9); CAPE, BURG, STRAW, BLUE, TEA, MINT = range(12, 18); HAIR, HAIR2 = 20, 21
V = lambda x, y, z: Vector((x, y, z))

def fresh(name):
    m = bpy.data.meshes.new(name); o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o); return o
def use(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def ball(bm, c, r, mat=0, seg=24, ring=16, rot=None):
    r = r if hasattr(r, '__len__') else (r, r, r)
    M = Matrix.Translation(V(*c)) @ (rot or Matrix.Identity(4)) @ Matrix.Diagonal((*r, 1))
    g = bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1, matrix=M)
    for f in {f for v in g['verts'] for f in v.link_faces}: f.material_index = mat
def rod(bm, a, b, r, mat=0, r2=None, seg=20):
    a, b = V(*a), V(*b); d = b - a
    M = Matrix.Translation((a + b) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    g = bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=d.length, matrix=M)
    for f in {f for v in g['verts'] for f in v.link_faces}: f.material_index = mat
def blend(name, build, voxel, tris, smooth=6): # melt the pieces into one soft skin
    o = fresh(name); bm = bmesh.new(); build(bm); bm.to_mesh(o.data); bm.free(); use(o)
    m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = voxel; m.use_smooth_shade = True
    m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = smooth
    for x in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=x.name)
    o.data.calc_loop_triangles(); n = len(o.data.loop_triangles)
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / n); bpy.ops.object.modifier_apply(modifier=m.name)
    return o
def paint(o, rule):
    while len(o.data.materials) < 22: o.data.materials.append(None)
    for f in o.data.polygons: f.material_index = rule(f.center, f.normal)
    return o
def hard(name, build, bevel=0):
    o = fresh(name); bm = bmesh.new(); build(bm); bm.to_mesh(o.data); bm.free(); use(o)
    while len(o.data.materials) < 22: o.data.materials.append(None)
    if bevel:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(40); bpy.ops.object.modifier_apply(modifier=m.name)
    return o

# head: a plain, smooth egg. No face, on purpose. Centre at 0,0,0.
def head(bm): ball(bm, (0, 1.6, 0), (14.2, 14.4, 13.6)); ball(bm, (.6, -3.6, 0), (12.6, 11.4, 12.4))
# hood: a pointed djellaba hood lying on the back. Its neck edge is at 0; back is -x, up is y.
def hood(bm):
    ball(bm, (-3.5, 1, 0), (6.4, 4.6, 11.5)); ball(bm, (-7.5, -5, 0), (4.6, 8, 9.4)); ball(bm, (-9, -12, 0), (3.6, 7, 6)); ball(bm, (-10.4, -18.5, 0), (2.4, 5.6, 3)); ball(bm, (-11, -23, 0), (1.5, 3.6, 1.6))
    ball(bm, (3.5, 1.4, 8.2), (6.5, 3, 4)); ball(bm, (3.5, 1.4, -8.2), (6.5, 3, 4))
def tassel(bm): ball(bm, (-11.2, -27, 0), 2.1, WHITE, 14, 10); rod(bm, (-11.2, -27.5, 0), (-11.4, -32.5, 0), 1.2, WHITE, 2.1, 12)
# hand: a mitten, wrist at 0, fingers along +x, palm towards -y, thumb towards -z (mirrored for the other side)
def hand(bm):
    rod(bm, (-2.5, 0, 0), (2, 0, 0), 3.1); ball(bm, (4.2, 0, 0), (4.6, 3, 4.1)); ball(bm, (8, -1.1, .1), (4, 2.5, 3.8)); ball(bm, (10, -2.4, .1), (2.6, 2.2, 3.4))
    ball(bm, (4.4, -1.1, -3.6), (3.4, 1.9, 1.9), rot=Matrix.Rotation(.7, 4, 'Y'))
# belgha: a pointed leather slipper with an open heel. Ankle at 0, toes along +x, ground at y = -5
def loft(bm, rows, mat): # rings of points become a closed skin
    R = [[bm.verts.new(V(*p)) for p in q] for q in rows]; n = len(R[0])
    for A, B in zip(R, R[1:]):
        for i in range(n): bm.faces.new((A[i], B[i], B[(i + 1) % n], A[(i + 1) % n])).material_index = mat
    bm.faces.new(R[0]).material_index = mat; bm.faces.new(R[-1]).material_index = mat
def spline(P, n): # smooth numbers between a few hand-set ones
    out = []
    for i in range(n + 1):
        t = i / n * (len(P) - 1); k = min(int(t), len(P) - 2); f = t - k; a, b, c, d = P[max(0, k - 1)], P[k], P[k + 1], P[min(len(P) - 1, k + 2)]
        out.append([.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3) for q in range(len(b))])
    return out
def shoe(bm):
    S = spline([(-5.2, 1.6, -3.9, -4.4), (-3.6, 3.7, -3.4, -4.5), (-.6, 4.5, -2.6, -4.6), (2.2, 4.8, .3, -4.6), (5.2, 4.9, .3, -4.6), (8.4, 4.5, -.8, -4.6), (11.4, 3.4, -1.9, -4.5), (14.2, 1.9, -2.3, -4), (16.6, .9, -1.4, -2.9), (18, .25, -.2, -.8)], 26)
    loft(bm, [[(x, (t + b) / 2 + (t - b) / 2 * math.sin(a), w * math.copysign(abs(math.cos(a)) ** .85, math.cos(a))) for a in (2 * math.pi * i / 24 for i in range(24))] for x, w, t, b in S], SHOE)
def sole(bm):
    S = spline([(-5.7, 1.4), (-4, 3.9), (-.6, 4.8), (2.2, 5.1), (5.2, 5.2), (8.4, 4.8), (11.4, 3.7), (14, 2.2), (15.4, .8)], 20); up = lambda x: max(0, x - 10) ** 2 * .035
    loft(bm, [[(x, -4.95 + up(x), -w), (x, -4.1 + up(x), -w), (x, -4.1 + up(x), w), (x, -4.95 + up(x), w)] for x, w in S], SOLE)
def foot(bm): ball(bm, (-1.4, -1.6, 0), (4, 3.4, 3.7)); ball(bm, (3, -2.2, 0), (4.6, 2.6, 3.6)); rod(bm, (-.3, -1, 0), (-.3, 3.4, 0), 3.7)
# straw hat of the northern mountains, with wool pompoms
def taraza(bm):
    n = 40; prof = ((23, 4.6), (23.4, 5.4), (17, 7.4), (14.6, 8.4), (13, 13), (9.5, 17), (4, 19.2)); rows = [[bm.verts.new(V(R * math.cos(2 * math.pi * i / n), y + (.5 * math.cos(6 * math.pi * i / n) if R > 20 else 0), R * math.sin(2 * math.pi * i / n))) for i in range(n)] for R, y in prof]
    for k, (A, B) in enumerate(zip(rows, rows[1:])):
        for i in range(n): bm.faces.new((A[i], B[i], B[(i + 1) % n], A[(i + 1) % n])).material_index = STRAW
    bm.faces.new(rows[-1]).material_index = STRAW; bm.faces.new(rows[0]).material_index = STRAW
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2; c, z = math.cos(a), math.sin(a); rod(bm, (23 * c, 5.2, 23 * z), (12 * c, 14.6, 12 * z), .6, BLUE, seg=8); ball(bm, (23.6 * c, 3.4, 23.6 * z), 2.5, BLUE, 12, 8)
    ball(bm, (0, 20.2, 0), 3, BLUE, 14, 10)
    for i in range(20): a = 2 * math.pi * i / 20; ball(bm, (14.9 * math.cos(a), 9, 14.9 * math.sin(a)), (1.9, 1, 1.9), BLUE, 8, 6)
def tarbouche(bm):
    rod(bm, (0, 6.6, 0), (-.8, 22.5, 0), 14.3, BURG, 10.6, 36); rod(bm, (-.8, 22.4, 0), (-.8, 24, 0), .8, DARK, seg=10); pts = [(-.8, 23.8, 0), (-6, 23.6, 5), (-9.4, 21.4, 8.4), (-11.6, 14, 10.4)]
    for a, b in zip(pts, pts[1:]): rod(bm, a, b, .7, DARK, seg=8); ball(bm, b, .8, DARK, 8, 6)
    ball(bm, pts[-1], 1.4, GOLD, 10, 8); rod(bm, pts[-1], (-12, 8, 10.8), 1, DARK, 1.9, 12)
# teapot: handle at 0 (in the hand), spout along +x
def teapot(bm):
    ball(bm, (9, -2, 0), (6.6, 6, 6.2), METAL, 24, 16); rod(bm, (9, -8.6, 0), (9, -6.6, 0), 4.4, METAL); rod(bm, (9, 3, 0), (9, 4.6, 0), 4, METAL, 3.4); ball(bm, (9, 6, 0), (3.6, 2.6, 3.6), METAL, 18, 10); ball(bm, (9, 9.4, 0), 1.3, GOLD, 10, 8)
    for a, b, p, q in (((14, -3, 0), (18.4, 0, 0), 1.9, 1.4), ((18.4, 0, 0), (21.4, 4.6, 0), 1.4, 1), ((4, 3, 0), (.4, 3.4, 0), 1, 1), ((.4, 3.4, 0), (-.8, -1, 0), 1, 1.1), ((-.8, -1, 0), (3.4, -4.4, 0), 1.1, 1)): rod(bm, a, b, p, METAL, q, 12); ball(bm, b, q * 1.02, METAL, 10, 8)
def glass(bm): rod(bm, (0, -5, 0), (0, 3, 0), 2.7, TEA, 3.5, 18); rod(bm, (0, 3, 0), (0, 5, 0), 3.5, WHITE, 3.7, 18); rod(bm, (0, -.4, 0), (0, .8, 0), 3.35, GOLD, 3.5, 18); ball(bm, (1.2, 5.6, .6), (2, 1.2, 1.2), MINT, 8, 6); ball(bm, (-1, 6, -.8), (1.2, 1.7, 1), MINT, 8, 6)
def pouf(bm): # leather, sits on y = 0
    ball(bm, (0, 13, 0), (19, 13.5, 19), TEA, 32, 16)
    for i in range(8): a = 2 * math.pi * i / 8; ball(bm, (13.6 * math.cos(a), 22.4, 13.6 * math.sin(a)), (3, 1.2, 3), WHITE, 8, 6)
    ball(bm, (0, 26.2, 0), (4.5, .9, 4.5), WHITE, 16, 8)
def bell(bm): # handle along z
    rod(bm, (0, 0, -7), (0, 0, 7), 1.7, METAL)
    for s in (1, -1): rod(bm, (0, 0, 6 * s), (0, 0, 9 * s), 6.4, DARK, seg=12); rod(bm, (0, 0, 9 * s), (0, 0, 11.4 * s), 5, DARK, seg=12); rod(bm, (0, 0, 11.4 * s), (0, 0, 12 * s), 2.4, GOLD, seg=12)
def veil(bm): # sports hijab: smooth cloth over the head with an oval opening; figure.js drapes the rest over neck and shoulders
    from mathutils.bvhtree import BVHTree
    h = bpy.data.objects['head']; T = BVHTree.FromPolygons([v.co for v in h.data.vertices], [p.vertices for p in h.data.polygons]); n, m = 40, 13; rows = []
    for j in range(-1, m):
        r = []
        for i in range(n):
            a = 2 * math.pi * i / n; edge = 37 + 7 * abs(math.sin(a)) + 3 * max(0, -math.sin(a)); t = math.radians(edge + (178 - edge) * max(0, j) / (m - 1)); d = V(math.cos(t), math.sin(t) * math.sin(a), math.sin(t) * math.cos(a)); hit = T.ray_cast(d * 40, -d)[0] or d * 14
            r.append(bm.verts.new(hit + d * (-.4 if j < 0 else 1.3 + .7 * math.exp(-j / 1.2))))
        rows.append(r)
    for A, B in zip(rows, rows[1:]):
        for i in range(n): bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i])).material_index = 12
    bm.faces.new(rows[-1]).material_index = 12
def ring(bm, y0, y1, grow, mat, tilt=0, n=40, a0=0, a1=2 * math.pi, lift=None): # a band around the skull
    def at(a, y, g):
        y = y + tilt * math.cos(a); k = math.sqrt(max(.05, 1 - ((y - 1.6) / 14.6) ** 2)); return V((14.6 + g) * k * math.cos(a), y, (14 + g) * k * math.sin(a))
    full = abs(a1 - a0 - 2 * math.pi) < 1e-6; prof = [(y0, -.6), (y0, grow), ((y0 + y1) / 2, grow * 1.25), (y1, grow), (y1, -.6)]
    rows = [[bm.verts.new(at(a0 + (a1 - a0) * i / n, y, g)) for y, g in prof] for i in range(n if full else n + 1)]
    for i in range(n):
        A, B = rows[i], rows[(i + 1) % len(rows)]
        for j in range(4): f = bm.faces.new((A[j], A[j + 1], B[j + 1], B[j])); f.material_index = mat
def band(bm):
    ring(bm, 4.4, 9, 1, GOLD, 1.2); ball(bm, (-14.4, 5.6, 0), 2, GOLD, 12, 8)
    for s in (1, -1): rod(bm, (-14.6, 5.4, 0), (-19.5, 1.5, 4 * s), 1.1, GOLD, 1.9, 10)
def shades(bm):
    for s in (1, -1): ball(bm, (13.6, 1.2, 5.3 * s), (2, 3.5, 4.5), DARK, 20, 12, Matrix.Rotation(-.36 * s, 4, 'Y')); rod(bm, (11.4, 2.2, 9.4 * s), (-1, 1.4, 14.7 * s), .7, DARK, seg=8)
    rod(bm, (15, 2, -1.6), (15, 2, 1.6), .8, DARK, seg=8)
def visor(bm): ring(bm, -1.2, 5, 2.2, DARK, 0, 28, -1.25, 1.25)
# the part of the beard that sits on the jaw; the long part hangs from it and is drawn by figure.js
def on_head(d):
    from mathutils.bvhtree import BVHTree
    h = bpy.data.objects['head']; T = BVHTree.FromPolygons([v.co for v in h.data.vertices], [p.vertices for p in h.data.polygons]); return T.ray_cast(d * 40, -d)[0]
def beard(bm):
    n, m, rows = 44, 9, []
    for i in range(n + 1):
        a = math.radians(-96 + 192 * i / n); k = abs(i / n * 2 - 1); top, low = -5.6 + 8.6 * k ** 3, -14.4 + 14.4 * k ** 4; r = []
        for j in range(m + 1):
            t = j / m; y = top + (low - top) * t; d = V(13 * math.cos(a), y, 13 * math.sin(a)).normalized(); r.append(bm.verts.new(on_head(d) + d * (-.5 + 2.9 * math.sin(math.pi * min(1, .06 + t * .8)) ** .6 * (1 - .45 * k ** 3))))
        rows.append(r)
    for A, B in zip(rows, rows[1:]):
        for j in range(m): bm.faces.new((A[j], B[j], B[j + 1], A[j + 1])).material_index = HAIR
def moustache(bm): # two brushed halves with proud little tips
    for s in (-1, 1):
        for z, y, w, q in spline([(.5, -4.3, 1.2, .3), (2.4, -4.3, 1.9, .9), (4.8, -5.3, 1.7, 1.2), (7.2, -6.1, 1.15, 1.6), (9, -5.4, .7, 2.2), (9.8, -4, .35, 2.7)], 22): d = V(math.sqrt(max(1, 169 - z * z)), y, z * s).normalized(); ball(bm, on_head(d) + d * (.7 + q), w, HAIR2, 12, 8)
# a knitted cap
def taqiyah(bm):
    S = spline([(14.7, 4.2), (15.3, 5), (15.2, 8), (14.5, 11.6), (12, 14.8), (7.6, 16.9), (.4, 17.6)], 18); loft(bm, [[(R * math.cos(a), y, R * math.sin(a)) for a in (2 * math.pi * i / 40 for i in range(40))] for R, y in S], CAPE)
    for i in range(24): a = 2 * math.pi * i / 24; ball(bm, (15.2 * math.cos(a), 6.6, 15.2 * math.sin(a)), (.8, .9, .8), WHITE, 8, 6)
def crown(bm):
    n = 40; prof = lambda i: 14.6 + 6.4 * abs(((i / n * 5) % 1) * 2 - 1); R0, R1 = 13, 14.4
    def row(r, y): return [bm.verts.new(V((r + (y(i) - 10) * .12) * math.cos(2 * math.pi * i / n), y(i), (r + (y(i) - 10) * .12) * math.sin(2 * math.pi * i / n))) for i in range(n)]
    a, b, c, d = row(R1, lambda i: 9.4), row(R1, prof), row(R0, prof), row(R0, lambda i: 9.4)
    for p, q in ((a, b), (b, c), (c, d)):
        for i in range(n): bm.faces.new((p[i], q[i], q[(i + 1) % n], p[(i + 1) % n])).material_index = GOLD
    for k in range(5): a = 2 * math.pi * k / 5; ball(bm, (15.6 * math.cos(a), 21.6, 15.6 * math.sin(a)), 1.4, WHITE, 10, 8)
    for k in range(5): a = 2 * math.pi * (k + .5) / 5; ball(bm, (14.6 * math.cos(a), 12.2, 14.6 * math.sin(a)), 1.3, DARK, 10, 8)

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
P = [paint(blend('head', head, .8, 1300, 8), lambda c, n: SKIN), paint(blend('hand', hand, .4, 900, 9), lambda c, n: SKIN), hard('shoe', shoe)]
P.append(hard('sole', sole))
P += [paint(blend('hood', hood, .5, 1200, 14), lambda c, n: SHIRT), hard('tassel', tassel), hard('beard', beard), paint(blend('moustache', moustache, .3, 900, 3), lambda c, n: HAIR2), hard('taqiyah', taqiyah), hard('veil', veil), hard('bell', bell, .5), hard('band', band), hard('foot', foot), hard('taraza', taraza), hard('tarbouche', tarbouche, .8), hard('teapot', teapot), hard('glass', glass), hard('pouf', pouf), hard('shades', shades), hard('visor', visor), hard('crown', crown)]

names, blob, info = [], b'', {}
for o in P:
    use(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(42)); me = o.data; me.calc_loop_triangles(); cn = me.corner_normals; seen, vs, ix = {}, [], []
    for t in me.loop_triangles:
        for li in t.loops:
            c, n = me.vertices[me.loops[li].vertex_index].co, cn[li].vector; k = (*[round(x * 400) for x in c], *[max(-127, min(127, round(x * 127))) for x in n], me.polygons[t.polygon_index].material_index)
            if k not in seen: seen[k] = len(vs); vs.append(k)
            ix.append(seen[k])
    info[o.name] = [len(vs), len(ix)]; blob += b''.join(struct.pack('<3h3bB', *k) for k in vs) + struct.pack(f'<{len(ix)}H', *ix)
    print('PART', o.name, info[o.name], [round(x, 1) for x in o.dimensions])
import json
open(OUT, 'w', newline='\n').write('// Made by tools/parts.py in Blender: the rigid parts of the coach. Per part: points, corners.\nexport const PARTS = ' + json.dumps(info, separators=(',', ':')) + ";\nexport const DATA = '" + base64.b64encode(blob).decode() + "';\n")
bpy.ops.wm.save_as_mainfile(filepath=OUT + '.blend') if '--save' in sys.argv else None
