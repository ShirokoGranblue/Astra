"""Cut the second Strike from each actual viewport recording, on the play request."""
from pathlib import Path
import csv,json,bisect,subprocess,sys,hashlib,re,os,itertools
import numpy as np
import cv2
base=Path(__file__).resolve().parents[1]
v018=base.parent/'v003/host/runs/fast01'
out=Path(sys.argv[1]).resolve()
work=base/'.local'
work.mkdir(exist_ok=True)
os.chdir(work)
fps=60
ff=['ffmpeg','-nostdin','-v','error','-n']
W,H=400,316
class Run:
    def __init__(self,name,version,mode):
        self.name,self.version,self.mode=name,version,mode
        path=v018 if name=='old01' else base/'host/runs'/name
        log=(path/'events.log').read_text()
        assert ('[Astra] v'+version+' ready local Ironclad' in log and 'percent=120' in log and
                'new singleplayer run shouldSave=false' in log and 'done hp=' in log and 'failed' not in log)
        assert 'room speed='+('Fast' if mode=='快速' else 'Normal') in log
        folder,=(path/'AstraSeamRelease018').glob('film_*')
        data=folder/'capture.rgba'
        with (folder/'frames.csv').open() as f: rows=list(csv.DictReader(f))
        self.rows=rows
        assert data.stat().st_size==1280*720*4*len(rows)
        assert all(r['visual_visible']==r['host_visible']=='1' for r in rows)
        assert [k for k,_ in itertools.groupby(r['clip'] for r in rows)]==['idle','attack_2','idle','attack_3','idle','attack_2','idle','attack_3','idle']
        assert all(r['rig']=='SlashRig' for r in rows)
        def times(pattern):return [int(s) for s in re.findall(pattern,log,re.M)]
        request=times(r'^ASTRA_DRIVER (\d+) request StrikeIronclad')[1]
        start=times(r'^ASTRA (\d+) trigger Attack')[1]
        contact=times(r'^ASTRA (\d+) contact attack_3/030')[0]
        a=self.begin=next(i for i,r in enumerate(rows) if r['clip']=='attack_3')
        h=self.strike=next(i for i,r in enumerate(rows) if r['clip']=='attack_3' and float(r['tick'])==35)
        z=self.end=next(i for i,r in enumerate(rows) if i>a and r['clip']=='idle')
        t=self.time=[int(r['us'])-request*1000 for r in rows]
        assert a<h<z and t[h]<500000 and t[0]<-750000 and t[-1]>1300000 and min(np.diff(t))>0
        self.metrics=dict(take=name,version=version,mode=mode,scale_percent=120,draws=len(rows),request_ms=request,trigger_ms=start,
            contact_ms=contact,trigger_to_contact_ms=contact-start,first_attack_draw=a,contact_draw=h,idle_draw=z,attack_draws=z-a,
            request_to_first_draw_ms=t[a]/1000,request_to_contact_draw_ms=t[h]/1000,request_to_idle_draw_ms=t[z]/1000,
            max_draw_interval_within_slash_ms=int(max(np.diff(t[a-1:z+1])))/1000)
        im=np.memmap(data,'uint8','r',shape=(len(rows),720,1280,4))
        # Edge contrast is only a proxy for sharpness. It varies slightly with pose.
        def sigma(i):
            gray=cv2.cvtColor(im[i,273:366,270:370,:3],cv2.COLOR_RGB2GRAY)
            return float(cv2.Laplacian(gray,cv2.CV_32F).std())
        for part,i in [('entry',a),('exit',z)]:
            x,y=sigma(i-1),sigma(i)
            self.metrics[part+'_edge_delta_pct']=round(abs(x-y)/max(x,y)*100,2)
        if name=='old01':
            (out/'old_draws.csv').write_bytes((folder/'frames.csv').read_bytes())
            (out/'old_events.txt').write_text('\n'.join(l for l in log.splitlines() if l.startswith(('ASTRA ','ASTRA_FILM ','ASTRA_DRIVER ','[Astra] v')) and ' enter node=' not in l and ' play type=' not in l)+'\n',encoding='utf8')
        self.low=bisect.bisect_right(t,-800000)-1
        n=bisect.bisect_right(t,1390000)-self.low
        dest=work/(name+'.fullcrop')
        if not dest.exists():
            subprocess.run(ff+['-f','rawvideo','-video_size','1280x720','-pixel_format','rgba','-framerate','60','-skip_initial_bytes',str(self.low*1280*720*4),'-i',str(data),'-vf','crop=400:316:130:208','-frames:v',str(n),'-c:v','rawvideo','-pix_fmt','rgb24','-f','rawvideo',str(dest)],check=True)
        assert dest.stat().st_size==n*W*H*3
        self.crops=np.memmap(dest,'uint8','r',shape=(n,H,W,3))
    def ix(self,u):return bisect.bisect_right(self.time,u)-1
    def state(self,i):
        return '待机' if i<self.begin else '起手' if i<self.strike else '主斩' if i==self.strike else '收势' if i<self.end else '回到待机'
    def frame(self,i):
        assert self.low<=i<len(self.crops)+self.low
        return self.crops[i-self.low]
