"""Additional 11-cel entry for S2 v004. Keep old and new wing drawings separate."""
from pathlib import Path
import cv2 as cv, numpy as np, csv, json, hashlib, subprocess, io
D=Path(__file__).resolve().parent
S=D.parents[2]
out=D.parents[5]/'docs/review/trial/s3/v002'
review=S/'review/s03_body_v001'
prev=S/'paint/S2/v004/canvas'
cv.setNumThreads(1)
files=[]
for n in range(11):
    for q in (1,2):
        size=f'{2048//q}x{1536//q}'
        name=f'astra_S3_src_{n:04}_v001_{size}.png'
        buf=(D/'entry/canvas'/name).read_bytes()
        a=cv.imdecode(np.frombuffer(buf,np.uint8),-1)
        b=cv.imdecode(np.frombuffer((D/'canvas'/name).read_bytes(),np.uint8),-1)
        assert a.shape==b.shape and buf[24:26]==bytes([8,6]) and buf.count(b'sRGB')==1
        assert cv.connectedComponents(np.uint8(a[:,:,3]>0),connectivity=8)[0]==2
        assert cv.connectedComponents(np.uint8(a[:,:,3]>=8),connectivity=8)[0]==2
        if n==0: assert buf==(prev/f'astra_S2_src_0071_v001_{size}.png').read_bytes()
        else:
            assert np.array_equal(a[:,970//q:],b[:,970//q:])
            assert np.array_equal(a[870//q:],b[870//q:])
            assert np.array_equal(a[:410//q],b[:410//q])
        files.append(dict(n=f'{n:04}',width=2048//q,source='S2_v004_0071' if n==0 else 'S3_v001_wing',file=name,sha256=hashlib.sha256(buf).hexdigest()))
for size in ['2048x1536','1024x768']:
    assert (D/f'proof05/0011_{size}.png').read_bytes()==(D/f'canvas/astra_S3_src_0011_v001_{size}.png').read_bytes()
def seq(path,key,n):
    return ['-framerate','24','-start_number',str(n),'-i',str(path/f'astra_{key}_src_%04d_v001_2048x1536.png')]
video=review/'join4.mp4'
if not video.exists():
    args=['ffmpeg','-nostdin','-n','-v','error',*seq(prev,'S2',59),*seq(D/'entry/canvas','S3',0),*seq(D/'canvas','S3',11),*seq(S/'paint/S4/v003/canvas','S4',1)]
    graph='[0:v]trim=end_frame=12,setpts=PTS-STARTPTS[a];[3:v]trim=end_frame=12,setpts=PTS-STARTPTS[d];[a][1:v][2:v][d]concat=n=4:v=1:a=0,fps=24[s];color=c=0x30374d:s=2048x1536:r=24,format=rgb24[b];[b][s]overlay=format=rgb:shortest=1,format=yuv420p[v]'
    subprocess.run(args+['-filter_complex_threads','4','-filter_complex',graph,'-map','[v]','-an','-frames:v','96','-c:v','libx264','-threads','5','-preset','fast','-crf','14','-g','12','-movflags','+faststart',str(video)],check=True)
v=json.loads(subprocess.check_output(['ffprobe','-v','error','-count_frames','-show_streams','-of','json',str(video)]))['streams']
assert len(v)==1 and (v[0]['width'],v[0]['height'],v[0]['nb_read_frames'],v[0]['avg_frame_rate'])==(2048,1536,'96','24/1')
s=io.StringIO(newline='')
writer=csv.DictWriter(s,fieldnames=files[0])
writer.writeheader()
writer.writerows(files)
dest=out/'entry4.csv'
if not dest.exists():
    with dest.open('xb') as fd: fd.write(s.getvalue().encode('utf-8-sig'))
assert dest.read_bytes()==s.getvalue().encode('utf-8-sig')
print('22 alternate PNGs and 96-frame join passed')
