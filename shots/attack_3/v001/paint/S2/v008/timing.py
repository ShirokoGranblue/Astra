"""Compare projected sword tips in the delivered PNGs and tracked grip centres."""
import json,csv,hashlib
from pathlib import Path
import numpy as np, cv2 as cv
d=Path(__file__).resolve().parent
root=d.parents[5]
out=root/'docs/review/trial/s2/v010'
cv.setNumThreads(1)
def read(f):
    with f.open(encoding="utf-8-sig") as h:return list(csv.DictReader(h))
def write(f,rows):
    with (out/f).open('x',encoding='utf-8-sig',newline='') as h:
        w=csv.DictWriter(h,fieldnames=rows[0])
        w.writeheader()
        w.writerows(rows)
old=json.loads((d.parent/'v007/poses.json').read_text())
new=json.loads((d/'poses.json').read_text())
wings=read(d.parent/'v005/wingtest/low.csv')
before=read(out.parent/'v009/checks.csv')
after=read(out/'checks.csv')
assert len(new)==len(old)==len(wings)==72
assert len(before)==len(after)==144
rows,heels=[],[]
for n,(p,q) in enumerate(zip(old,new)):
    assert int(wings[n]['components'])==2
    for field in ['head','chest','belt','fx','fy','mx','my','tip','drop','angle','gx','gy','roll','plane']:
        assert p[field]==q[field],(n,field)
    for k in [0,1]:
        m=2*n+k
        j=k+1
        w=2048//j
        a,b=before[m],after[m]
        x,y=map(float,[b['tip_x'],b['tip_y']])
        assert a['tip_x']==b['tip_x'] and a['tip_y']==b['tip_y'],(n,w,x,y)
        if 32<=n<=45:
            assert float(after[m-2]['tip_y'])<y and old[n-1]['fy']<q['fy'],(n,y)
        if 32<=n<=44:assert float(after[m-2]['tip_x'])<x
        for key in ['Rx','Ry','Lx','Ly']:assert a[key]==b[key]
        rows.append(dict(n=f'{n:04d}',width=w,old_tip_x=a['tip_x'],old_tip_y=a['tip_y'],new_tip_x=x,new_tip_y=y,grip_x=round(q['fx']/j,3),grip_y=round(q['fy']/j,3),old_angle_from_left=round(p['angle'],2),new_angle_from_left=round(q['angle'],2),projection=round(q['plane'],5),wing_count=wings[n]['components']))
        im=cv.imdecode(np.frombuffer(next((d/'canvas').glob(f'*_{n:04d}_v001_{w}x*.png')).read_bytes(),np.uint8),-1)
        yy,xx=np.where(im[1288//j:1352//j,934//j:978//j,3]>=128)
        xs=xx[yy==yy.max()]+934//j
        hx,hy=(xs[0]+xs[-1]+1)/2,1288//j+yy.max()+.5
        assert (hx,hy)==((969,1334.5)if j==1 else (484.5,666.5))
        checksum=hashlib.sha256(im[1320//j:1378//j,934//j:1082//j].tobytes()).hexdigest()
        heels.append(dict(n=f'{n:04d}',width=w,left_heel_x=hx,left_heel_y=hy,sole_crop_bgra_sha256=checksum))
assert len(set(r['sole_crop_bgra_sha256'] for r in heels))==2
for seq in old,new:
    print('first past vertical',next(r['n']for r in seq if r['angle']>=90))
for n in [31,32,34,36,38,40,42,44,45,71]:
    r=rows[2*n]
    print(n,r['old_tip_y'],r['new_tip_y'],r['grip_y'],r['new_angle_from_left'])
print('maximum blade projection residual',max(abs(float(r['length'])-float(r['length_expected']))for r in after))
write('timing.csv',rows)
write('heel.csv',heels)
write('wings.csv',wings)
