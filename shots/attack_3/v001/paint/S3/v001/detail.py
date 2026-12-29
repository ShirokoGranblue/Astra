"""Additional S3 contact, silhouette, and alpha checks on the final PNG files."""
from pathlib import Path
import hashlib,csv,io,json,cv2 as cv,numpy as np
D=Path(__file__).resolve().parent
out=D.parents[5]/'docs/review/trial/s3/v002'
cv.setNumThreads(1)
checks=[]
for n in range(72):
    p=json.loads((D/f'tracks/{n:04d}.json').read_bytes())
    x,y=np.rint(p['chin']).astype(int)
    for q in [1,2]:
        w=2048//q
        pic=cv.imdecode(np.frombuffer((D/'canvas'/f'astra_S3_src_{n:04d}_v001_{w}x{1536//q}.png').read_bytes(),np.uint8),-1)
        a=pic[:,:,3]
        yy,xx=np.where(a[1290//q:1370//q,941//q:993//q]>=128)
        line=xx[yy==yy.max()]
        heel=(float(941//q+(line.min()+line.max()+1)*.5),float(1290//q+yy.max()+.5))
        assert heel==((969.0,1334.5) if q==1 else (484.5,666.5))
        roi=a[(y-230)//q:(y-139)//q,(x-140)//q:(x+64)//q]
        count,labels,stats,_=cv.connectedComponentsWithStats(np.uint8(roi>0))
        ids=sorted([j for j in range(1,count) if stats[j,-1]>4],key=lambda j:stats[j,0])
        assert len(ids)==3,(n,q,stats)
        def gap(l,r):
            return min(np.flatnonzero(row==r).min()-np.flatnonzero(row==l).max()-1 for row in labels if l in row and r in row)
        near,far=gap(*ids[:2]),gap(*ids[1:])
        assert min(near,far)>0
        for key in ('star','crystal','wrist','fist','pommel','guard'):
            pos=np.floor(np.array(p['blade'][key])/q).astype(int)
            assert a[pos[1],pos[0]]>200,(n,q,key)
        checks.append(dict(n=f'{n:04d}',width=w,left_heel_x=heel[0],left_heel_y=heel[1],horns_and_tuft_parts=len(ids),near_gap=near,far_gap=far,sole_alpha128_sha256=hashlib.sha256(np.packbits(a[1316//q:1360//q,680//q:1098//q]>=128)).hexdigest()))
for w in (2048,1024):
    rr=[r for r in checks if r['width']==w]
    print(w,'min gaps',*[min(r[key] for r in rr) for key in ('near_gap','far_gap')],'sole masks',len({r['sole_alpha128_sha256'] for r in rr}))
f=io.StringIO(newline='')
writer=csv.DictWriter(f,fieldnames=checks[0])
writer.writeheader()
writer.writerows(checks)
dest=out/'details.csv'
d=f.getvalue().encode('utf-8-sig')
if dest.exists():assert dest.read_bytes()==d
else:
    with dest.open('xb') as m:m.write(d)
