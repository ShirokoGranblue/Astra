"""Inspect the last uppercut exposures from the two isolated release trials."""
import csv
import json
from pathlib import Path
import sys

import cv2
import numpy as np

from seams import ROOT, export, label


REGIONS = {
    "hair": (261,376,292,407), "sash":(303,385,342,442),
    "hem": (248,450,308,483), "shoulder": (290,345,354,382),
}


def read_take(name):
    run=ROOT/"host/runs"/name
    folder,=(run/"AstraSeamRelease018").glob("film_*")
    with (folder/"frames.csv").open(encoding="utf8") as fp:
        rows=list(csv.DictReader(fp))
    edges=[i for i in range(1,len(rows)) if rows[i-1]["clip"]=="attack_2" and rows[i]["clip"]=="idle"]
    assert len(edges)==(1 if name.startswith("mixed") else 2)
    pixels=np.memmap(folder/"capture.rgba", dtype=np.uint8,mode="r",shape=(len(rows),720,1280,4))
    return rows,edges,pixels,json.loads((run/"config.json").read_bytes())["archive_sha256"]


def delta(before, after, box):
    x,y,x2,y2=box
    pts = cv2.goodFeaturesToTrack(before[y:y2,x:x2], maxCorners=85,qualityLevel=.01,minDistance=3)
    if pts is None:
        return np.empty((0,2))
    pts+=np.array([x,y],np.float32)
    options=dict(winSize=(11,11),maxLevel=1)
    p2,ok,_=cv2.calcOpticalFlowPyrLK(before, after, pts, None, **options)
    p1,back,_=cv2.calcOpticalFlowPyrLK(after, before, p2, None, **options)
    good=(ok>0)&(back>0)&(np.linalg.norm(p1-pts,axis=2)<=.5)
    return (p2-pts)[good]


def sample(name, table, sheets):
    rows,edges,pixels,sha=read_take(name)
    for num,edge in enumerate(edges):
        if num==0 and not name.startswith("mixed"):
            sheets.extend(pixels[edge-4:edge+1])
        for j in range(edge-5,edge+1):
            before,after=[cv2.cvtColor(image,cv2.COLOR_RGBA2GRAY) for image in pixels[j-1:j+1]]
            floor=delta(before,after,(388,367,675,452))
            assert len(floor)>=3
            camera=np.median(floor,axis=0)
            row = dict(take=name, swing=num+1, before=j-1, after=j, relative=j-edge,
                       tick_before=rows[j-1]["tick"],tick_after=rows[j]["tick"],
                       dt_us=int(rows[j]["us"])-int(rows[j-1]["us"]))
            for key,box in REGIONS.items():
                motion=delta(before,after,box)-camera
                distance=np.linalg.norm(motion,axis=1)
                row[key+"_points"]=len(motion)
                row[key+"_p90_px"]=round(float(np.percentile(distance,90)),3) if len(distance)>=3 else None
            row["archive_sha256"]=sha
            table.append(row)
            if j==edge:
                print(name,num+1,row["tick_before"],{k:row[k] for k in row if k.endswith("px")})


def main(dst):
    table,sheets=[],[]
    for mode in ["normal","fast","mixed"]:
        for revision in ["01","02"]:
            sample(mode+revision,table,sheets)
    with (dst/"settle.csv").open("x",newline="",encoding="utf8") as fp:
        writer=csv.DictWriter(fp,fieldnames=list(table[0]),lineterminator="\n")
        writer.writeheader()
        writer.writerows(table)
    graph="crop=144:150:234:338,scale=246:256:flags=lanczos,tile=5x4:padding=4:color=0x24253d"
    graph+=",pad=iw+138:ih+48:138:48:0x161a2a"
    for i,h in enumerate(["上挑 −4","上挑 −3","上挑 −2","上挑 −1","待机首帧"]):
        graph+=label(h,216+250*i,12)
    for i,h in enumerate(["普通","普通","快速","快速"]):
        graph+=label(h,33,i*260+135)
        graph+=label("调整后" if i%2 else "调整前",24,i*260+166,"0x90f3cf" if i%2 else "0xf9bf8a")
    export(dst/"settle.png",sheets,["-vf",graph,"-frames:v","1"])


if __name__=="__main__":
    main(Path(sys.argv[1]))
