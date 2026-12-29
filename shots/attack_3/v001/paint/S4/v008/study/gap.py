from pathlib import Path
import numpy as np, cv2 as cv, sys
here=Path(__file__).resolve().parent
def gap(folder):
    def alpha(file):
        return cv.imdecode(np.frombuffer(file.read_bytes(),np.uint8),-1)[:,:,3]
    out=[]
    for n in range(72):
        file=f'{n:04}.png'
        boot=alpha(here/'leg05'/file)[778:1218,540:1060]>=128
        tail=alpha(here/folder/file)>=128
        assert boot.shape==tail.shape==(440,520)
        d=cv.distanceTransform((~boot).astype(np.uint8),cv.DIST_L2,cv.DIST_MASK_PRECISE)/2
        out.append((round(float(d[tail].min()),3),np.count_nonzero(tail&boot)))
    return out
if __name__=='__main__':
    a=gap(sys.argv[1])
    print('first 25', a[:25])
    print('overlaps',[(i,j) for i,(_,j) in enumerate(a) if j],'min',min(a),'end',a[-1])
