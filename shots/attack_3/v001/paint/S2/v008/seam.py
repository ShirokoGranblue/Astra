"""Compare final colour and silhouette changes on the shared exposure and following poses."""
from pathlib import Path
import csv,sys
import numpy as np,cv2 as cv
D=Path(__file__).resolve().parent
sys.path.insert(0,str(D/'inspect'))
from measure import AREAS
cv.setNumThreads(1)
out=D.parents[5]/'docs/review/trial/s2/v010'
areas={**AREAS,'tassel':(960,576,992,640),'strap':(857,479,939,563)}
def frame(v,n,q=1):
    return cv.imdecode(np.frombuffer((D.parent/v/'canvas'/f'astra_S2_src_{n:04d}_v001_{2048//q}x{1536//q}.png').read_bytes(),np.uint8),-1)
def report(name,rows):
    with (out/name).open('x',newline='',encoding='utf-8-sig') as f:
        w=csv.writer(f)
        w.writerows(rows)
def measure(im,prev,box,q):
    x,y,r,b=[i//q for i in box]
    a=im[y:b,x:r].astype(np.int16)
    old=prev[y:b,x:r].astype(np.int16)
    mask=(a[:,:,3]>200)&(old[:,:,3]>200)
    diff=np.abs(a[:,:,:3]-old[:,:,:3]).mean(axis=2)
    return [round(float(diff[mask].mean()),3),int(np.sum((diff>30)&mask)),int(np.sum((a[:,:,3]>=128)!=(old[:,:,3]>=128)))]
rows=[['width','to_frame','area','mean_change_v007','pixels_gt30_v007','alpha_delta_v007','mean_change_v008','pixels_gt30_v008','alpha_delta_v008']]
for q in [1,2]:
    versions=['v007','v008']
    prev=[frame(v,0,q) for v in versions]
    assert np.array_equal(*prev)
    for n in range(1,18):
        pics=[frame(v,n,q) for v in versions]
        for k,box in areas.items():
            old,new=[measure(i,p,box,q) for i,p in zip(pics,prev)]
            rows.append([2048//q,f'{n:04d}',k,*old,*new])
            if n==1 and k in ['body','tassel','chest','train L','knee L','knee R','shin L','shin R','near shoulder','arm','strap']:
                print(k,old,new)
                if k not in ['strap','arm']:assert new[0]<old[0],(q,k,old,new)
        prev=pics
report('seam.csv',rows)
# Search the join for isolated transparency near the earring, neck and shoulder.
rows=[['n','x','y','w','h','n_pixels']]
for n in range(72):
    im=frame('v008',n)
    a=im[418:677,812:1100,3]
    _,_,stats,_=cv.connectedComponentsWithStats((a<128).astype(np.uint8))
    for x,y,w,h,u in stats[1:]:
        if u>=3 and x*y>0 and x+w<288 and y+h<259:rows.append([f'{n:04d}',x+812,y+418,w,h,u])
report('occlusion.csv',rows)
print('interior cutouts near neck',[(n,int(x),int(y),int(count)) for n,x,y,w,h,count in rows[1:] if 866<x<1000 and y<533])
