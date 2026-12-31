"""Encode one isolated AstraHurt viewport recording. Source files are read-only."""
import argparse
import csv
import hashlib
import json
import math
import mmap
from pathlib import Path
import subprocess

import cv2 as cv
import numpy as np

W, H = 1280, 720
STRIDE = W * H * 4
RATE = 60
FF = ["ffmpeg", "-nostdin", "-n", "-v", "error", "-xerror"]
RAW = ["-f", "rawvideo", "-pix_fmt", "rgba", "-video_size", f"{W}x{H}",
       "-framerate", str(RATE), "-i", "pipe:0"]
cv.setNumThreads(2)


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def csv_write(path, rows):
    with path.open("x", newline="", encoding="utf-8-sig") as out:
        writer = csv.DictWriter(out, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)


def load_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.DictReader(stream))
    if not rows:
        raise ValueError("Empty frames.csv")
    for i, row in enumerate(rows):
        if None in row or None in row.values():
            raise ValueError(f"Ragged input row {i}")
        for key in ("index", "us", "cel", "hit"):
            row[key] = int(row[key])
        if row["index"] != i or (i and row["us"] < rows[i-1]["us"]):
            raise ValueError(f"Bad order at viewport frame {i}")
    return rows


def moments(rows):
    """Select from measured clip transitions. Do not label unobserved impacts."""
    notes = {}
    def note(i, what):
        if 0 <= i < len(rows):
            notes.setdefault(i, []).append(what)
    note(0, "起始")
    boundaries = [0]
    for i in range(1, len(rows)):
        a, b = rows[i-1], rows[i]
        if b["hit"] != a["hit"]:
            note(i-1, "受击前")
            note(i, "命中")
        if b["clip"] != a["clip"]:
            if b["clip"] == "idle":
                note(i-1, "收势")
                note(i, "回待机")
            elif b["clip"] == "hurt_1":
                note(i, "切入")
        if b["hit"] != a["hit"] or b["clip"] != a["clip"]:
            boundaries.append(i)
        if b.get("event") and b.get("event") != a.get("event"):
            signal = b["event"].lower()
            if signal in ("start", "strike", "return", "hit", "pulse"):
                note(i, {"start":"切入", "return":"回待机"}.get(signal,"受力"))
    boundaries.append(len(rows))
    for begin, end in zip(boundaries, boundaries[1:]):
        if rows[begin]["clip"] != "hurt_1":
            continue
        # Find actual observed samples near the wince, recoil and release.
        for target, name in [(7, "受力"), (19, "后撤"), (39, "睁眼")]:
            match = min(range(begin,end),key=lambda j:abs(rows[j]["cel"]-target))
            if abs(rows[match]["cel"]-target) <= 1:
                note(match, name)
        if (end < len(rows) and rows[end]["clip"] != "idle"
                and end-begin > 2 and not any(i in notes for i in range(begin+1,end-1))):
            note((begin+end)//2, "连击间")
    note(len(rows)-1, "末帧")
    return {i: "·".join(dict.fromkeys(v)) for i,v in sorted(notes.items())}


def timeline(rows, marks):
    times = np.array([r["us"] for r in rows], np.int64)
    times -= times[0]
    # Compare exact integer grid positions. Keep original viewport order at ties.
    count = 1 + round(int(times[-1]) * RATE / 1_000_000)
    pts = np.arange(count, dtype=np.int64) * 1_000_000
    pos = times * RATE
    after = np.minimum(np.searchsorted(pos, pts),len(rows)-1)
    before = np.maximum(after-1,0)
    source = np.where(pts-pos[before] < pos[after]-pts,before,after)
    # Very brief hit frames may fall between ticks. Preserve the nearest such
    # sample per tick, with a record of any contacts the output cannot fit.
    candidates = {}
    for i,label in marks.items():
        tick = int((pos[i]+499_999)//1_000_000)
        tick = min(tick,count-1)
        priority = 0 if "命中" in label else 1 if "切入" in label or "回待机" in label else 2
        value = (priority, abs(int(pos[i]-pts[tick])),i)
        candidates[tick] = min(value, candidates.get(tick,value))
    for t,(_,_,i) in candidates.items():
        source[t] = i
    if np.any(np.diff(source)<0):
        raise ValueError("Inconsistent PTS mapping")
    return [{"output":j, "source":int(i), "time_us":rows[i]["us"],
             "pts_s":round(j/RATE,6),"half_pts_s":round(j*2/RATE,6),
             "offset_ms":round(float(pos[i]-pts[j])/RATE/1000,3),
             **{k:v for k,v in rows[i].items() if k not in ("index","us")}}
            for j,i in enumerate(source)]


def stream_frames(pixels, indices, tail):
    with subprocess.Popen(FF+RAW+tail, stdin=subprocess.PIPE) as proc:
        try:
            for i in indices:
                proc.stdin.write(memoryview(pixels)[i*STRIDE:(i+1)*STRIDE])
        finally:
            proc.stdin.close()
        if proc.wait():
            raise RuntimeError(f"Encoder failed for {tail[-1]}")


def sheets(target, pixels, rows, marks, table, mode):
    outputs = {}
    for entry in table:
        outputs.setdefault(entry["source"],entry["output"])
    picked = [{"source":i,"output":outputs.get(i,""),"time_us":rows[i]["us"],
               "elapsed_s":round((rows[i]["us"]-rows[0]["us"])/1e6,6),
               "clip":rows[i]["clip"],"cel":rows[i]["cel"],"hit":rows[i]["hit"],
               "event":rows[i].get("event",""),"note":text} for i,text in marks.items()]
    csv_write(target/"contacts.csv", picked)
    # Keep a fixed crop around the player so recoil distances are comparable.
    chunks = [picked[i:i+24] for i in range(0,len(picked),24)]
    for page,group in enumerate(chunks,1):
        count = len(group)
        filters = ["crop=464:328:86:206", "pad=iw:ih+43:0:0:0x151d2c"]
        for j,item in enumerate(group):
            cel = item["cel"]
            if item["clip"] == "idle":
                frame = f"待机 {cel+1:03}"
            elif item["clip"] == "hurt_1":
                frame = f"受击 {cel:04}"
            else:
                frame = f"其他 {cel:03}"
            note = item["note"].split("·")[0]
            time = f'{item["elapsed_s"]:.3f}'
            caption = f'{mode}   {time} s    {frame}    #{item["hit"]}   {note}'
            color = "0xf7cf99" if "命中" in item["note"] else "0xe3e5fb"
            filters.append("drawtext=fontfile='C\\:/Windows/Fonts/msyh.ttc':fontsize=17:"
                           f"x=12:y=h-32:fontcolor={color}:text='{caption}':enable='eq(n,{j})'")
        cols = 4 if count > 12 else min(3,count)
        filters.append(f"tile={cols}x{math.ceil(count/cols)}:padding=5:margin=5:color=0x0b101c")
        suffix = "" if page==1 else f"_{page:02}"
        stream_frames(pixels,[m["source"] for m in group],
                      ["-vf", ",".join(filters), "-frames:v", "1", str(target/f"contact{suffix}.png")])
    return [x["source"] for x in picked if x["output"]==""]


def playback(path, hz, table, pixels):
    obj = json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams",
        "-show_packets","-show_entries","stream=width,height,nb_frames,duration,avg_frame_rate:"
        "packet=pts_time,duration_time,data_hash","-show_data_hash","sha256","-of","json",str(path)]))
    meta,=obj["streams"]
    n=len(table)
    if not (meta["width"]==W and meta["height"]==H and int(meta["nb_frames"])==n and
            meta["avg_frame_rate"]==f"{hz}/1" and abs(float(meta["duration"])-n/hz)<.00001):
        raise ValueError(f"Wrong video stream {meta}")
    packets=sorted(obj["packets"],key=lambda p:float(p["pts_time"]))
    if len(packets)!=n or any(abs(float(p["pts_time"])-j/hz)>.00001 or
                              abs(float(p["duration_time"])-1/hz)>.00001 for j,p in enumerate(packets)):
        raise ValueError("Invalid presentation grid")
    # Verify every decoded frame and compare to the mapped source sample. The
    # half-speed file carries the very same H.264 payload with doubled PTS.
    reader=cv.VideoCapture(str(path))
    errors=[]
    for entry in table:
        ok,img=reader.read()
        if not ok or img.shape!=(H,W,3):
            raise ValueError(f"Decode error {entry['output']}")
        if hz==RATE:
            src=np.ndarray((H,W,4),np.uint8,buffer=pixels,offset=entry["source"]*STRIDE)
            errors.append(float(cv.absdiff(img[::6,::6],src[::6,::6,2::-1]).mean()))
    if reader.read()[0]:
        raise ValueError("Extra frames")
    reader.release()
    stats=dict(frames=n,hz=hz,seconds=float(meta["duration"]),sha256=sha(path))
    if errors:
        stats.update(max_sample_rgb_mae=round(max(errors),4),worst_output=errors.index(max(errors)))
    return stats, [p["data_hash"] for p in packets]


