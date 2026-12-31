"""Bind the local review player to the actual 60 fps recording indices."""
import csv
import json
from pathlib import Path

base = Path("docs/review/trial/hurt_1/runtime")
out = base / "v004"


def load(path):
    return json.loads((out/path).read_text(encoding="utf-8"))


def read(path):
    with (out/path).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def marks(mode):
    found = [int(item["output"]) for item in read(mode+"/contacts.csv")
             if item["event"] in ("start", "pulse", "return")]
    assert len(found)==10 and found==sorted(set(found))
    return found


def split(mode):
    result=[]
    for part in summary["segments"]:
        shift = part["comparison_begin"]
        group = part[mode]
        result.extend(shift+n for n in [*group["hit_local"],group["idle_local"]])
    assert len(result)==10
    return result


summary=load("compare/verify.json")
data={"compare":["compare/combat.mp4",summary["frames"],split("normal"),split("fast")]}
for mode,slot in (("normal",2),("fast",3)):
    stats=load(mode+"/report.json")
    assert stats["normal"]["sha256"]==summary["source_sha256"][mode]
    data[mode]=[mode+"/normal.mp4",stats["normal"]["frames"],None,None]
    data[mode][slot]=marks(mode)
    for segment in summary["segments"]:
        m=segment[mode]
        origin=m["start"]
        for i in [*m["hit_local"],m["idle_local"]]:
            assert i+origin in data[mode][slot]
for _,length,*sets in data.values():
    assert all(0<=t<length for marks_list in sets if marks_list for t in marks_list)
times={}
for mode in ['normal','fast']:
    contact=[r for r in read(mode+"/contacts.csv") if r["hit"]=="8"
             and r["event"] in ("start","return")]
    assert [r["event"] for r in contact]==["start","return"]
    duration=int(contact[1]["time_us"])-int(contact[0]["time_us"])
    times[mode]=f"{duration/1e6:.2f} s"

# The inspection player reads each real, full-frame 60 Hz game recording.
# Resolve numbers through its own comparison ledger, including both sides of
# the seam. A mismatch must stop page generation, not silently shift a frame.
window = range(279, 320)
seam={}
for version,root in [('v003',base/'v003'),('v004',out)]:
    def records(name):
        with (root/name).open(encoding="utf-8-sig",newline="") as f:
            return list(csv.DictReader(f))
    ledger=records("compare/timing.csv")
    proof=json.loads((root/"compare/verify.json").read_text(encoding="utf-8"))
    seam[version]={}
    for mode in ("normal","fast"):
        meta=json.loads((root/mode/"report.json").read_text(encoding="utf-8"))
        assert meta["normal"]["sha256"]==proof["source_sha256"][mode]
        assert meta["normal"]["hz"]==60
        source=records(mode+"/frames.csv")
        assert len(source)==meta["normal"]["frames"]
        start=int(ledger[window.start][mode+"_output"])
        labels=[]
        for pos in window:
            row=ledger[pos]
            frame=start+pos-window.start
            original=source[frame]
            assert int(row["frame"])==pos and row["section"]=="2"
            assert int(row[mode+"_output"])==frame==int(original["output"])
            assert all(original[k]==row[mode+"_"+k] for k in ["clip","cel","time_us","source"])
            assert original["clip"]==("idle" if pos>=299 else "hurt_1")
            if pos==299:
                assert original["event"]=="return"
            cel=int(original["cel"])
            labels.append(f"待机 {cel+1:03}" if pos>=299 else f"受击 {cel:04}")
        rel=mode+"/normal.mp4"
        seam[version][mode]={"file":rel if version=="v004" else "../v003/"+rel,
                             "start":start,"labels":labels}

links=[("compare/combat.mp4","并排短片"),
       ("normal/normal.mp4","普通实录"),
       ("fast/normal.mp4","快速实录"),
       ("trim/normal_half.mp4","普通档修剪前后半速对比"),
       ("clean/render/normal.mp4","无特效单击"),
       ("compare/contacts.png","接缝接触表"),
       ("detail.png","接缝细节"),
       ("metrics/hits.csv","逐击记录"),
       ("metrics/pixel_change.csv","接缝像素变化"),
       ("CHECK.md","测试报告")]
html=Path(__file__).with_name("viewer.html").read_text(encoding="utf-8")
payload={"DATA":data,"TIMES":times,"SEAM":seam,"START":window.start,"END":window.stop-1,
         "LEAD":summary["segments"][1]["lead"]}
for key,val in payload.items():
    html=html.replace("__"+key+"__",json.dumps(val,ensure_ascii=False,indent=2))
html=html.replace("__LINKS__", "\n".join(f'<a href="{path}">{title}</a>' for path,title in links
                  if (out/path).is_file() or not path.endswith(".mp4")))
with (out/"view.html").open("x",encoding="utf-8") as target:
    target.write(html)
print(json.dumps(data,indent=2))
