"""Compare neighboring real game draws across each idle/attack boundary."""
import csv
from itertools import chain
from pathlib import Path
import statistics
import subprocess
import sys

import numpy as np
import cv2


ROOT = Path(__file__).resolve().parent.parent
REGIONS = {
    "face": (297, 307, 346, 346),
    "shoulders": (288, 346, 354, 382),
    "actor": (206, 302, 397, 495),
}


def read_take(take, old=False):
    base, folder = (ROOT.parent / "v001", "AstraSlashRelease017") if old else (ROOT, "AstraSeamRelease018")
    film, = (base / "host/runs" / take / folder).glob("film_*")
    with (film / "frames.csv").open(encoding='utf8') as fp:
        rows = list(csv.DictReader(fp))
    images = np.memmap(film / "capture.rgba", dtype=np.uint8, mode="r", shape=(len(rows), 720, 1280, 4))
    seams = [i for i in range(1, len(rows)) if rows[i-1]["clip"] != rows[i]["clip"]]
    assert len(seams) == 8 and seams[0] >= 9 and seams[-1]+9 <= len(rows)
    results = []
    for n, i in enumerate(seams):
        a, b = rows[i-1:i+1]
        dt = int(b["us"])-int(a["us"])
        result = dict(version="0.1.7" if old else "0.1.8", take=take, seam=n+1,
                      phase=a["clip"]+">"+b["clip"], before=i-1, after=i,
                      before_cel=a["cel"], after_cel=b["cel"], dt_us=dt)
        for label, (x1,y1,x2,y2) in REGIONS.items():
            roi = images[i-1:i+1, y1:y2, x1:x2, :3].astype(np.int16)
            diff = np.abs(roi[1]-roi[0])
            result[label+"_mae"] = round(float(diff.mean()), 3)
            result[label+"_changed_px"] = int((diff.max(axis=2)>20).sum())
        # Detect the old bilinear/shader change independently of displacement.
        # The standard deviation is an edge contrast proxy, not a quality score.
        edge = [cv2.Laplacian(cv2.cvtColor(frame[306:382,279:353],cv2.COLOR_RGBA2GRAY),cv2.CV_32F).std()
                for frame in images[i-1:i+1]]
        result["edge_sigma_before"], result["edge_sigma_after"] = [round(float(x),3) for x in edge]
        result["edge_delta_pct"] = round(float(abs(edge[1]-edge[0])/max(edge)*100),2)
        results.append(result)
    print(take, "0.1.7" if old else "0.1.8", "median RGB MAE",
          {label:round(statistics.median(r[label+"_mae"] for r in results),3) for label in REGIONS},
          "median edge change (%)",statistics.median(r["edge_delta_pct"] for r in results))
    return results, images


def export(name, frames, options):
    cmd = ["ffmpeg","-nostdin","-v","error","-n","-f","rawvideo","-pix_fmt","rgba",
           "-s","1280x720","-r","30","-i","pipe:0", *options, str(name)]
    with subprocess.Popen(cmd, stdin=subprocess.PIPE) as proc:
        with proc.stdin:
            for frame in frames:
                proc.stdin.write(frame)
        assert proc.wait()==0


def label(text, x, y, color='white', enabled=None, size=20):
    font = "C\\:/Windows/Fonts/msyh.ttc"
    show = f":enable='between(n,{enabled*18},{enabled*18+17})'" if enabled is not None else ''
    return f",drawtext=fontfile='{font}':text='{text}':fontcolor={color}:fontsize={size}:x={x}:y={y}"+show


