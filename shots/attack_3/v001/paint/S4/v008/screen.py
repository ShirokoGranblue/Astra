"""Fast pass over provisional drawings. Never writes to the cel folders."""
from check import here,root,shot,cv,np,decode,rows,feet,json
from seam import track
from math import dist
import sys
def check_proof(folder):
    keys={k['key']:k for k in rows(shot/'pick/attack_3_v011_key_selection.csv')}
    ref=feet(decode((root/keys['K13']['art_2048']).read_bytes())[:,:,3],2)
    prev=None
    evidence=[]
    legs=json.loads((here/'study/leg05/data.json').read_bytes())
    for n in range(72):
        idx=f'{n:04}'
        t=track(7,n)
        path=here/f'{folder}/{idx}_2048x1536.png'
        if not path.exists():
            continue
        img=decode(path.read_bytes())
        alpha=img[:,:,3]
        assert alpha.shape==(1536,2048)
        x,y,w,h=cv.boundingRect(alpha)
        a=alpha[y:y+h,x:x+w]
        _,lab,st,_=cv.connectedComponentsWithStats((a>0).astype(np.uint8),connectivity=8)
        if len(st)>2:print(idx,'clusters',st[2:])
        b,g,r=cv.split(img[:,:,:3])
        assert not ((alpha<1)&((b>0)|(g>0)|(r>0))).any()
        # Inside the boot / tail window a strip of background is visible 
        # except where the sword crosses it.
        tail=alpha[1190:1284,935:1134]
        _,lab,st,_=cv.connectedComponentsWithStats((tail>=128).astype(np.uint8))
        margin=-1
        if len(st)>=3:
            space=cv.distanceTransform((lab!=1).astype(np.uint8),cv.DIST_L2,cv.DIST_MASK_PRECISE)
            margin=round(float(np.min(space[lab>1])),2)
        foot=feet(alpha,2)
        offset=max(dist(foot[k],ref[k]) for k in ref)
        sword=t['blade']
        q=np.linspace(sword['guard'],sword['tip'],400).astype(int)
        hits=int(cv.countNonZero(cv.dilate((alpha>=8).astype(np.uint8),np.ones((3,3),np.uint8))[q[:,1],q[:,0]]))
        delta=cv.countNonZero(cv.absdiff(alpha,prev)) if prev is not None else 0
        prev=alpha
        near,knee=legs[idx]['control']
        li=np.array(near['K'])+[300,600]
        ri=np.array(knee['K'])+[300,600]
        evidence.append([n,offset,len(st)-1,margin,hits,delta,li[0],ri[0],2048-x-w])
    a=np.array(evidence)
    for i,name in enumerate(['n','foot_shift','heel_roi_components','clearance','blade_400','changed_alpha','near_knee_x','far_knee_x','image_margin']):
        u=a[:,i];print(name,np.min(u),int(a[u.argmin(),0]),np.max(u),int(a[u.argmax(),0]))
    print('Tail gap',a[:28,3].tolist())
    print('Body pose area delta',a[:,5].astype(int).tolist())
if __name__=='__main__':check_proof(sys.argv[1])
