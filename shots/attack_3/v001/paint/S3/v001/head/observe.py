"""Observe moving features in s03_t02; no pixels are written back."""
from pathlib import Path
import cv2 as cv
import numpy as np
import json
d=Path(__file__).resolve().parent
source=d.parents[3]/'raw'/'s03_t02'
def read(n):
 return cv.imdecode(np.fromfile(source/f'src_{n:04d}.png',dtype=np.uint8),cv.IMREAD_GRAYSCALE)[180:660,420:1320].copy()
ref=dict(wingTop=(116,239),wingBottom=(97,350),wingArc=(197,166),wingInner=(191,328),wingRear=(270,149),wingRearBend=(403,151),crest=(306,207),crease=(332,182),loop=(442,198),top=(218,212),wave=(245,277),end=(271,387),outer=(238,351),inner=(382,389),middle=(347,353),chin=(600,256),eye=(601,223),horn=(525,112),tuft=(581,134))
cv.setNumThreads(1)
points=np.array(list(ref.values()),np.float32)
prev=read(71)
out=[{} for _ in range(72)]
xy=points.copy()
for n in range(71,-1,-1):
 im=read(n)
 step,_,err=cv.calcOpticalFlowPyrLK(prev,im,xy,None,winSize=(45,45),maxLevel=3)
 for k,v in zip(ref,step-points):out[n][k]=np.round(v*64/45,3).tolist()
 xy=step
 prev=im
(d/'tracks.json').write_text(json.dumps(out,indent=1))
for n in list(range(6,21))+list(range(23,72,4)):
 print(n, ' '.join(f'{k}:{round(out[n][k][0])}/{round(out[n][k][1])}' for k in ['wingTop','wingBottom','wingRear','crest','top','end','inner','middle','chin']))
