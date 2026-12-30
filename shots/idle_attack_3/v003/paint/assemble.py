"""Build the four offline cuts and previews from unmodified cels. No frame interpolation."""
import csv
import hashlib
import json
from pathlib import Path
from subprocess import Popen, PIPE, run
from math import dist

here = Path(__file__).resolve().parent
review = here.parent/'review'
attack = here.parents[2]/'attack_3/v001'
prior = here.parents[1]/'v002/paint'
action = attack/'paint/S1_S4/v014/canvas'
checks = attack/'review/s01_s04_v014/check'
db = {}
FPS = 96


def load(name):
    return json.loads(name.read_bytes())


def read_csv(name):
    with name.open(encoding='utf-8-sig') as stream:
        return list(csv.DictReader(stream))


def add(key, part, label, pair, fist, tip, hashes, hit=False):
    assert key not in db
    png = pair[0].relative_to(here.parents[2]).as_posix()
    path = '../../../'+png
    row = dict(label=label, part=part, ticks=4 if part=='idle' else 1, image=path, hit=hit)
    assert (review/path).resolve() == pair[0].resolve()
    db[key] = (row, pair, fist, tip, hashes)


def sources():
    for r in read_csv(checks/'frames.csv')[1:70]:
        i = int(r['frame'])
        add('a%03d'%i, 'attack', '斜劈 %03d'%i,
            [action/('astra_S1-S4_v014_%04d_%dx%d.png'%(i,s,s*3//4)) for s in [1024,2048]],
            [float(r['hand_x']),float(r['hand_y'])],[float(r['tip_x']),float(r['tip_y'])],
            [r['sha256_small'],r['sha256']], i==30)
    refs = [f for f in sorted((prior/'canvas/records').glob('i*.json'))]
    fresh = sorted((here/'canvas/records').glob('*.json'))
    assert len(refs)==120 and len(fresh)==18
    for f in refs+fresh:
        r=load(f)
        b=r['blade']
        length=dist(b['guard'],b['tip']) / b.get('projection',1)
        assert 547.99 < length < 548.76, (f,length)
        axis = dist(b['guard'],b['tip']) + dist(b['guard'],b['fist'])
        assert abs(axis-dist(b['fist'],b['tip'])) < .003, f
        assert r['debris']==[0,0], f
        label={'attack':'斜劈 %03d','idle':'待机 %03d','in':'起手 %02d','out':'收势 %02d'}[r['kind']]%r['index']
        add(f.stem,r['kind'],label,
            [f.parents[1]/s/(f.stem+'.png') for s in ['1024','2048']],b['fist'],b['tip'],[r['1024'],r['2048']])
    assert len(db)==96+80+31
    for row,files,_,_,hashes in db.values():
        for f,digest in zip(files,hashes):
            data=f.read_bytes()
            assert b'sRGB' in data[:200] and data[25]==6
            assert hashlib.sha256(data).hexdigest()==digest, f


def cut(p,before):
    first=(p-before)%96+1
    pre=['i%03d'%((first+j-1)%96+1) for j in range(before)]
    start=['in%03d_%02d'%(p,n) for n in range(1,7)]
    body=['a%03d'%n for n in range(1,81)]
    end=['out_%02d'%n for n in range(1,8)]
    post=['i%03d'%n for n in range(1,first)]
    assert pre[-1]=='i%03d'%p and int(post[-1][1:])+1==int(pre[0][1:])
    return pre, start+body+end, post


def timeline():
    phases=[]
    with (review/'exposures.csv').open('w',newline='',encoding='utf-8') as stream:
        w=csv.writer(stream)
        w.writerow('phase index tick seconds_from_card ticks source hand_x hand_y tip_x tip_y hand_step tip_step sha256_1024 sha256_2048'.split())
        for p,before,title in [(1,49,'呼气末'),(32,64,'第一次吸气'),(56,28,'回落'),(79,40,'第二次吸气')]:
            pre,mid,post=cut(p,before)
            order=pre+mid+post
            rows=[]
            tick=0
            for i,key in enumerate(order):
                row,files,hand,tip,hashes=db[key]
                last=db[order[i-1]]
                assert last[4][0]!=hashes[0] and last[4][1]!=hashes[1]
                if row['hit']:
                    assert tick-4*before==35
                if key==post[0] and i>before:
                    assert tick-4*before==93
                w.writerow([p,i,tick,'%.7f'%((tick-before*4)/FPS),row['ticks'],key,*hand,*tip,
                            round(dist(hand,last[2]),4),round(dist(tip,last[3]),4),*hashes])
                rows.append(row)
                tick+=row['ticks']
            phases.append(dict(name='%03d · %s'%(p,title),key=str(p),rows=rows))
    (review/'timeline.js').write_text('window.ASTRA='+json.dumps(dict(fps=FPS,phases=phases),
            ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')


def video(name,keys,rate):
    dest=review/(name+'.mp4')
    assert not dest.exists(),dest
    graph='color=c=0x293247:s=1024x768:r=%d,format=rgb24[bg];[bg][0:v]overlay=0:0:format=rgb:alpha=straight:shortest=1,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1[out]'%rate
    order=[k for k in keys for i in range(1 if name=='idle' else db[k][0]['ticks'])]
    cmd=['ffmpeg','-nostdin','-v','error','-n','-f','image2pipe','-framerate',str(rate),'-vcodec','png','-i','-',
         '-filter_complex',graph,'-map','[out]','-frames:v',str(len(order)),'-an','-c:v','libx264','-threads','6',
         '-preset','veryfast','-crf','12','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
         '-movflags','+faststart',str(dest)]
    with Popen(cmd,stdin=PIPE) as proc:
        for key in order:
            proc.stdin.write(db[key][1][0].read_bytes())
        proc.stdin.close()
        assert proc.wait()==0
    meta=json.loads(run(['ffprobe','-v','error','-select_streams','v:0','-count_frames','-show_entries',
                      'stream=r_frame_rate,nb_read_frames,duration','-of','json',dest],check=True,stdout=PIPE).stdout)['streams'][0]
    assert int(meta['nb_read_frames'])==len(order) and meta['r_frame_rate']==f'{rate}/1'
    assert abs(float(meta['duration'])-len(order)/rate)<.00001
    print(name,meta,flush=True)


def previews():
    pre,body,post=cut(1,49)
    joined=pre+body+post
    video('idle',['i%03d'%i for i in range(1,97)],24)
    video('normal',joined,96)
    video('half',joined,48)
    video('chain',cut(32,64)[0][-25:]+cut(32,64)[1]+['i001']+body+post[:25],96)


if __name__=='__main__':
    sources()
    timeline()
    previews()
