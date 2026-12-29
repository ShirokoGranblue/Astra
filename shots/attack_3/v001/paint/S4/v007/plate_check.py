"""Reproject the tracked chest in master units and check the painted fittings."""
from check import here, doc, rows, save, decode, json, np, cv, dist
from math import cos, sin, hypot
from seam import track, png

def fitting(img, ref, jewel):
    x, y = (int(a) for a in ref)
    pad = 17
    roi = img[y-pad:y+pad+1, x-pad:x+pad+1]
    b,g,r,a = cv.split(roi.astype(np.int16))
    if jewel:
        mask = (b-r>58)&(b-g>30)&(b>140)
    else:
        mask = (r-b>42)&(g-b>15)&(r>187)
    uy, ux = np.mgrid[-pad:pad+1,-pad:pad+1]
    dx = ux+.5+x-ref[0]
    dy = uy+.5+y-ref[1]
    mask &= (a>189)&(dx*dx+dy*dy<(14 if jewel else 16.8)**2)
    if jewel:
        assert mask.sum()>100,(ref,mask.sum())
        offset = [z[mask].mean() for z in (dx,dy)]
    else:
        # The sword arm occludes the buckle during the lift. Use the dark
        # aperture, and flag a broken outline instead of guessing its centre.
        _, lab, stats, _=cv.connectedComponentsWithStats((~mask).astype(np.uint8),connectivity=4)
        tag=lab[pad,pad]
        if tag==0 or tag==lab[0,0] or stats[tag,4]<115:
            return np.full(2,np.nan),int(mask.sum())
        offset=[z[lab==tag].mean() for z in (dx,dy)]
    return np.array(ref)+offset, int(mask.sum())

def audit():
    old=rows(here/'study/old-plate-axis.csv')
    assert len(old)==72
    records=[]
    for i,o in enumerate(old):
        rec=track(7,i)
        q=rec['armor']
        assert i==int(o['i']) and q['C']==rec['collar'] and q['B']==rec['buckle'] and q['stone']==rec['chest']
        a=q['axis']
        u,v=np.array([cos(a),sin(a)]), np.array([-sin(a),cos(a)])
        def delta(b,c):
            return np.array(q[b])-q[c]
        w=delta('R0','V')@u
        spine=delta('B','C')@v
        assert abs(delta('B','C')@u)<1e-5 and abs(spine-q['depth'])<1e-5
        assert abs(dist(q['V'],q['D'])-27)<1e-5
        img=decode(png(7,i).read_bytes())
        stone,nb=fitting(img,q['stone'],True)
        buckle,ng=fitting(img,q['B'],False)
        data=dict(v006_far=float(o['R0minusV']),v007_far=w,
                  v006_spine=float(o['trunk']),v007_spine=spine,
                  v006_ridge=hypot(float(o['DX'])-float(o['VX']),float(o['DY'])-float(o['VY'])),
                  v007_ridge=dist(q['V'],q['D']),
                  gold_x=buckle[0],gold_y=buckle[1],gold_error=dist(buckle,q['B']),
                  blue_x=stone[0],blue_y=stone[1],blue_error=dist(stone,q['stone']),
                  blue_pixels=nb,gold_pixels=ng)
        records.append(dict(frame=f'{i:04}',**{k:round(float(z),5) for k,z in data.items()}))
    width=[r['v007_far'] for r in records]
    assert np.min(np.diff(width))>=0
    assert np.max(np.abs(np.diff(width,n=2)))<.2
    for k in records[0]:
        if k=='frame':continue
        z=np.array([r[k] for r in records])
        d1=np.diff(z)
        d2=np.diff(z,n=2)
        z=z[np.isfinite(z)]
        print(k,round(z.min(),3),round(z.max(),3),'peak step',round(np.nanmax(abs(d1)),3),'peak second diff',round(np.nanmax(abs(d2)),3))
    for i in (0,18,32,39,48,60,66,70,71):print(i,*list(records[i].values())[1:7])
    blocked=[int(r['frame']) for r in records if not np.isfinite(r['gold_error'])]
    print('Buckle aperture hidden / incomplete',blocked)
    assert blocked==list(range(2,17))
    assert max(r['blue_error'] for r in records)<2
    assert np.nanmax([r['gold_error'] for r in records])<.6
    for row in records:
        for key,val in row.items():
            if key!='frame' and not np.isfinite(val):row[key]=''
    save('plate.csv',records)
if __name__=='__main__':audit()
