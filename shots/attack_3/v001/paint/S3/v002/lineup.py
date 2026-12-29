"""Compare composite changes and silhouette (Alpha >=128) at fixed 2048 resolution."""
from pathlib import Path
import csv,io,cv2 as cv,numpy as np
D=Path(__file__).resolve().parent
P=D.parents[1]
out=D.parents[5]/'docs/review/trial/s3/v003'
def img(name,ver,n,rev):
    b=(P/name/ver/'canvas'/f'astra_{name}_src_{n:04}_{rev}_2048x1536.png').read_bytes()
    png=cv.imdecode(np.frombuffer(b,np.uint8),-1)
    a=png[:,:,3]
    back=np.array([77,55,48],dtype=np.float32)
    view=np.round(back+(png[:,:,:3]-back)*(a[:,:,None].astype(np.float32)/255)).astype('uint8')
    return a>=128,view
def prev(n):return img('S3','v001',n,'v001')
def here(n):return img('S3','v002',n,'v002')
def report(k,one,two):
    a,l=one;b,r=two
    row=dict(pair=k,pixels_changed=np.count_nonzero(a^b),union=np.count_nonzero(a|b),mask_delta_pct=round(np.mean((a^b)[a|b])*100,3),rgb_mae_subject=round(float(cv.absdiff(l,r)[a|b].mean()),3))
    rows.append(row);print(k,row['pixels_changed'],row['mask_delta_pct'],row['rgb_mae_subject'])
rows=[]
report('S3 v001 0-1',prev(0),prev(1))
report('S2 v005 70-71',img('S2','v005',70,'v001'),img('S2','v005',71,'v001'))
report('S2 v005 71 - S3 v002 0',img('S2','v005',71,'v001'),here(0))
a=here(0)
for i in range(1,16):
    b=here(i);report('S3 v002 %d-%d'%(i-1,i),a,b);a=b
report('S3 v002 71 - S4 v004 1',here(71),img('S4','v004',1,'v002'))
print('outline pixel reduction (%)',round(100*(1-rows[3]['pixels_changed']/rows[0]['pixels_changed']),2))
s=io.StringIO(newline='')
w=csv.DictWriter(s,fieldnames=rows[0])
w.writeheader()
w.writerows(rows)
path=out/'lineup.csv'
data=s.getvalue().encode('utf-8-sig')
if path.exists():assert path.read_bytes()==data
else:
    with path.open('xb') as f:f.write(data)
