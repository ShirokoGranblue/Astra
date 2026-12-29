"""Measure actual native alpha contours normal to each leg, below the skirt.
Study buffer is offset by (340,131) from the lower-body construction window
and rendered at two samples per pixel. Distances refer to the 2048 master."""
from pathlib import Path
import json,sys,cv2 as cv,numpy as np,csv
here=Path(__file__).resolve().parent
def measure(folder):
    directory=here/folder
    out=[]
    for idx,rec in json.loads((directory/'data.json').read_bytes()).items():
        image=cv.imdecode(np.frombuffer((directory/(idx+'.png')).read_bytes(),np.uint8),-1)
        a=image[:,:,3]
        def width(mid,axis):
            axis=axis/np.linalg.norm(axis)
            normal=np.array([axis[1],-axis[0]])
            # Median of 3 neighbouring normal slices. Only the interval
            # crossing the shaft is counted (exclude other leg / decorations).
            values=[]
            for dr in [-1.,0.,1.]:
                D=np.arange(-96,96,.125)
                xy=(mid+dr*axis+np.outer(D,normal)-np.array([340,131]))*2-.5
                vals=cv.remap(a,xy.astype(np.float32).reshape(1,-1,2),None,cv.INTER_LINEAR)[0]>127
                r=np.flatnonzero(~vals[len(vals)//2:])
                l=np.flatnonzero(~vals[len(vals)//2-1::-1])
                if len(l) and len(r):
                    values.append((l[0]+r[0])*.125)
            return round(float(np.median(values)),3) if values else -1.
        row=dict(frame=idx)
        for name,side in zip(['near','far'],rec['sample']):
            top,m,k,b,ankle=np.array(side)
            # Cut through the kneecap on the angular bisector. The chord
            # through the thigh and shin crosses a second time in a deep bend.
            U=(k-top)/np.linalg.norm(k-top)
            V=(ankle-k)/np.linalg.norm(ankle-k)
            # At the tightest bend, sample between leg tubes, clear
            # of the change of direction and the star mount.
            for label,point,axis in [
                ('thigh',m,k-top),('knee',k,U+V),
                ('shin',.70*b+.30*ankle,ankle-b),
                ('calf',.5*b+.5*ankle,ankle-b),
                ('taper',.22*b+.78*ankle,ankle-b),
                ('ankle',.115*b+.885*ankle,ankle-b)]:
                row[label+'_'+name]=width(point,axis)
        for label in ['thigh','knee','shin','calf','taper','ankle']:
            row[label+'_diff']=round(abs(row[label+'_near']-row[label+'_far']),3)
        out.append(row)
    return out
def report(rows):
    for row in rows:
        if int(row['frame']) in [0,8,12,18,24,30,36,40,44,51,60,71]:
            print(row['frame'],'  '.join(k+' '+str(row[k+'_near'])+'/'+str(row[k+'_far']) for k in ['thigh','knee','shin','calf','taper','ankle']))
    for k in ['thigh','knee','shin','calf','taper','ankle']:
        v=np.array([r[k+'_diff'] for r in rows])
        print(k, 'mean',round(v.mean(),2),'max',v.max(),v.argmax())
if __name__=='__main__':
    for folder in sys.argv[1:]:
        report(measure(folder))
