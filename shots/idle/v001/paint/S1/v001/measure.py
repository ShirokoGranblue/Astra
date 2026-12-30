"""Read only the 96 full-width exposures. Distances and coordinates here are in 1080p."""
import csv,json,cv2 as cv,numpy as np
from pathlib import Path
here=Path(__file__).resolve().parent
raw=here.parents[2]/'raw'/'s01_t01'
pts=np.loadtxt(raw/'timestamps.csv')
assert len(pts)==96 and np.allclose(pts,np.arange(96)/24,atol=1e-6)
cv.setNumThreads(3)
# Track local edges in both directions. Large changes of tail topology are
# measured by silhouette, not accepted as point correspondences.
landmarks=dict(ahoge=(865,219),horn=(810,212),rose=(917,279),eye=(877,302),chin=(890,337),
    ear=(835,304),neck=(872,354),chest=(881,384),belt=(886,455),near=(805,397),far=(949,376),
    nearElbow=(777,483),free=(1011,576),palm=(723,579),gem=(698,599),tip=(430,863),pommel=(775,525),
    jewel=(776,576),wingl=(556,551),wingr=(1066,537),loop=(678,335),crown=(749,324),
    wave=(654,424),bend=(670,488),spiral=(685,537),curl=(718,551),
    frill=(617,745),star=(672,732),hem=(591,810),lining=(650,894),fold=(717,845),
    middle=(858,798),sash=(894,694),cape=(1045,709),skirt=(1011,817),
    leftKnee=(819,727),rightKnee=(928,730),leftBoot=(772,939),rightBoot=(968,938),
    back=(1126,733),tail=(986,885))
P=np.float32(list(landmarks.values()))
kw=dict(winSize=(31,31),maxLevel=3,criteria=(3,24,.02))
def gray(path): return cv.imdecode(np.fromfile(path,np.uint8),cv.IMREAD_GRAYSCALE)
prev=gray(raw/'src_0000.png')
def detect(g):
    m=(np.abs(g.astype(float)-128)>20).astype('uint8')
    n,cc,stats,_=cv.connectedComponentsWithStats(m)
    y,x=np.where(cc==np.argmax(stats[1:,4])+1)
    data=[int(x.min()),int(x.max()),int(y.min()),int(y.max())]
    for region,criterion in [((x<700)&(y<590)&(y>260),-x+y*.44),((x>941)&(y<555)&(y>260),x+y*.31),((y>700)&(x<734),y-x*.07),((x>979)&(y>680),x+y*.22)]:
        i=np.where(region)[0][np.argmax(criterion[region])]
        data.extend([int(x[i]),int(y[i])])
    return data
frames=[];cur=P.copy()
for i,t in enumerate(pts):
    a=gray(raw/f'src_{i:04d}.png')
    if i:
        q,s,_=cv.calcOpticalFlowPyrLK(prev,a,cur,None,**kw)
        p,u,_=cv.calcOpticalFlowPyrLK(a,prev,q,None,**kw)
        good=(np.linalg.norm(p-cur,axis=1)<1.05)&(s*u).ravel().astype(bool)&(np.linalg.norm(q-cur,axis=1)<23)
        cur[good]=q[good]
    else: good=np.ones(len(P),bool)
    rec=dict(i=i,t=float(t),abs=detect(a),bad=[k for k,x in zip(landmarks,good) if not x],
             delta={k:[round(float(v),3) for v in p] for k,p in zip(landmarks,cur-P)})
    frames.append(rec);prev=a
(here/'measurements.json').write_text(json.dumps(dict(origin=landmarks,frames=frames),ensure_ascii=False,indent=1))
# Low-order periodic fit retains the measured double crest, suppressing the
# held beginning, accumulated tracking drift, and single-frame reversals.
models={}
x=np.arange(96)/96
for k in landmarks:
    q=np.float64([f['delta'][k] for f in frames])
    m=np.array([k not in f['bad'] for f in frames])
    if k in ['tail','back']: continue
    q-=x[:,None]*q[-1]
    M=np.stack([np.ones(96),*[f(2*np.pi*j*x) for j in range(1,4) for f in [np.sin,np.cos]]],axis=1)
    models[k]=np.linalg.lstsq(M[m],q[m],rcond=None)[0].round(5).tolist()
    if k in ['chest','near','gem','loop','wave','bend','curl','spiral','wingl','wingr','frill','lining','hem','sash','cape','skirt','jewel']:
        print(k, 'p2p',np.ptp(q,axis=0).round(1), 'xy min/max index',q.argmin(0),q.argmax(0),'bad',sum(~m))
(here/'cadence.json').write_text(json.dumps(models))
print('silhouette bounds',np.min([r['abs'][:4] for r in frames],axis=0),np.max([r['abs'][:4] for r in frames],axis=0))