old,fast,normal=[Run(*spec) for spec in [('old01','0.1.8','快速'),('fast01','0.1.9','快速'),('normal01','0.1.9','普通')]]
report=[v.metrics for v in (old,fast,normal)]
print(report,flush=True)
(out/'timings.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

# FFmpeg assembles lossless viewport crops. Overlay times are tied to actual
# post-draw timestamps, never to nominal frame indices.
class Labels:
    def __init__(self,width,height):
        self.lines=['[Script Info]',f'PlayResX: {width}',f'PlayResY: {height}','ScaledBorderAndShadow: yes','ScriptType: v4.00+','',
        '[V4+ Styles]','Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
        'Style: Base,Microsoft YaHei,34,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,7,0,0,0,1','',
        '[Events]','Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
    def tag(self,start,end,x,y,txt,size=32,color='EEF2FF',align=7,bold=0):
        def ts(n):
            t=int(n*100/fps)
            return f'0:00:{t//100:02d}.{t%100:02d}'
        rgb=color[4:]+color[2:4]+color[:2]
        self.lines.append(fr'Dialogue: 0,{ts(start)},{ts(end)},Base,,0,0,0,,{{\an%u\pos(%d,%d)\fs%u\1c&H%s&\b%u}}%s'%(align,x,y,size,rgb,bold,txt))
    def write(self,file):
        Path(file).write_text('\n'.join(self.lines)+'\n',encoding='utf-8-sig')
sky='9BB7E1';mint='86E8CF';sand='F9CB88';silk='F4F7FF'
title=Labels(1600,912)
events=[]
vmap=[]
for k,(left,kind) in enumerate([(old,'版本对照'),(normal,'模式对照')]):
    for factor,pre,length in [(1,42,120),(4,21,90)]:
        start=len(events)
        stop=start+factor*length
        title.tag(start,stop,32,21,'单手斜劈   /   '+kind,42,silk,7,1)
        title.tag(start,stop,1568,26,'角色 120%     ·     同步至第二张「打击」     ·     '+('原速  1×' if factor==1 else '慢放  0.25×'),29,sky,9)
        for j,item in enumerate([left,fast]):
            base_x=30+780*j
            color=mint if j else sand
            what=('上一版' if j==0 else '已安装') if k==0 else ('普通模式' if j==0 else '快速模式')
            title.tag(start,stop,base_x,91,what+'     v'+item.version+('   ·   快速模式' if k==0 else ''),32,color,7,1)
            h=item.metrics['request_to_contact_draw_ms'];z=item.metrics['request_to_idle_draw_ms']
            title.tag(start,stop,base_x,778,f'主斩   {h:.0f} ms         回到待机   {z:.0f} ms',33,silk,7,1)
            last=None
            for tick in range(length*factor):
                ix=item.ix(round((tick/factor-pre)*1e6/fps))
                label=item.state(ix)
                if label!=last:
                    if last:title.tag(left_edge,start+tick,base_x+749,93,last,30,color,9,1)
                    last=label;left_edge=start+tick
            title.tag(left_edge,stop,base_x+749,93,last,30,color,9,1)
        title.tag(start,stop,30,850,'时间从出牌请求算起，取游戏实际绘制的第一帧主斩和回待机画面。',25,sky)
        for tick in range(length*factor):
            u=round((tick/factor-pre)*1e6/fps)
            l,r=left.ix(u),fast.ix(u)
            events.append((left,l,fast,r))
            vmap.append([len(events)-1,factor,u,left.name,l,fast.name,r])
            n=len(events)-1
            title.tag(n,n+1,1567,846,('出牌前   ' if u<0 else '出牌后   ')+f'{abs(u)/1000:.0f} ms',29,mint if u>=0 else sky,9,1)
        if factor==4:
            for item,idx in [(left,1),(fast,3)]:
                seen={p[idx] for p in events[start:stop]}
                assert set(range(item.begin-1,item.end+2))<=seen
title.write('duel.ass')
with (out/'alignment.csv').open('w',newline='',encoding='utf8') as f:
    writer=csv.writer(f);writer.writerow(['frame','slowed_by','from_card_us','left','left_draw','right','right_draw']);writer.writerows(vmap)
fx=('split=2[a][b];[a]crop=400:316:0:0,scale=760:600:flags=lanczos[l];[b]crop=400:316:0:316,scale=760:600:flags=lanczos[r];'
    '[l]pad=780:600:0:0:color=0x101725[lp];[lp][r]hstack,pad=1600:912:30:146:color=0x101725,'
    'drawbox=x=30:y=80:w=1540:h=2:color=0x34455f:t=fill,drawbox=x=30:y=834:w=1540:h=2:color=0x34455f:t=fill,ass=duel.ass')
def encode(pairs,filters,dest,width,height,fps0,opts):
    with subprocess.Popen(ff+['-f','rawvideo','-s',f'{width}x{height}','-pix_fmt','rgb24','-framerate',str(fps0),'-i','pipe:0','-filter_complex_threads','3','-filter_complex',filters]+opts+[str(dest)],stdin=subprocess.PIPE) as proc:
        with proc.stdin:
            for frame in pairs: proc.stdin.write(frame)
        assert proc.wait()==0
def send():
    for a,i,b,j in events:
        yield a.frame(i);yield b.frame(j)
output=out/'Astra_slash.mp4'
encode(send(),fx,output,400,632,fps,['-an','-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-preset','veryfast','-threads','4','-movflags','+faststart'])
meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','frame=best_effort_timestamp_time','-of','json',str(output)]))
assert len(meta['frames'])==len(events)
assert all(abs(float(f['best_effort_timestamp_time'])-i/fps)<.0001 for i,f in enumerate(meta['frames']))
print('verified',len(events),'frames,',len(events)/fps,'s')

# Preserve adjacent draws. Each row comes from one run, regardless of refresh rate.
sheet=Labels(1680,1040)
sheet.tag(0,60,30,16,'单手斜劈   /   待机交界',40,silk,7,1)
sheet.tag(0,60,1640,25,'角色 120%     ·     相邻实机画面     ·     标注为绘制序号',27,sky,9)
shots=[]
for col,heading in enumerate(['待机末帧','起手首帧','收势末帧','待机首帧']):
    sheet.tag(0,60,404+360*col,84,heading,29,sky,8)
for num,item in enumerate((old,fast,normal)):
    center=269+num*298
    sheet.tag(0,60,28,center-44,'v'+item.version,37,sand if num==0 else mint,7,1)
    sheet.tag(0,60,28,center+8,item.mode+'模式',29,silk)
    for col,idx in enumerate((item.begin-1,item.begin,item.end-1,item.end)):
        shots.append(item.frame(idx))
        sheet.tag(0,60,238+360*col,center+91,'#'+str(idx).zfill(3),24,silk,7,1)
sheet.write('seams.ass')
encode(shots,'crop=176:143:88:55,scale=352:286:flags=lanczos,tile=4x3:padding=8:color=0x101725,pad=1680:1040:228:136:color=0x101725,ass=seams.ass',out/'seams.png',400,316,60,['-frames:v','1'])
