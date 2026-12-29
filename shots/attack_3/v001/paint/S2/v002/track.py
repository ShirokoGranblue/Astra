"""Measure source S2_t04. Writes numeric motion data only."""
from pathlib import Path
import cv2 as cv, numpy as np, json, csv
here=Path(__file__).resolve().parent
raw=here.parents[2]/'raw/s02_t04'
cv.setNumThreads(1)
def read(n):
    return cv.imdecode(np.frombuffer((raw/f'src_{n:04d}.png').read_bytes(),np.uint8),0)
anchors={'horn':(804,230),'ear':(834,297),'rose':(918,276),'chin':(883,335),'chest':(882,381),'belt':(886,455),'star':(792,392),'boot':(766,921),'leg':(960,886),'left':(1014,578),'guard':(647,351),'elbow':(740,470),'hip':(931,475),'neck':(893,356)}
start=np.float32(list(anchors.values()))[:,None,:]+np.float32([[x,y] for x in [-5,0,5] for y in [-5,0,5]])
pts=start.copy().reshape(-1,1,2)
flags=dict(winSize=(25,25),maxLevel=3,criteria=(cv.TERM_CRITERIA_EPS|cv.TERM_CRITERIA_COUNT,40,.01))
data=[]
for n in range(72):
    img=read(n)
    if n:
        dest,st,_=cv.calcOpticalFlowPyrLK(prev,img,pts,None,**flags)
        rev,back,_=cv.calcOpticalFlowPyrLK(img,prev,dest,None,**flags)
        valid=((np.linalg.norm(rev-pts,axis=2)<1.4) & (st!=0)&(back!=0)).reshape(-1,9)
        delta=(dest-pts).reshape(-1,9,2)
        for j in range(len(valid)):
            if valid[j].any():delta[j,~valid[j]]=np.median(delta[j,valid[j]],axis=0)
        pts+=np.clip(delta.reshape(-1,1,2),-50,50)
    prev=img
    xy=np.median(pts.reshape(-1,9,2),axis=1)
    table={k:np.round((pos-anchors[k])*64/45,2).tolist() for k,pos in zip(anchors,xy)}
    data.append(table)
    if n%4==0 or n==71:print(n,*[key+str(tuple(round(i)for i in table[key])) for key in ['horn','ear','rose','chest','belt','star','hip','guard','elbow']])
(here/'source.json').write_text(json.dumps(data,indent=1),encoding='utf8')
