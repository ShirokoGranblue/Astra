"""Normal and Fast natural encounters, aligned on the first combo hit and the single-hit return."""
import argparse
import csv
import json
import hashlib
from pathlib import Path
import subprocess

import cv2 as cv

cv.setNumThreads(2)
FF=["ffmpeg","-nostdin","-n","-v","error","-xerror"]

ROOT=Path("docs/review/trial/hurt_1/runtime/v004")
OUT=ROOT/"compare"
SOURCES=("normal","fast")
COLOUR=("0xd2befe","0xffcf8b")
HZ=60
PAD=HZ//2
CHAIN_LENGTH=187
SINGLE_RETURN=299


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream,"sha256").hexdigest()


def csv_write(path,rows):
    with path.open("x",newline="",encoding="utf-8-sig") as out:
        writer=csv.DictWriter(out,fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def read(mode,name):
    with (ROOT/mode/name).open("r",encoding="utf-8-sig",newline="") as stream:
        return list(csv.DictReader(stream))


def marks(mode,table):
    markers={}
    for r in read(mode,"contacts.csv"):
        if r["event"] in {"start","pulse","return"}:
            key=(int(r["hit"]),r["event"]=="return")
            i=int(r["output"])
            frame=table[i]
            assert all(frame[k]==r[k] for k in ["source","time_us","hit","clip","cel"])
            assert key not in markers and int(frame["output"])==i
            assert frame["clip"]==("idle" if key[1] else "hurt_1")
            assert key[1] or int(frame["cel"])>=7
            if r["event"]=="start":
                assert int(frame["cel"])==7
                assert table[i-1]["clip"]=="idle"
            if key[1]:
                assert table[i-1]["clip"]=="hurt_1"
            markers[key]=i
    expected=[(i,False) for i in range(1,8)]+[(7,True),(8,False),(8,True)]
    if list(markers)!=expected or sorted(set(markers.values()))!=list(markers.values()):
        raise ValueError(f"Unexpected encounter in {mode}: {markers}")
    return markers


def txt(text,x,y,size,colour,interval=""):
    timing=f":enable='{interval}'" if interval else ""
    return (f"drawtext=fontfile='C\\:/Windows/Fonts/msyh.ttc':text='{text}':"
            f"x={x}:y={y}:fontsize={size}:fontcolor={colour}{timing}")


def bar(x,y,w,h,colour,timing=""):
    interval=f":enable='{timing}'" if timing else ""
    return f"drawbox=x={x}:y={y}:w={w}:h={h}:color={colour}:t=fill{interval}"


def panel(m,segment,info):
    col=COLOUR[m]
    name=["普通模式","快速模式"][m]
    stage=["01    七连击","02    单次受击"][segment]
    begin,end=info["start"],info["stop_exclusive"]
    contacts,recovered=info["hit_local"],info["idle_local"]
    filters=[f"trim=start_frame={begin}:end_frame={end}",
             "crop=480:384:80:172","scale=800:640:flags=lanczos","setsar=1",
             "pad=800:792:0:76:0x121926",bar(0,0,800,5,col),bar(797,5,3,787,"0x0b111c"),
             txt(name,30,24,30,col),txt(SOURCES[m].upper(),174,33,18,"0xc9d1de"),
             txt("原片 1.5×   ·   36 Hz","(w-tw)/2",30,20,"0xc9d1de"),
             txt(stage,"w-tw-28",27,24,"0xe4e9f2"),
             txt("待机",30,739,25,"0xc7d4eb",f"lt(n,{contacts[0]})"),
             txt("回到待机",30,739,25,"0x9de7cd",f"gte(n,{recovered})"),
             txt("实录  %{pts} s","w-tw-28",744,19,"0xc9d1de")]
    width=48 if len(contacts)==7 else 396
    for j,start in enumerate(contacts):
        stop=contacts[j+1] if j+1<len(contacts) else recovered
        label=f"第 {j+1} 击" if len(contacts)>1 else "受击"
        filters.append(txt(label,30,739,25,col,f"between(n,{start},{stop-1})"))
        x=156+j*(width+10)
        filters.extend([bar(x,748,width,10,"0x34405a"),
                        bar(x,748,width,10,col,f"gte(n,{start})"),
                        bar(x,748,width,10,"0x9de7cd",f"gte(n,{recovered})")])
    # The on-screen clock is the source MP4 PTS, before the comparison resets it.
    filters.append("setpts=PTS-STARTPTS")
    return f"[v{m}{segment}]"+",".join(filters)+f"[p{m}{segment}]"


def plan(tables,events):
    filters=[f"[{i}:v]split=2[v{i}0][v{i}1]" for i in range(2)]
    segments=[]
    ledger=[]
    # Keep a contiguous 60 Hz source sequence per panel. The composite never
    # stretches a hit or holds a frame to force a return onto a chosen tick.
    for s,(first,last) in enumerate([(1,7),(8,8)]):
        return_local=SINGLE_RETURN-CHAIN_LENGTH
        n=return_local+PAD if s else CHAIN_LENGTH
        part={"section":s+1,"comparison_begin":len(ledger),"frames":n}
        for m,mode in enumerate(SOURCES):
            ev=events[mode]
            a=ev[8,True]-return_local if s else ev[1,False]-PAD
            b=a+n
            table=tables[mode]
            hits=[ev[i,False]-a for i in range(first,last+1)]
            restored=ev[last,True]-a
            if not (0<=a<b<=len(table) and 0<hits[0]<=hits[-1]<restored<n):
                raise ValueError(f"{mode} section {s+1} cannot fit inside the available footage")
            if s and a<segments[0][mode]["stop_exclusive"]:
                raise ValueError(f"{mode} sections overlap")
            assert all(r["clip"]=="idle" for r in table[a:a+hits[0]])
            assert all(r["clip"]=="hurt_1" for r in table[a+hits[0]:a+restored])
            assert all(r["clip"]=="idle" for r in table[a+restored:b])
            assert all(int(r["output"])==k for k,r in enumerate(table[a:b],a))
            part[mode]={"start":a,"stop_exclusive":b,"hit_local":hits,"idle_local":restored,
                        "last_hurt_cel":int(table[a+restored-1]["cel"]),
                        "return_output":a+restored,"return_comparison":len(ledger)+restored,
                        "lead":hits[0],"idle_frames":n-restored,"end_card_frames":0}
            filters.append(panel(m,s,part[mode]))
        part["lead"]=part["normal"]["lead"]
        filters.append(f"[p0{s}][p1{s}]hstack=inputs=2:shortest=1[pair{s}]")
        segments.append(part)
        for t in range(n):
            i=len(ledger)
            row={"frame":i,"pts_s":round(i/HZ,6),"section":s+1,
                 "from_start_s":round((t-part["lead"])/HZ,6)}
            for mode in SOURCES:
                entry=tables[mode][part[mode]["start"]+t]
                row[mode+"_state"]="viewport"
                row[mode+"_from_start_s"]=round((t-part[mode]["lead"])/HZ,6)
                row.update({mode+"_"+key:entry[key] for key in
                            ("output","source","pts_s","time_us","hit","clip","cel","event",
                             "base_x","base_y","local_x","local_y")})
            ledger.append(row)
    filters.append("[pair0][pair1]concat=n=2:v=1:a=0,format=yuv420p[final]")
    return filters,segments,ledger


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan",action="store_true",help="Inspect the CSV timing without decoding or writing")
    args=parser.parse_args()
    tables={mode:read(mode,"frames.csv") for mode in SOURCES}
    events={mode:marks(mode,tables[mode]) for mode in SOURCES}
    filters,segments,ledger=plan(tables,events)
    if args.plan:
        print(json.dumps(segments,indent=2))
        return
    OUT.mkdir(exist_ok=False)
    movie=OUT/"combat.mp4"
    cmd=FF+["-filter_complex_threads","2"]
    for mode in SOURCES:
        cmd+=["-threads","2","-i",str(ROOT/mode/"normal.mp4")]
    cmd+=["-filter_complex",";".join(filters),"-map","[final]","-an","-c:v","libx264","-threads","4",
          "-preset","veryfast","-crf","13","-movflags","+faststart","-fps_mode","passthrough","-enc_time_base","1/60",
          "-movie_timescale","60000",str(movie)]
    subprocess.run(cmd,check=True)
    csv_write(OUT/"timing.csv",ledger)

    # Read every delivered frame and compare both panels with their exact mapped
    # source frames. The checker samples unmodified central pixels only.
    capture=cv.VideoCapture(str(movie))
    assert capture.get(cv.CAP_PROP_FPS)==HZ
    readers={m:cv.VideoCapture(str(ROOT/m/"normal.mp4")) for m in SOURCES}
    results={m:[] for m in SOURCES}
    for i,row in enumerate(ledger):
        ok,image=capture.read()
        assert ok and image.shape==(792,1600,3)
        assert abs(capture.get(cv.CAP_PROP_POS_MSEC)-1000*i/HZ)<.01
        for m,mode in enumerate(SOURCES):
            stream=readers[mode]
            src=int(row[mode+"_output"])
            if int(stream.get(cv.CAP_PROP_POS_FRAMES))!=src:
                stream.set(cv.CAP_PROP_POS_FRAMES,src)
            ok,old=stream.read()
            assert ok and abs(stream.get(cv.CAP_PROP_POS_MSEC)-1000*src/HZ)<.01
            measured=image[78:715:5,800*m+2:800*m+795:5]
            original=old[173:556:3,81:560:3]
            delta=float(cv.absdiff(measured,original[:measured.shape[0],:measured.shape[1]]).mean())
            results[mode].append(delta)
    assert not capture.read()[0]
    for stream in [capture,*readers.values()]:
        stream.release()
    proof={"segments":segments,"width":1600,"height":792,"frames":len(ledger),"fps":HZ,"seconds":len(ledger)/HZ,
           "hurt_hz":36,"reference_rate":1.5,"sha256":sha(movie),"source_sha256":{m:sha(ROOT/m/"normal.mp4") for m in SOURCES},
           "max_rgb_sample_mae":{m:round(max(errors),3) for m,errors in results.items()}}
    assert max(proof["max_rgb_sample_mae"].values())<6,proof
    (OUT/"verify.json").write_text(json.dumps(proof,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(proof,indent=2))
    key=set()
    for part in segments:
        base=part["comparison_begin"]
        # Keep the final hit and both sides of each transition. If both modes
        # return together one picture shows both cuts.
        for mode in SOURCES:
            idle=part[mode]["idle_local"]
            key.update([base+part[mode]["hit_local"][-1],base+idle-1,base+idle])
    if len(key)%2:
        key.add(len(ledger)-1)
    sel="+".join(f"eq(n\\,{v})" for v in sorted(key))
    subprocess.run(FF+["-threads","2","-i",str(movie),"-filter_threads","1","-vf",
                   f"select={sel},scale=800:396:flags=lanczos,tile=2x{len(key)//2}:padding=4:margin=4:color=0x080d18",
                   "-frames:v","1",str(OUT/"contacts.png")],check=True)


if __name__=="__main__":
    main()
