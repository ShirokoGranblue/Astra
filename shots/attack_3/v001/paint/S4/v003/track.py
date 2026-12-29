"""Audit RGB decoding and measure the submitted take, keeping all native timestamps."""
from pathlib import Path
import cv2 as cv
import numpy as np
import hashlib, subprocess, json, csv
from scipy.ndimage import gaussian_filter1d

here=Path(__file__).resolve().parent
shot=here.parents[2]
doc=shot.parents[2]/'docs/review/trial/s4/v003'
raw=shot/'raw/s04_t01'
clip=shot/'takes/s04_t01.mp4'
cv.setNumThreads(1)
def read(n,flag=0):
    a=cv.imdecode(np.frombuffer((raw/f'src_{n:04}.png').read_bytes(),np.uint8),flag)
    assert a.shape[:2]==(1080,1920)
    return a

def verify():
    ts=np.loadtxt(raw/'timestamps.csv')
    assert len(ts)==72 and abs(ts-np.arange(72)/24).max()<0.000001
    rows=[]
    with subprocess.Popen(['ffmpeg','-loglevel','error','-i',str(clip),'-map','0:v:0','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE) as proc:
        for n,t in enumerate(ts):
            b=proc.stdout.read(1920*1080*3)
            assert b==read(n,1)[:,:,::-1].tobytes()
            rows.append([f'{n:04}',f'{t:.6f}',hashlib.sha256(b).hexdigest(),hashlib.sha256((raw/f'src_{n:04}.png').read_bytes()).hexdigest()])
        assert not proc.stdout.read() and proc.wait()==0
    with (doc/'source.csv').open('x',newline='',encoding='utf-8') as f:
        w=csv.writer(f)
        w.writerow(['source','pts','rgb_sha256','png_sha256'])
        w.writerows(rows)

# Overlapping holds provide independent local references around occlusions.
refs={
  0:dict(hand=(985,643),buckle=(894,588),horn=(921,344),pauldron=(939,496),cape=(954,616),tail=(1154,787)),
  15:dict(hand=(1016,602),buckle=(912,532),horn=(912,273),pauldron=(925,442),cape=(973,569),tail=(700,675)),
  31:dict(hand=(1061,520),buckle=(902,461),horn=(850,199),pauldron=(866,384),cape=(991,506),tail=(753,882)),
  42:dict(hand=(1021,550),buckle=(899,457),horn=(846,202),pauldron=(837,386),cape=(963,500),tail=(1103,792)),
  58:dict(hand=(1003,574),buckle=(884,454),horn=(819,201),pauldron=(796,389),cape=(957,512),tail=(1126,802)),
  71:dict(hand=(1003,574),buckle=(884,454),horn=(819,201),pauldron=(796,389),cape=(957,512),tail=(1126,802))
}
def motion():
    points=list(refs[0]); rows=np.zeros((72,len(points),2))
    anchor=list(refs)
    stencil=np.float32([(x,y) for x in [-6,0,6] for y in [-6,0,6]])
    for start,end in zip(anchor,anchor[1:]):
        results=[]
        for a,b,d in [(start,end,1),(end,start,-1)]:
            prev=read(a)
            p=(np.float32(list(refs[a].values()))[:,None,:]+stencil).reshape(-1,1,2)
            frames=[np.float32(list(refs[a].values()))]
            for i in range(a+d,b+d,d):
                cur=read(i)
                q,s,_=cv.calcOpticalFlowPyrLK(prev,cur,p,None,winSize=(25,25),maxLevel=3)
                r,rflag,_=cv.calcOpticalFlowPyrLK(cur,prev,q,None,winSize=(25,25),maxLevel=3)
                good=((s!=0)&(rflag!=0)&(np.linalg.norm(r-p,axis=2)<1.4)).reshape(-1,9)
                shifts=(q-p).reshape(-1,9,2)
                positions=[]
                for j,delta in enumerate(shifts):
                    positions.append(np.median(delta[good[j]],axis=0) if good[j].sum()>3 else np.zeros(2))
                p+=np.repeat(np.float32(positions),9,axis=0)[:,None,:]
                frames.append(frames[-1]+np.array(positions))
                prev=cur
            results.append(np.array(frames[::d]))
        u=np.linspace(0,1,end-start+1)[:,None,None]
        rows[start:end+1]=results[0]*(1-u)+results[1]*u
    clean=gaussian_filter1d(rows,1.45,axis=0,mode='nearest')
    output=[dict(zip(points,row.round(3).tolist())) for row in clean]
    with (here/'motion.json').open('x') as f:
        json.dump(output,f,indent=1)
    for i in range(0,72,3):print(i,clean[i,:5].round(1).flatten())

if __name__=='__main__':
    verify()
    motion()
