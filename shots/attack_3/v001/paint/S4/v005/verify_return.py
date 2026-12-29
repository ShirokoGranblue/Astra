"""Check the paired close-up against both sets of independent PNGs."""
from check import cv,np,subprocess,json,here,review,composite,decode,rows,doc,save
def audit():
    src=str(review/'return.mp4')
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',src]))['streams'][0]
    assert meta['avg_frame_rate']=='6/1' and int(meta['nb_frames'])==20
    rgb=subprocess.check_output(['ffmpeg','-nostdin','-loglevel','error','-i',src,'-vf','scale=960:368:in_color_matrix=bt709:flags=area','-pix_fmt','bgr24','-f','rawvideo','-'])
    seq=np.frombuffer(rgb,np.uint8).reshape(20,368,960,3)
    out=[]
    for v in [4,5]:
        target=[]
        for n in range(52,72):
            p=here.parent/f'v{v:03}'/'canvas'/f'astra_S4_src_{n:04}_v{v-2:03}_2048x1536.png'
            a=decode(p.read_bytes())[156:1428,156:1820]
            target.append(cv.resize(composite(a),(480,368),interpolation=cv.INTER_AREA)[47:355,53:395])
        for j,actual in enumerate(seq):
            x=(v-4)*480
            region=actual[47:355,x+53:x+395]
            diffs=[cv.absdiff(region,w).mean() for w in target]
            best=int(np.argmin(diffs))
            assert diffs[j]-diffs[best]<.018,(j,best,diffs[j],diffs[best])
            out.append(dict(version=v,index=j,expected=j+52,closest=best+52,mae=round(float(diffs[j]),5)))
    save('return.csv',out)
    for w in (1024,2048):
        d=[float(row['rgb_mae']) for row in rows(doc/'seam.csv') if int(row['width'])==w and int(row['frame'])>=53]
        assert len(d)==19 and np.all(np.diff(d)<0)
    print('20 x 2 frames verified, nearest matches:',sum(r['closest']==r['expected'] for r in out))
audit()
