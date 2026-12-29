"""Measure residual registration of ink against A on completed late cels.
This step generates no pictures, poses or intermediate frames.
Run after node render.mjs drawing (53..70). Unit = 1/16 master pixel.
"""
from check import here,root,rows,shot,decode,composite,cv,np
cv.setNumThreads(2)
d=here/'register'
d.mkdir(exist_ok=True)
def measure(f):
    img=decode(f.read_bytes())[248:1388,228:1328]
    bgr=composite(img)
    grey=cv.cvtColor(bgr,cv.COLOR_BGR2GRAY)
    # Preserve contrast of brass/ivory, lilac/silver at the small scale.
    rgb=cv.resize(grey,(550,570),interpolation=cv.INTER_AREA)
    lines=cv.addWeighted(rgb,1.64,cv.GaussianBlur(rgb,(0,0),2.4),-.64,0)
    return lines
idle=measure(root/rows(shot/'pick/attack_3_v011_key_selection.csv')[-1]['art_2048'])
dis=cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_MEDIUM)
dis.setFinestScale(0)
dis.setPatchSize(8)
dis.setPatchStride(3)
dis.setGradientDescentIterations(24)
dis.setVariationalRefinementIterations(6)
def matched(a,b):
    vec=dis.calc(a,b,None)
    return cv.GaussianBlur(vec,(7,7),1.5)
for i in range(53,71):
    art=measure(here/'drawing'/f'{i:04}_2048x1536.png')
    toA=matched(art,idle)
    toInk=matched(idle,art)
    # Reject long or directionally inconsistent matches, including the
    # swinging charm. Both cells remain in their own coordinates there.
    agree=np.linalg.norm(toA+toInk,axis=2)
    mag=np.linalg.norm(toA-toInk,axis=2)*.5
    valid=np.clip((5+.42*mag-agree)/4,0,1)*np.clip((14-mag)/4,0,1)
    valid=cv.GaussianBlur(valid,(9,9),2.25)
    offset=(toA-toInk)*valid[:,:,None]
    data=cv.resize(offset,(275,285),interpolation=cv.INTER_AREA)
    data=np.rint(np.clip(data,-26,26)*16).astype('<i2')
    name=d/f'{i:04}.i16'
    if name.exists(): assert name.read_bytes()==data.tobytes()
    else:
        with name.open('xb') as f:f.write(data.tobytes())
    print(i,round(float(valid.mean()),3),round(float(np.abs(offset).max()),3))