def encode(source,target,mode):
    rows=load_rows(source/"frames.csv")
    raw=source/"capture.rgba"
    if raw.stat().st_size != STRIDE*len(rows):
        raise ValueError("Capture stride mismatch")
    marks=moments(rows)
    table=timeline(rows,marks)
    target.mkdir(parents=True,exist_ok=False)
    normal,half=target/"normal.mp4",target/"half.mp4"
    csv_write(target/"frames.csv",table)
    with raw.open("rb") as stream, mmap.mmap(stream.fileno(),0,access=mmap.ACCESS_READ) as pixels:
        stream_frames(pixels,(row["source"] for row in table),["-an","-c:v","libx264","-threads","6",
                      "-pix_fmt","yuv420p","-preset","veryfast","-crf","14","-movflags","+faststart",str(normal)])
        subprocess.run(FF+["-i",str(normal),"-map","0:v:0","-c:v","copy","-bsf:v",
                            "setts=pts=2*PTS:dts=2*DTS:duration=2*DURATION","-movflags","+faststart",str(half)],check=True)
        missed=sheets(target,pixels,rows,marks,table,mode)
        real,data=playback(normal,RATE,table,pixels)
        slow,copy=playback(half,RATE//2,table,pixels)
        if data!=copy:
            raise ValueError("Half-speed payload mismatch")
    gaps=[(b["us"]-a["us"])/1000 for a,b in zip(rows,rows[1:])]
    report=dict(mode=mode,source_frames=len(rows),source_csv_sha256=sha(source/"frames.csv"),
                first_us=rows[0]["us"],last_us=rows[-1]["us"],longest_gap_ms=max(gaps,default=0),
                gaps_over_100ms=[i+1 for i,g in enumerate(gaps) if g>100],
                source_hits=list(dict.fromkeys(row["hit"] for row in rows)),
                mapped_hits=list(dict.fromkeys(row["hit"] for row in table)),
                contacts_not_on_60hz_grid=missed,
                normal=real,half=slow,identical_payload=True,
                max_offset_ms=max(abs(x["offset_ms"]) for x in table))
    (target/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(report,ensure_ascii=False))


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source",type=Path)
    parser.add_argument("target",type=Path)
    parser.add_argument("--mode",choices=["Normal","Fast"],default="")
    args=parser.parse_args()
    encode(args.source,args.target,args.mode)
