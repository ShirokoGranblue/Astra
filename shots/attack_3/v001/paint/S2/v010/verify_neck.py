"""Read only the two exported PNG sequences. Check visible landmarks separately from authored pose data."""
from pathlib import Path
import csv
import cv2 as cv
import numpy as np

cv.setNumThreads(1)
D=Path(__file__).resolve().parent
out=D.parents[5]/'docs/review/trial/s2/v012'
def frame(v,n,q):
    path=D.parent/v/'canvas'/f'astra_S2_src_{n:04d}_v001_{2048//q}x{1536//q}.png'
    return cv.imdecode(np.frombuffer(path.read_bytes(),np.uint8),-1)
def flow(a,b,pt):
    pts=np.array([[x,y] for x in (-4,0,4) for y in (-4,0,4)],np.float32)+pt
    dst,ok,_=cv.calcOpticalFlowPyrLK(a,b,pts,None,winSize=(17,17),maxLevel=2)
    assert ok.sum()>=6
    return np.median(dst[ok[:,0]>0],axis=0)
def jewel(im,pt):
    # The collar jewel is separated from both earrings and breastplate stone.
    x,y=np.round(pt).astype(int)
    roi=im[y-14:y+15,x-25:x+26].astype(np.int16)
    b,g,r,a=cv.split(roi)
    mask=(b>159)&(b-r>85)&(b-g>35)&(a>128)
    count,_,stats,centroids=cv.connectedComponentsWithStats(mask.astype(np.uint8))
    assert count>=2,(x,y)
    j=1+np.argmax(stats[1:,4])
    assert stats[j,4]>35,(x,y,stats[j])
    return centroids[j]+[x-24.5,y-13.5]
rows=[]
boxes=[]
chin=np.float32([920,478])
prev=None
for n in range(72):
    for q in (1,2):
        im,other=[frame(v,n,q) for v in ('v010','v009')]
        mask=np.any(im!=other,axis=2)
        x,y,w,h=cv.boundingRect(mask.astype(np.uint8))
        assert (w>0)==(3<=n<40)
        if w:
            assert x*q>730 and y*q>430 and (x+w)*q<1130 and (y+h)*q<730,(n,q,x,y,w,h)
        boxes.append(dict(n=f'{n:04d}',width=2048//q,change_x=x,change_y=y,change_w=w,change_h=h,count=mask.sum()))
        if q==2 or n>25: continue
        gray=cv.cvtColor(im,cv.COLOR_BGRA2GRAY)
        if prev is not None:chin=flow(prev,gray,chin)
        prev=gray
        if n<9:continue
        result=dict(n=f'{n:04d}',chin_x=round(float(chin[0]),2),chin_y=round(float(chin[1]),2))
        for v,img in [('v009',other),('v010',im)]:
            jx,jy=jewel(img,chin+[-20,30])
            result.update({v+'_gem_x':round(jx,2),v+'_gem_y':round(jy,2),v+'_dx':round(jx-chin[0],2),v+'_dy':round(jy-chin[1],2)})
            region=img[515:610,775:923]
            result[v+'_old_ink']=np.sum(np.all(region[:,:,:3]==[85,64,78],axis=-1))
            result[v+'_alpha_lt128']=np.sum(region[:,:,3]<128)
            if n==22:
                sample=img[538:576,864:906].astype(np.int32)
                dark=sample[:,:,:3].max(axis=-1)<105
                print(v,'0022',img[563,871],'dark',int(dark.sum()),'core radius',cv.distanceTransform(dark.astype(np.uint8),cv.DIST_L2,5).max())
        rows.append(result)
print('changed area (master)',np.min([[e['change_x'],e['change_y']] for e in boxes if e['count'] and e['width']==2048],axis=0),np.max([[e['change_x']+e['change_w'],e['change_y']+e['change_h']] for e in boxes if e['count'] and e['width']==2048],axis=0))
for row in rows:print(*row.values())
for key in ('v009_dx','v010_dx','v009_dy','v010_dy'):
    values=np.array([r[key] for r in rows])
    print(key,values.min(),values.max(),np.ptp(values))
assert len(rows)==17
assert np.ptp([row['v010_dx'] for row in rows])<5
assert all(not r['v010_old_ink'] and not r['v010_alpha_lt128'] for r in rows if int(r['n'])>=15)
for name,data in [('neck',rows),('scope',boxes)]:
    with (out/(name+'.csv')).open('x',newline='',encoding='utf-8-sig') as f:
        writer=csv.DictWriter(f,fieldnames=data[0].keys())
        writer.writeheader()
        writer.writerows(data)
