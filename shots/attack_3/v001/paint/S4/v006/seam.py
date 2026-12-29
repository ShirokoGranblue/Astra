"""Temporal comparison against S4 v005, measured on rendered pixels."""
from check import here,decode,composite,cv,np,save,json,dist
import sys
folder=sys.argv[1] if len(sys.argv)>1 else 'canvas'
proof=folder!='canvas'
def load(v,n,s):
    size=f'{1024*s}x{768*s}'
    p=here.parent/f'v{v:03}'/'canvas'/f'astra_S4_src_{n:04}_v{v-2:03}_{size}.png'
    if proof and v==6:
        p=here/folder/f'{n:04}_{size}.png'
    a=decode(p.read_bytes())
    return a[:,:,3],composite(a)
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
            for label,x,y,w,h in [('face',375,131,129,138),('cape',500,280,85,235),('hair',282,225,98,170),('belt',415,310,80,103),('hilt',293,355,119,99),('train',222,475,184,150)]:
                rect=np.s_[y*s:(y+h)*s,x*s:(x+w)*s]
                row[label]=mean(mask[rect],delta[rect])
            result[i]=row
        last=(a,c)
    return result
def run():
    rows=[]
    for s in ([1] if proof else [1,2]):
        now,prev=changes(6,s),changes(5,s)
        for i,r in now.items():
            r.update({'v005_'+k:q for k,q in prev[i].items() if k not in ('frame','width')})
            rows.append(r)
            if i>=53:print(*list(r.values())[:5],r['v005_rgb_mae'],r['v005_changed_gt32'],r['v005_diff_silhouette'])
        if not proof:
            assert 0<now[71]['rgb_mae']<now[69]['rgb_mae']<now[60]['rgb_mae']
    if proof:return
    save('seam.csv',rows)
    data=[]
    previous=None
    for i in range(72):
        def track(ver):return json.loads((here.parent/ver/'tracks'/f'{i:04}.json').read_bytes())
        a,b=track('v006'),track('v005')
        keys=['swordN','neck','head','belt','shoulder','far','fist','turn','elbow']
        if i<71:
            assert all(a['blade'][key]==b['blade'][key] for key in ['fist','tip','stone','guard','angle','roll','elbow','wrist','pommel'])
        else:
            assert all(dist(a['blade'][key],b['blade'][key])<1 for key in ['fist','tip','stone','star','chain','charm','pommel'])
        ref=track('v006') if i==0 else ref
        assert a['source']=='drawn'
        layers=a['audit']['parts']
        assert all(r[4]==1 for r in layers)
        assert layers==ref['audit']['parts']+([[816,328,190,158,1]] if 3<=i<=23 else [])
        assert len(a['wingPair'])==2
        assert all(a[k]==b[k] for k in keys), (i,[k for k in keys if a[k]!=b[k]])
        row=dict(frame=f'{i:04}',body_anchors_equal=True,draw_calls=a['audit']['paths'],reference_draws=len(layers),reference_opacity=layers[0][4],method=a['source'],neck_length=round(dist(a['neck'],[0,0])/2,4))
        for k,pt in [('chin',a['head']),('wrist',a['fist']),('blade',a['blade']['tip']),('drop',a['blade']['charm'])]:
            row[k+'_x'],row[k+'_y']=[round(v/2,4) for v in pt]
            row[k+'_step']=round(dist(pt,previous[k])/2,4) if previous else 0
        previous=dict(chin=a['head'],wrist=a['fist'],blade=a['blade']['tip'],drop=a['blade']['charm'])
        data.append(row)
    save('motion.csv',data)
    print('Body anchors and weapon axis checked. Tip steps 20-26:',[r['blade_step'] for r in data[20:27]])
run()
