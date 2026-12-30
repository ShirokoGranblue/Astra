"""Measure adjacent source cels with the same backdrop. No video resampling."""
import csv
import json
import sys
from pathlib import Path
import cv2 as cv
import numpy as np

here=Path(__file__).resolve().parent
base=here.parents[2]
old=here.parents[1]/'v002/paint/canvas'
orig=base/'attack_3/v001/paint/S1_S4/v014/canvas'
proof=Path(sys.argv[1]) if len(sys.argv)>1 else None
new=proof or here/'canvas'
dest=proof or here.parent/'review'

def key(k):
    if k<81:
        return 'a%03d'%k
    return 'out_%02d'%(k-80) if k<88 else 'i%03d'%(k-87)

def locate(k,w,prev):
    if k<70 or (prev and k<81):
        return orig/('astra_S1-S4_v014_%04d_%dx%d.png'%(k,w,w*3//4))
    return (old if prev or k>=88 else new)/str(w)/(key(k)+'.png')

def pixels(file):
    a=cv.imdecode(np.frombuffer(file.read_bytes(),np.uint8),-1)
    mask=a[:,:,3,None].astype(np.float32)/255
    return np.rint(mask*a[:,:,:3]+(1-mask)*np.float32([71,50,41])).astype(np.uint8)

# Image coordinates on the 1024 canvas. They are fixed between both versions.
areas=dict(full=(75,118,664,694),face=(390,127,554,251),armor=(391,249,549,350),
           hair=(266,185,380,356),grip=(280,351,422,480),near_wing=(199,254,281,428),
           cape=(515,330,590,506),train=(198,470,377,636),legs=(374,465,541,660),
           tail=(589,478,658,619))
cv.setNumThreads(2)
results=[]
for w in [1024,2048]:
    scale=w//1024
    for tag,prev in [('v002',True),('v003',False)]:
        last=pixels(locate(69,w,prev))
        for k in range(70,90):
            picture=pixels(locate(k,w,prev))
            diff=cv.absdiff(last,picture)
            data={n:round(float(diff[y*scale:b*scale,x*scale:r*scale].mean()),4)
                  for n,(x,y,r,b) in areas.items()}
            results.append(dict(width=w,version=tag,before=key(k-1),after=key(k),**data))
            last=picture
with (dest/'seams.csv').open('w',newline='',encoding='utf8') as stream:
    writer=csv.DictWriter(stream,fieldnames=list(results[0]))
    writer.writeheader()
    writer.writerows(results)
out={}
if not proof:
    def exposures(version):
        with (here.parents[1]/version/'review/exposures.csv').open(encoding='utf8') as stream:
            return list(csv.DictReader(stream))
    rows=exposures('v003')
    changes=set()
    for before,after in zip(exposures('v002'),rows,strict=True):
        assert all(before[n]==after[n] for n in ('phase','index','tick','seconds_from_card','ticks','source'))
        if any(before[n]!=after[n] for n in ('sha256_1024','sha256_2048')):
            changes.add(after['source'])
    assert changes=={key(k) for k in range(70,88)}
    def blade(k):
        root=new if k<88 else old
        return json.loads((root/'records'/(key(k)+'.json')).read_bytes())['blade']
    grip=[blade(k) for k in range(70,89)]
    assert all(a['angle']<b['angle'] for a,b in zip(grip,grip[1:]))
    assert all(a['elbow'][1]>b['elbow'][1] for a,b in zip(grip,grip[1:]))
    assert all(0<b['angle']-a['angle']<5 for a,b in zip(grip[9:],grip[10:]))
    out['release']=dict(rows=len(rows),changed=sorted(changes),
        elbow_dy=[round(b['elbow'][1]-a['elbow'][1],4) for a,b in zip(grip,grip[1:])],
        angles=[round(q['angle'],4) for q in grip],pendant=[round(q['sway'],4) for q in grip])

for w in [1024,2048]:
    a,b=[next(r for r in results if r['width']==w and r['after']=='out_01' and r['version']==tag) for tag in ['v002','v003']]
    out[w]={n:[a[n],b[n],round((1-b[n]/a[n])*100,1)] for n in areas}
    print(w,out[w])
    if not proof:
        for n in ('full','armor','face','grip','train'):
            assert b[n]<a[n], (w,n,a[n],b[n])
(dest/'continuity.json').write_text(json.dumps(out,indent=2)+'\n')
