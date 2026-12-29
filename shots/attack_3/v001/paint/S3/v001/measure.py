"""Read-only tracking of s03_t02. Report coordinates in the original full HD raster."""
from pathlib import Path
import cv2 as cv, numpy as np, subprocess,hashlib,csv,json
from scipy.ndimage import gaussian_filter1d
D=Path(__file__).resolve().parent
S=D.parents[2]; dest=D.parents[5]/'docs/review/trial/s3/v002'
raw=S/'raw/s03_t02'
video=S/'takes/s03_t02.mp4'
cv.setNumThreads(1)
def load(i):
    buf=(raw/f'src_{i:04}.png').read_bytes()
    return cv.imdecode(np.frombuffer(buf,np.uint8),1),hashlib.sha256(buf).hexdigest()
def save(path,data):
    if path.exists():
        assert path.read_bytes()==data,path
    else:
        with path.open('xb') as f: f.write(data)
ts=[float(t) for t in (raw/'timestamps.csv').read_text().splitlines()]
assert len(ts)==len(list(raw.glob('src_*.png')))==72 and max(abs(a-i/24) for i,a in enumerate(ts))<1e-6
assert hashlib.sha256(video.read_bytes()).hexdigest()=='aae9c937ee82b065503c5fabd8a633e54bc29d99979321220148af2ea1827665'
records=[];tail=[];hand=[]
with subprocess.Popen(['ffmpeg','-nostdin','-v','error','-i',str(video),'-map','0:v:0','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE) as proc:
    for n in range(72):
        rgb=proc.stdout.read(1920*1080*3)
        img,h=load(n)
        assert img.shape==(1080,1920,3) and rgb==img[:,:,::-1].tobytes()
        # Last bright pixel of the tail, isolated from both the blade and light fabric.
        mask=(img[685:947,989:1232,2]>159)&(img[685:947,989:1232,0]>183)
        yy,xx=np.nonzero(mask);xx+=989;yy+=685
        tipx=np.median(xx[yy>=yy.max()-2])
        edge_y=np.median(yy[xx>=xx.max()-3])
        cx=tipx+42
        bend_y=np.median(yy[(abs(xx-cx)<=3)&(yy>=edge_y+14)])
        tail.append([xx.max(),edge_y,tipx,yy.max(),bend_y])
        # The reference shot briefly pinches the hilt and turns the blade too upright.
        y,x=np.where((img[:675,1160:,0]>171)&(img[:675,1160:,2]>148))
        x+=1160
        tangent=np.polyfit(x,y,1)[0] if x.size>50 else np.nan
        top=int((img[0,:,0]>159).sum())
        tip=[int(x.max()),float(np.median(y[x>=x.max()-1]))] if x.size else [-1,-1]
        records.append(dict(n=f'{n:04}',pts=round(ts[n],6),png_sha256=h,rgb_sha256=hashlib.sha256(rgb).hexdigest(),xmax=tip[0],y_tip=tip[1],top_count=top,raw_angle=round(-float(np.arctan(tangent)*180/np.pi),2),tail_outer=xx.max(),tail_y=edge_y,tail_x_end=tipx,tail_y_end=yy.max(),bend=round(bend_y,2)))
    assert not proc.stdout.read() and proc.wait()==0
import io
out=io.StringIO(newline='')
w=csv.DictWriter(out,fieldnames=list(records[0]));w.writeheader();w.writerows(records)
save(dest/'source.csv',out.getvalue().encode('utf-8'))
tail=np.array(tail)
for col in tail.T:
    ok=np.isfinite(col)
    col[:]=np.interp(np.arange(72),np.where(ok)[0],col[ok])
q=gaussian_filter1d(tail,.88,axis=0,mode='nearest')
save(D/'tail.json',(json.dumps(q.round(3).tolist(),indent=1)+'\n').encode())
for n,row in enumerate(records):
    if n<25 or n%6==0 or n==71:print(n,*list(row.values())[4:])
