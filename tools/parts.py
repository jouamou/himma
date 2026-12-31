# Models the coach's rigid parts in Blender and writes them, packed, to parts.js.
# blender -b --factory-startup -P tools/parts.py -- parts.js
# Axes match figure.js: x forward, y up, z to the character's right. Material numbers are the K list in figure.js.
import bpy, bmesh, sys, math, base64, struct
from mathutils import Vector, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]
SKIN, SHIRT, PANTS, SHOE, SOLE, GOLD, DARK, METAL, WHITE = range(9)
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
    while len(o.data.materials) < 13: o.data.materials.append(None)
    for f in o.data.polygons: f.material_index = rule(f.center, f.normal)
    return o
def hard(name, build, bevel=0):
    o = fresh(name); bm = bmesh.new(); build(bm); bm.to_mesh(o.data); bm.free(); use(o)
    while len(o.data.materials) < 13: o.data.materials.append(None)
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
# shoe: ankle at 0, toes along +x, ground at y = -5
def shoe(bm):
    ball(bm, (-.6, -1.4, 0), (5.2, 4.6, 4.5)); ball(bm, (4.4, -2.2, 0), (6, 3.6, 4.5)); ball(bm, (8.6, -2.7, .2), (5, 3, 4.6)); rod(bm, (0, -1, 0), (-.3, 3.2, 0), 4.1)
def sole(bm):
    for x, r in ((-1.4, 4.7), (2, 4.5), (5.5, 4.8), (9, 5)): rod(bm, (x, -5, .1), (x, -2.9, .1), r)
    rod(bm, (-1.4, -5, 0), (-1.4, -2.9, 0), 4.7)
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
def cap(bm):
    n, m = 32, 8; top = []
    for j in range(m):
        t = j / m * math.pi / 2; top.append([bm.verts.new(V(15.6 * math.cos(t) * math.cos(a), 5 + 14 * math.sin(t), 15 * math.cos(t) * math.sin(a))) for a in [2 * math.pi * i / n for i in range(n)]])
    tip = bm.verts.new(V(0, 19, 0))
    for j in range(m - 1):
        for i in range(n): bm.faces.new((top[j][i], top[j + 1][i], top[j + 1][(i + 1) % n], top[j][(i + 1) % n])).material_index = GOLD
    for i in range(n): bm.faces.new((top[-1][i], tip, top[-1][(i + 1) % n])).material_index = GOLD
    ball(bm, (0, 19.1, 0), (1.6, .9, 1.6), DARK, 12, 8)
    rows = [] # the peak
    for i in range(17):
        a = -1.15 + 2.3 * i / 16; e = 11 * math.cos(a) ** .7
        rows.append([bm.verts.new(V((15.2 + r * e / 11) * math.cos(a) + (r * e / 11) * .25, 5.4 - .012 * r * r + dy, (14.8 + r * e / 26) * math.sin(a))) for r, dy in ((0, 0), (6, .2), (11, 0), (11, -.9), (6, -.7), (0, -.9))])
    for A, B in zip(rows, rows[1:]):
        for j in range(5): bm.faces.new((A[j], A[j + 1], B[j + 1], B[j])).material_index = DARK
def shades(bm):
    for s in (1, -1): ball(bm, (13.6, 1.2, 5.3 * s), (2, 3.5, 4.5), DARK, 20, 12, Matrix.Rotation(-.36 * s, 4, 'Y')); rod(bm, (11.4, 2.2, 9.4 * s), (-1, 1.4, 14.7 * s), .7, DARK, seg=8)
    rod(bm, (15, 2, -1.6), (15, 2, 1.6), .8, DARK, seg=8)
def visor(bm): ring(bm, -1.2, 5, 2.2, DARK, 0, 28, -1.25, 1.25)
def crown(bm):
    n = 40; prof = lambda i: 14.6 + 6.4 * abs(((i / n * 5) % 1) * 2 - 1); R0, R1 = 13, 14.4
    def row(r, y): return [bm.verts.new(V((r + (y(i) - 10) * .12) * math.cos(2 * math.pi * i / n), y(i), (r + (y(i) - 10) * .12) * math.sin(2 * math.pi * i / n))) for i in range(n)]
    a, b, c, d = row(R1, lambda i: 9.4), row(R1, prof), row(R0, prof), row(R0, lambda i: 9.4)
    for p, q in ((a, b), (b, c), (c, d)):
        for i in range(n): bm.faces.new((p[i], q[i], q[(i + 1) % n], p[(i + 1) % n])).material_index = GOLD
    for k in range(5): a = 2 * math.pi * k / 5; ball(bm, (15.6 * math.cos(a), 21.6, 15.6 * math.sin(a)), 1.4, WHITE, 10, 8)
    for k in range(5): a = 2 * math.pi * (k + .5) / 5; ball(bm, (14.6 * math.cos(a), 12.2, 14.6 * math.sin(a)), 1.3, DARK, 10, 8)

for o in list(bpy.data.objects): bpy.data.objects.remove(o)
P = [paint(blend('head', head, .8, 1300, 8), lambda c, n: SKIN), paint(blend('hand', hand, .45, 420, 4), lambda c, n: SKIN), paint(blend('shoe', shoe, .5, 460, 5), lambda c, n: SHOE)]
s = paint(blend('sole', sole, .5, 260, 2), lambda c, n: SOLE); P.append(s)
P += [paint(blend('hood', hood, .6, 620, 8), lambda c, n: SHIRT), hard('tassel', tassel), hard('veil', veil), hard('bell', bell, .5), hard('band', band), hard('cap', cap), hard('shades', shades), hard('visor', visor), hard('crown', crown)]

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
