"""Measure S4 v008 against v007 and audit unchanged head and blade controls."""
from check import here, review, shot, doc, root, decode, composite, cv, np, save, rows, json, dist, hashfile
import sys

VERSIONS = (7, 8)
folder = 'canvas'
proof = False

def png(v, n, s=2):
    size = f'{1024*s}x{768*s}'
    if proof and v == 8:
        return here / folder / f'{n:04}_{size}.png'
    return here.parent / f'v{v:03}' / 'canvas' / f'astra_S4_src_{n:04}_v{v-2:03}_{size}.png'

def load(v, n, s):
    a = decode(png(v, n, s).read_bytes())
    return a[:,:,3], composite(a)

def track(v, n):
    record = json.loads((here.parent / f'v{v:03}' / 'tracks' / f'{n:04}.json').read_bytes())
    assert record['frame'] == record['n'] == n and record['source'] == 'drawn', (v, n)
    parts = record['audit']['parts']
    assert record['audit']['paths'] > 0 and parts, (v, n)
    # Only the boot contact patch from A remains in this version.
    if v == 8:
        assert parts == [[710,1200,390,161,1]], (n, parts)
    for x, y, w, h, opacity in parts:
        assert opacity == 1 and 0 < w <= 390 and 0 < h <= 172, (v, n, x, y, w, h, opacity)
        assert 0 <= x <= 2048-w and 0 <= y <= 1536-h, (v, n, x, y, w, h)
    return record

def motion():
    data = []
    previous = {}
    idle = next(r for r in rows(shot/'pick/attack_3_v011_key_selection.csv') if r['key'] == 'K13')
    for i in range(72):
        b, a = (track(v, i) for v in VERSIONS)
        fixed = ('swordN', 'phase', 'turn', 'neck', 'head', 'collar', 'shoulder', 'elbow', 'fist', 'buckle', 'chest', 'wingPair', 'pauldron', 'leftHand')
        changed = [k for k in fixed if a[k] != b[k]]
        assert not changed, (i, changed)
        fixed_shell = ('C','B','V','D','stone','L','R','outer','R0','leftEdge','axis','depth')
        assert all(a['armor'][k]==b['armor'][k] for k in fixed_shell), i
        bulge=dist(a['armor']['rightEdge'],b['armor']['rightEdge'])
        assert bulge<14.2 and (i<60 or bulge<.002), (i,bulge)
        assert a['blade'] == b['blade'], (i, 'blade', a['blade'], b['blade'])
        assert a['tail']['mid']==b['tail']['mid'] and a['tail']['tip'][1]==b['tail']['tip'][1]
        delta_tip=a['tail']['tip'][0]-b['tail']['tip'][0]
        assert -1.85 <= delta_tip <= 19.01, (i, delta_tip)
        if i==0 or i>=28:
            assert a['tail']==b['tail']
        assert set(a['wingPair']) == {'near', 'far'}, i
        if i == 71:
            for s, key in ((1, 'lo'), (2, 'hi')):
                end = png(8, i, s)
                assert hashfile(end) == a[key], end
                master = root / idle[f'art_{1024*s}']
                assert not np.array_equal(decode(end.read_bytes()), decode(master.read_bytes())), end
        layers = a['audit']['parts']
        row = dict(frame=f'{i:04}', head_anchors_equal=True, blade_track_equal=True,
                   draw_calls=a['audit']['paths'], reference_draws=len(layers),
                   reference_opacity=layers[0][4], method=a['source'],tail_tip_delta_2048=round(delta_tip,4),outer_plate_curve_2048=round(bulge,4),
                   neck_length=round(dist(a['neck'], [0, 0])/2, 4))
        # Report designed movement separately from locked controls. All
        # distances in motion.csv are measured on the 1024 layout.
        for k in ('chest', 'buckle', 'pauldron'):
            row[k+'_vs_v007'] = round(dist(a[k], b[k])/2, 4)
        for k, pt in [('chin', a['head']), ('wrist', a['fist']), ('blade', a['blade']['tip']), ('drop', a['blade']['charm'])]:
            row[k+'_x'], row[k+'_y'] = [round(v/2, 4) for v in pt]
            row[k+'_step'] = round(dist(pt, previous[k])/2, 4) if k in previous else 0
            previous[k] = pt
        data.append(row)
    return data

def changes(v,s):
    last=None
    result={}
    for i in range(52 if proof else 0,72):
        a,c=load(v,i,s)
        if last is not None:
            b,d=last
            mask=cv.bitwise_or((a>=8).astype(np.uint8),(b>=8).astype(np.uint8))
            delta=cv.absdiff(c,d)
            g=cv.cvtColor(delta,cv.COLOR_BGR2GRAY)
            row={'frame':f'{i:04}','width':1024*s}
            def mean(mask,delta):
                return round(sum(cv.mean(delta,mask=mask)[:3])/3,4)
            row['rgb_mae']=mean(mask,delta)
            row['changed_gt32']=int(cv.countNonZero((g>32).astype(np.uint8)*mask))
            row['diff_silhouette']=int(cv.countNonZero(((a>=128)!=(b>=128)).astype(np.uint8)))
            row['soft_edge']=int(np.count_nonzero((a>40)&(a<212)))
            for label,x,y,w,h in [('chest',395,239,190,160),('face',375,131,129,138),('cape',500,280,85,235),('hair',282,225,98,170),('belt',415,310,80,103),('hilt',293,355,119,99),('train',222,475,184,150)]:
                rect=np.s_[y*s:(y+h)*s,x*s:(x+w)*s]
                row[label]=mean(mask[rect],delta[rect])
            result[i]=row
        last=(a,c)
    return result
def run():
    comparisons=[]
    for s in ([1] if proof else [1,2]):
        now,prev=changes(8,s),changes(7,s)
        for i,r in now.items():
            r.update({'v007_'+k:q for k,q in prev[i].items() if k not in ('frame','width')})
            comparisons.append(r)
            if i>=53:print(*list(r.values())[:5],r['v007_rgb_mae'],r['v007_changed_gt32'],r['v007_diff_silhouette'])
        if not proof:
            assert 0<now[71]['rgb_mae']<now[69]['rgb_mae']<now[60]['rgb_mae']
    if proof:return
    data = motion()
    save('seam.csv', comparisons)
    save('motion.csv', data)
    print('72 head and blade tracks verified, including the drawn final frame.')

if __name__ == '__main__':
    folder = sys.argv[1] if len(sys.argv) > 1 else 'canvas'
    proof = folder != 'canvas'
    assert here.name == doc.name == 'v008' and review.name == 's04_t01_v006'
    run()
