"""Independent checks of chest linework, opaque reference pieces and review frame order."""
from check import cv,np,subprocess,json,here,review,composite,decode,rows,doc,save,dist
def body():
    f=str(review/'body.mp4')
    meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',f]))['streams'][0]
    assert meta['avg_frame_rate']=='6/1' and int(meta['nb_frames'])==24
    stream=subprocess.check_output(['ffmpeg','-nostdin','-loglevel','error','-i',f,'-vf','scale=1120:480:in_color_matrix=bt709:flags=area','-pix_fmt','bgr24','-f','rawvideo','-'])
    seq=np.frombuffer(stream,np.uint8).reshape(24,480,1120,3)
    layers=None
    out=[]
    for v in (5,6):
        ref=[]
        for n in range(48,72):
            p=here.parent/f'v{v:03}'/'canvas'/f'astra_S4_src_{n:04}_v{v-2:03}_2048x1536.png'
            ref.append(composite(decode(p.read_bytes())[390:870,634:1194]))
        for j,actual in enumerate(seq):
            n=j+48
            x=(v-5)*560
            region=actual[70:440,x+80:x+480]
            diffs=[cv.absdiff(region,w[70:440,80:480]).mean() for w in ref]
            best=int(np.argmin(diffs))
            assert diffs[j]-diffs[best]<.015,(v,n,best+48,diffs[j],diffs[best])
            rec=json.loads((here.parent/f'v{v:03}'/'tracks'/f'{n:04}.json').read_bytes())
            # Use a fixed master-space window, not automatic tracking or a scale change.
            im=ref[j][104:289,210:363]
            gray=cv.cvtColor(im,cv.COLOR_BGR2GRAY)
            grad=cv.magnitude(cv.Sobel(gray,cv.CV_32F,1,0),cv.Sobel(gray,cv.CV_32F,0,1))
            data=dict(version=v,frame=f'{n:04}',closest=best+48,mae=round(float(diffs[j]),4),method=rec['source'],
                      collar='',jewel='',buckle='',opaque_samples='',strong_edges=int((grad>230).sum()))
            if v==6:
                a=rec['audit']['parts']
                if not layers:layers=a
                assert a==layers and len(a)==7 and all(r[-1]==1 for r in a)
                data['opaque_samples']=len(a)
                def pair(k):return ' '.join(f'{value:.2f}' for value in rec[k])
                data.update(collar=pair('collar'),jewel=pair('chest'),buckle=pair('buckle'))
            out.append(data)
    print('Correct nearest body frames',sum(int(r['frame'])==r['closest'] for r in out),'of',len(out))
    save('body.csv',out)
    for v in (5,6):
        print(v,[r['strong_edges'] for r in out if r['version']==v and int(r['frame'])>=60])
body()
