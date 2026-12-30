"""Measure head registration on the decoded PNGs using subpixel feature tracks."""
from pathlib import Path
import cv2 as cv,numpy as np,json,csv
here=Path(__file__).resolve().parent
frames=here.parents[1]/'paint'/'S1'
def img(v,w,i):
    f=frames/v/'canvas'/str(w)/f'f{i:04d}.png'
    return cv.imdecode(np.fromfile(f,np.uint8),-1)
cv.setNumThreads(3)
points=np.float32([[400,144],[411,150],[407,166],[408,182],[414,207],[423,211],[449,211],[455,214],[482,197],[480,188],[460,238],[473,216]])
report={}
for w in (1024,2048):
    k=w//1024
    anchor=points*k
    inputs=[]
    quiet=dict(wingL=(207,265,272,413),wingR=(559,240,612,349),tail=(596,452,683,660),hem=(265,537,363,649),lower=(372,602,527,688))
    difference={s:0 for s in quiet}
    cell=[]
    for i in range(1,97):
        curr=img('v002',w,i)
        if w==1024:
            prev=img('v001',w,i)
            for key,(x,y,X,Y) in quiet.items():
                difference[key]+=int(np.count_nonzero(curr[y:Y,x:X]!=prev[y:Y,x:X]))
        y=cv.cvtColor(curr,cv.COLOR_BGRA2GRAY)
        if i==1:
            ref=y.copy()
        opts=dict(winSize=(11*k+1-k,11*k+1-k),maxLevel=2,criteria=(3,40,.002))
        out,s,_=cv.calcOpticalFlowPyrLK(ref,y,anchor,None,**opts)
        back,t,_=cv.calcOpticalFlowPyrLK(y,ref,out,None,**opts)
        valid=(np.linalg.norm(back-anchor,axis=1)<.5*k)&(s*t).ravel().astype(bool)
        A,used=cv.estimateAffinePartial2D(anchor[valid],out[valid],method=cv.RANSAC,ransacReprojThreshold=.68*k)
        scale=np.linalg.norm(A[:2,0])
        ang=np.arctan2(A[1,0],A[0,0])*180/np.pi
        residual=np.linalg.norm(anchor@A[:,:2].T+A[:,2]-out,axis=1)/k
        cell.append(dict(frame=i,scale=float(scale),angle=float(ang),features=int(used.sum()),median_residual=float(np.median(residual))))
    with (here/f'head_{w}.csv').open('w',newline='') as f:
        wr=csv.DictWriter(f,fieldnames=cell[0].keys());wr.writeheader();wr.writerows(cell)
    summary={a:[min(c[a] for c in cell),max(c[a] for c in cell)] for a in ['scale','angle','features','median_residual']}
    if w==1024:summary['changed_channel_samples_vs_v001']=difference
    report[w]=summary
    print(w,summary,flush=True)
(here/'registration.json').write_text(json.dumps(report,indent=2))