def camera_check(take, output):
    """Distinguish the game's camera movement from a change in pose."""
    regions = dict(scenery=(25,90,580,275), floor=(388,367,675,452), face=(295,310,342,346),
                   shoulder=(292,345,346,376), boot=(285,464,363,491), health=(250,495,398,504))
    mode = take.rstrip("0123456789")
    with (output / (mode+"_motion.csv")).open("x", newline="", encoding="utf8") as fp:
        writer=csv.writer(fp,lineterminator="\n")
        writer.writerow(["take","seam","before","after","region","points","dx","dy","median_fb_error"])
        records, cap=read_take(take)
        for row in records:
            i=row["after"]
            a,b = [cv2.cvtColor(frame,cv2.COLOR_RGBA2GRAY) for frame in cap[i-1:i+1]]
            for name,(x,y,x2,y2) in regions.items():
                pts=cv2.goodFeaturesToTrack(a[y:y2,x:x2],maxCorners=70,qualityLevel=.03,minDistance=4)
                if pts is None:
                    continue
                pts+=np.array([x,y],np.float32)
                p2,ok,_=cv2.calcOpticalFlowPyrLK(a,b,pts,None,winSize=(15,15),maxLevel=1)
                p1,back,_=cv2.calcOpticalFlowPyrLK(b,a,p2,None,winSize=(15,15),maxLevel=1)
                fb=np.linalg.norm(p1-pts,axis=2)
                valid=(ok>0)&(back>0)&(fb<=.5)
                if not valid.any():
                    continue
                offset=np.median((p2-pts)[valid], axis=0)
                writer.writerow([take,row["seam"],i-1,i,name,np.count_nonzero(valid),
                                 *np.round(offset,3),round(float(np.median(fb[valid])),3)])


def compare(take, output):
    mode = take.rstrip('0123456789')
    old, a = read_take(mode+"01", old=True)
    new, b = read_take(take)
    pairs = list(zip(old,new))
    for left, right in pairs:
        assert left["phase"] == right["phase"]
    with (output / (mode+"_seams.csv")).open("x", newline="", encoding="utf8") as fp:
        writer = csv.DictWriter(fp, fieldnames=list(old[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(chain.from_iterable(pairs))
    sequence = ("打击","打击","愤怒","双重打击" if mode=="normal" else "飞剑回旋镖")
    speed = "普通" if mode=="normal" else "快速"
    descriptions = ("待机 → 上挑", "上挑 → 待机", "待机 → 斜劈", "斜劈 → 待机")*2
    page = "crop=132:92:242:300,scale=264:184:flags=lanczos,tile=4x8:padding=4:color=0x24253d"
    page += ",pad=iw+160:ih+48:160:48:0x161a2a"
    page += label(speed+"模式",24,12,"0x9ab3d4")
    for col in range(4):
        title = ("0.1.7" if col<2 else "0.1.8")+" · "+("切换前" if col%2==0 else "切换后")
        page += label(title,226+268*col,12,"0xf9bf8a" if col<2 else "0x90f3cf")
    video = "crop=252:216:188:284,scale=504:432:flags=lanczos,tile=2x1:padding=4:color=0x24253d"
    video += ",pad=iw:ih+48:0:48:0x161a2a"
    video += label("0.1.7",22,12,"0xf9bf8a")+label("0.1.8",930,12,"0x90f3cf")
    for n, name in enumerate(descriptions):
        page += label(f"{n+1}  {sequence[n//2]}",14,188*n+111,"0x9ab3d4",size=18)
        page += label(name,14,188*n+145)
        video += label(f"{speed}  {n+1}/8   {sequence[n//2]}    {name}","(w-tw)/2",12,enabled=n)
    export(output / (mode+"_seams.png"),
           (img[r[k]] for left,right in pairs for img,r in ((a,left),(b,right)) for k in ("before","after")),
           ["-vf",page,
            "-frames:v","1"])
    export(output / (mode+"_seams.mp4"),
           (img[r["after"]+dt] for left,right in pairs for dt in range(-9,9) for img,r in ((a,left),(b,right))),
           ["-vf",video,
            "-c:v","libx264","-preset","veryfast","-crf","15","-pix_fmt","yuv420p","-movflags","+faststart"])
    result = subprocess.check_output(["ffprobe","-v","error","-select_streams","v:0","-count_frames",
                                      "-show_entries","stream=nb_read_frames,r_frame_rate",
                                      "-of","csv=p=0",str(output / (mode+"_seams.mp4"))],text=True)
    assert result.strip()=="15/1,144", result


if __name__ == "__main__":
    action = camera_check if "--motion" in sys.argv else compare
    action(sys.argv[1], Path(sys.argv[2]))
