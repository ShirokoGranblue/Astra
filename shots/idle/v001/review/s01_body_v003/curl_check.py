"""Compare all RGBA channels and measure the two negative spaces between curl and horns."""
from pathlib import Path
from math import dist
import numpy as np,cv2 as cv,json,csv
here=Path(__file__).resolve().parent
base=here.parents[1]/'paint'/'S1'
def art(v,size,i):
    file=base/v/'canvas'/str(size)/f'f{i:04d}.png'
    return cv.imdecode(np.fromfile(file,np.uint8),-1)
rows=[]
summary={}
cv.setNumThreads(3)
for size in [1024,2048]:
    k=size//1024
    frames=[]
    for i in range(1,97):
        old=art('v002',size,i)
        new=art('v003',size,i)
        changed=cv.absdiff(old,new)
        d=cv.bitwise_or(cv.bitwise_or(changed[:,:,0],changed[:,:,1]),cv.bitwise_or(changed[:,:,2],changed[:,:,3]))
        x,y,w,h=cv.boundingRect(d)
        outside=cv.countNonZero(d)-cv.countNonZero(d[k*136:k*181,k*422:k*470])
        # Above the crown, the tuft and the two horn tips must have
        # separate silhouettes. Record the closest shared scanlines.
        zone=new[k*134:k*165,k*392:k*491,3]
        count,cc,stats,centers=cv.connectedComponentsWithStats((zone>=128).astype('uint8'))
        ids=sorted([j for j in range(1,count) if stats[j,4]>=8],key=lambda j:centers[j,0])
        assert len(ids)==3,(size,i,len(ids))
        def gap(a,b):
            return min(np.where(line==b)[0].min()-np.where(line==a)[0].max()-1 for line in cc if a in line and b in line)
        data=json.loads((base/'v003'/'canvas'/'records'/f'f{i:04d}.json').read_text())['curl']
        frames.append(dict(width=size,frame=i,x0=x,y0=y,x1=x+w-1,y1=y+h-1,changed=cv.countNonZero(d),outside=outside,
                 left_gap=int(gap(*ids[:2])),right_gap=int(gap(*ids[1:])),old_x=data['previous'][0]*k/2,old_y=data['previous'][1]*k/2,
                 tip_x=data['tip'][0]*k/2,tip_y=data['tip'][1]*k/2))
    for n,f in enumerate(frames):
        prev=frames[n-1]
        f['step']=dist((f['tip_x'],f['tip_y']),(prev['tip_x'],prev['tip_y']))
    rows.extend(frames)
    bound={key:[min(r[key] for r in frames),max(r[key] for r in frames)] for key in frames[0] if key not in ('width','frame')}
    summary[size]=dict(bounds=bound,seam=[frames[i]['step'] for i in (-1,0,1)])
    print(size,bound,'seam',summary[size]['seam'],flush=True)
with (here/'tuft_check.csv').open('w',newline='') as f:
    w=csv.DictWriter(f,fieldnames=rows[0].keys());w.writeheader();w.writerows(rows)
(here/'tuft_check.json').write_text(json.dumps(summary,indent=2))
assert all(not r['outside'] and r['changed'] for r in rows)
