"""Resample three independent viewport segments, preserving every drawn hit."""
import csv, subprocess, sys, json, hashlib
from pathlib import Path
from audit import ROOT, CONTACT, PARTS, read_frames

def generate(take, name, dst):
    base=ROOT/'host/runs'/take/'AstraLocalTrial_v001'
    out=dst/(name+'.mp4')
    ff=['ffmpeg','-v','error','-nostdin','-n']
    inputs=[]
    offsets=[]
    for part in PARTS:
        rows=read_frames(base,part)
        t0=int(rows[0]['us'])
        times=[(int(r['us'])-t0)*60/1e6 for r in rows]
        order=[]
        j=0
        for k in range(round(times[-1])+1):
            while j+1<len(rows) and times[j]+times[j+1]<=2*k:
                j+=1
            order.append(j)
        for j,r in enumerate(rows):
            if CONTACT.get(r['clip'])==int(r['cel']) and (rows[j-1]['clip'],rows[j-1]['cel'])!=(r['clip'],r['cel']):
                order[round(times[j])]=j
        assert order==sorted(order)
        offsets.extend((part,idx,rows[idx]['clip'],rows[idx]['cel']) for idx in order)
        inputs.append((next(base.glob(part+'_*/capture.rgba')),order))
    with subprocess.Popen(ff+['-f','rawvideo','-s','1280x720','-pix_fmt','rgba','-r','60','-i','pipe:0',
             '-c:v','libx264','-threads','3','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',
             '-movflags','+faststart',str(out)],stdin=subprocess.PIPE) as proc:
        with proc.stdin:
            for file,order in inputs:
                with file.open('rb') as f:
                    j=-1
                    for idx in order:
                        while j<idx:
                            image=f.read(1280*720*4)
                            j+=1
                        assert len(image)==1280*720*4
                        proc.stdin.write(image)
        assert proc.wait()==0
    half=dst/(name+'_half.mp4')
    subprocess.run(ff+['-i',str(out),'-an','-c:v','copy','-bsf:v','setts=pts=2*PTS:dts=2*DTS:duration=2*DURATION','-movflags','+faststart',str(half)],check=True)
    hashes=[]
    for path,rate in ((out,60),(half,30)):
        meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','frame=best_effort_timestamp_time','-of','json',str(path)]))
        frames=meta['frames']
        assert len(frames)==len(offsets) and all(abs(i/rate-float(r['best_effort_timestamp_time']))<.0001 for i,r in enumerate(frames))
        raw=subprocess.check_output(ff+['-i',str(path),'-fps_mode','passthrough','-f','framehash','-hash','sha256','-'],text=True)
        hashes.append([x.split(',')[-1].strip() for x in raw.splitlines() if x and x[0]!='#'])
    assert hashes[0]==hashes[1] and len(hashes[0])==len(offsets)
    with (dst/(name+'_frames.csv')).open('x',encoding='utf8',newline='') as f:
        w=csv.writer(f)
        w.writerow(['frame','segment','draw','clip','index','sha256_yuv420p'])
        w.writerows([i,*r,hashes[0][i]] for i,r in enumerate(offsets))
    print(name,len(offsets),'frames',out.stat().st_size,'bytes')
if __name__=='__main__':
    generate(sys.argv[1],sys.argv[2],Path(sys.argv[3]))
