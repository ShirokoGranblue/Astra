"""Read v007 silhouettes and compare their excursions to the source tracks."""
from pathlib import Path
import csv
import json

import cv2 as cv
import numpy as np
folder=Path(__file__).resolve().parent
tracks=json.loads((folder/'motion/tracks.json').read_text())
def measure(a,box,dim,op):
    x,y,w,h=box
    ys,xs=np.nonzero(a[y:y+h,x:x+w]>=64)
    vx,vy=x+xs,y+ys
    key=[vx,vy][dim]
    i=np.where(key==op(key))[0]
    return [float(np.median(q[i])) for q in(vx,vy)]
rows=[]
for frame,t in tracks.items():
    img=cv.imdecode(np.frombuffer((folder/'canvas'/f'astra_S1_src_{frame}_v001_2048x1536.png').read_bytes(),np.uint8),-1)
    a=img[:,:,3]
    row={'frame':frame}
    for k,box,dim,op in [('tail_tip',(1076,1260,92,94),1,max),('skirt_l_tip',(460,1130,119,98),0,min),('skirt_l_back',(580,1279,117,60),1,max),('skirt_r_back',(1013,1200,78,44),1,max),('wing_r',(1174,718,50,87),1,max)]:
        vx,vy=measure(a,box,dim,op)
        row[k+'_x']=vx;row[k+'_y']=vy
        row[k+'_dx']=round(64*t[k][0]/45,3);row[k+'_dy']=round(64*t[k][1]/45,3)
    rows.append(row)

assert list(tracks)==[f'{i:04d}' for i in range(30,46)]
for feature in ('tail_tip','skirt_l_tip','skirt_l_back','skirt_r_back','wing_r'):
    for axis in ('x','y'):
        samples=np.array([r[f'{feature}_{axis}'] for r in rows])
        source=np.array([r[f'{feature}_d{axis}'] for r in rows])
        # Contour extremes are quantised. Compare offsets about the median
        # so a different rest drawing cannot bias the movement check.
        residual=samples-source
        worst=float(np.abs(residual-np.median(residual)).max())
        print(feature,axis,'pixel range',np.ptp(samples),'target',round(np.ptp(source),2),'max deviation',round(worst,2))
        if worst>2:
            raise ValueError(f'Drift on {feature}.{axis}')
report=folder.parents[5]/'docs/review/trial/s1/v010/movement.csv'
with report.open('x',newline='',encoding='utf-8') as f:
    writer=csv.DictWriter(f,fieldnames=list(rows[0]))
    writer.writeheader()
    writer.writerows(rows)
