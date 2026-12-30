"""Compare the registered cuts, using source pixels, not compressed playback."""
import json, csv, hashlib, math
import cv2 as cv
import numpy as np
from assemble import here, review, action, load, db, sources

sources()
ref=here.parents[1]/'v001/paint/canvas'
new=here/'canvas'
proof=here.parents[3]/'output/idle_attack_3_v002/proof02'
def sha(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()
def img(f):
    return cv.imdecode(np.frombuffer(f.read_bytes(),np.uint8),-1)
def array_range(v):
    v=np.asarray(v)
    return np.round(np.ptp(v,axis=0),3).tolist()
areas=dict(head=(377,127,513,251),armor=(416,250,520,337),hair=(239,209,370,364),
           belt_skirt=(350,319,523,522),wing=(163,249,248,425),cloak=(509,327,595,524),
           full=(0,0,1024,768))
rows=[]
data={}
for side in [1024,2048]:
    v=str(side)
    card=action/('astra_S1-S4_v014_0001_%dx%d.png'%(side,side*3//4))
    assert sha(proof/v/'a001.png')==sha(card)
    assert sha(proof/v/'i097.png')==sha(new/v/'i001.png')
    hashes=[sha(new/v/('i%03d.png'%i)) for i in range(1,97)]
    assert len(set(hashes))==96
    data[v]=dict(replayed_A001=sha(card),replayed_idle_097=hashes[0],idle_unique=96)
    for p in [1,32,56,79]:
        f='in%03d_06.png'%p
        for name,path in [('v001',ref),('v002',new)]:
            prior=img(path/v/f)
            after=img(card)
            diff=cv.absdiff(prior,after)
            s=side//1024
            metrics={}
            for k,(x,y,r,b) in areas.items():
                metrics[k]=round(float(diff[y*s:b*s,x*s:r*s].mean()),5)
            rows.append(dict(width=side,phase=p,version=name,**metrics))
with (review/'seams.csv').open('w',newline='') as h:
    writer=csv.DictWriter(h,fieldnames=rows[0])
    writer.writeheader()
    writer.writerows(rows)
poses=[load(new/'records'/('i%03d.json'%n)) for n in range(1,97)]
def ranges(key):
    t=[]
    for d in poses:
        for k in key.split('.'):
            d=d[k]
        t.append(d)
    return array_range(t)
data['idle_master_range']={k:ranges(k) for k in ('head','body.buckle','rig.ahoge','rig.hair_end','rig.skirt_l_tip',
                                                 'rig.tail_tip','rig.wing_l','rig.wing_r','blade.fist','blade.tip','far.leftHand')}
for k in areas:
    old,newer=[np.mean([r[k] for r in rows if r['width']==1024 and r['version']==v]) for v in ['v001','v002']]
    data[k]=dict(old=round(float(old),4),new=round(float(newer),4),reduction=round((1-float(newer/old))*100,2))
assert all(r['head']<prior['head'] and r['armor']<prior['armor'] for prior,r in zip(rows[::2],rows[1::2]))
(review/'continuity.json').write_text(json.dumps(data,indent=2)+'\n')
print(json.dumps(data,ensure_ascii=False))
