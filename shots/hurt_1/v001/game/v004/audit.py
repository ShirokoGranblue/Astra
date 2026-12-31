"""Audit the isolated test profiles. Only filtered actor events and timing tables are copied."""
from pathlib import Path
import argparse
import csv
import hashlib
import json
import re
import shutil

import cv2 as cv
import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[4]
PROFILES = HERE / ".local"
PROFILE_NAME = "AstraHurtTrial04"
RIG = HERE / "rig/run01"
HURT_HZ = 36
CUT = 56
PULSE_TICKS = 6
IDLE_HZ = 24
PHASES = [1, 32, 56, 79]
GROUPS = [(1, 7), (8, 8), (9, 9), (10, 10), (11, 11), (12, 12)]


def sha(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


def check(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as stream:
        return list(csv.DictReader(stream))


def csv_write(path, rows):
    with path.open("x", encoding="utf-8-sig", newline="") as out:
        writer = csv.DictWriter(out, fieldnames=rows[0].keys())
        writer.writeheader()
        writer.writerows(rows)


def samples(path):
    rows = read(path)
    for i, row in enumerate(rows):
        for key in ("us", "cel", "hit", "index", "layer_min", "layer_max"):
            row[key] = int(row[key])
        for key in ("local_x", "local_y", "kick"):
            row[key] = float(row[key])
        check(i == row["index"] and (not i or rows[i-1]["us"] < row["us"]), f"{path} at {i}")
        check((row["local_x"], row["local_y"], row["layer_min"], row["layer_max"]) == (0, 0, 0, 15),
              f"root or layer offset at {i}")
    return rows


def measured_rate(rows, target, label, *, enforce=True):
    # Fit actual post-draw exposure index to wall time. Repeated viewport
    # samples are retained; a 60/120 Hz display is not the animation clock.
    check(len(rows) >= 4, f"{label}: not enough post-draw samples")
    t = np.array([(x["us"] - rows[0]["us"]) / 1e6 for x in rows])
    cels = np.array([x["cel"] for x in rows])
    if target == IDLE_HZ:
        check(np.all((cels >= 0) & (cels < 96)), label+" idle index")
        cels += 96 * np.cumsum(np.diff(cels, prepend=cels[0]) < -48)
    check(t[-1] >= .2 and np.all(np.diff(cels) >= 0), label+" insufficient or reversed")
    hz = float(np.polyfit(t, cels, 1)[0])
    # Quantisation is most visible in the short tail of the last phase test.
    tolerance = max(.9, .9 / t[-1])
    if enforce:
        check(abs(hz-target) <= tolerance, f"{label}: observed {hz:.3f} Hz vs {target} Hz")
    return round(hz, 3)


def trial(name, review):
    mode = "Normal" if name.startswith("normal") else "Fast"
    rate = HURT_HZ
    root = PROFILES / name
    profile = root / PROFILE_NAME
    fps = json.loads((profile / "default/1/settings.save").read_text(encoding="utf-8-sig"))["fps_limit"]
    traces = (root / "observed.log").read_text(encoding="utf-8-sig")
    tracks = json.loads((RIG / "validation.json").read_bytes())["tracks"]
    for required in (f"rig length=2 tracks={tracks} P=(0, 0)", "enemy=Entomancer player=80",
                     "natural done hp=41 hit=8 idle=True", "phases done hp=37 hit=12", " PASS"):
        check(required in traces, f"{name} missing {required}")
    check("failed" not in traces and "coveredByAttack" not in traces, name)
    check(re.findall(r"turn=\d hp=\d+ speed=(\w+)", traces) == [mode]*3, name+" speed")
    turns = re.findall(r"ASTRA_DRIVER (\d+) turn=(\d+) hp=(\d+) speed=\w+(?: us=(\d+))?", traces)
    check([(int(turn),int(hp)) for _,turn,hp,_ in turns] == [(1,80),(2,59),(3,41)], name+" turn sequence")
    turn2_ms = int(turns[1][3])/1000 if turns[1][3] else int(turns[1][0])
    changes = re.findall(r"ironclad hp=(\d+)->(\d+) us=(\d+)", traces)
    events = re.findall(r"onhit id=(\d+) us=(\d+) fast=(\w+) idle=(\d+) from=(-?\d+) rate=(\d+)", traces)
    check(len(changes) == len(events) == traces.count(" trigger Hit") == traces.count(" received") == 12, name)
    check([int(v) for v in re.findall(r"test phase=(\d+)", traces)] == PHASES, name+" phases")
    streams = {part: samples(profile / part / "frames.csv") for part in ("natural", "phases")}
    natural = streams["natural"]
    check([len(v) for v in streams.values()] == [int(x) for x in re.findall(r"TRIAL_VIEW frames=(\d+)", traces)], name)
    if fps == 60:
        video = json.loads((review / mode.lower() / "report.json").read_text(encoding="utf-8"))
        check(video["source_csv_sha256"] == sha(profile / "natural/frames.csv") and
              video["mapped_hits"] == list(range(9)) and video["identical_payload"], name+" video")
    check(set(r["clip"] for r in natural) == {"idle","hurt_1"}, "unexpected card in natural run")
    hp = [80,77,74,71,68,65,62,59,41,40,39,38,37]
    seen, groups = [], []
    for k, (change, event) in enumerate(zip(changes, events), 1):
        before, after, damage = map(int, change)
        num, start, fast, idle, source, hz = event
        start, idle, source = int(start), int(idle), int(source)
        check([before,after] == hp[k-1:k+1] and int(num) == k and int(hz) == rate and
              fast == str(mode == "Fast"), f"{name} event {k}")
        part = "natural" if k <= 8 else "phases"
        rows = streams[part]
        q = [r for r in rows if r["clip"] == "hurt_1" and r["hit"] == k]
        check(q and q[0]["us"] >= start >= damage, f"{name} order {k}")
        first, last = q[0], q[-1]
        prev = rows[first["index"]-1]
        repeat = 2 <= k <= 7
        check(first["event"] == ("pulse" if repeat else "start") and first["cel"] == (source if repeat else 7)
              and first["kick"] == int(repeat) and prev["clip"] == ("hurt_1" if repeat else "idle"),
              f"{name} start {k}")
        if k > 8:
            check(idle == PHASES[k-9], f"{name} idle {k}")
        seen.append(dict(take=name,mode=mode,cap=fps,clock=rate,part=part,hit=k,hp_from=before,hp_to=after,
                         damage_us=damage,callback_us=start,postdraw_us=first["us"],
                         response_ms=(first["us"]-damage)/1000,
                         idle_at_hit="" if repeat else idle,previous_clip=prev["clip"],previous_zero_based=prev["cel"],
                         first_index=first["index"],last_index=last["index"],first_pose=first["cel"],
                         last_pose=last["cel"],kick=first["kick"],draws=len(q),distinct_poses=len({r["cel"] for r in q})))
    for a, b in GROUPS:
        rows = streams[seen[a-1]["part"]]
        start = seen[a-1]["first_index"]
        stop = seen[b-1]["last_index"] + 1
        seq = rows[start:stop]
        ret = rows[stop]
        check(all(x["clip"] == "hurt_1" and 7 <= x["cel"] < CUT for x in seq)
              and all(x["cel"] <= y["cel"] for x,y in zip(seq, seq[1:])), name+" reset")
        check(ret["clip"] == "idle" and ret["event"] == "return" and ret["cel"] == 1 and
              CUT-2 <= seq[-1]["cel"] < CUT, name+" recovery")
        hold = rows[stop:stop+12]
        check(all(r["clip"]=="idle" for r in hold) and hold[-1]["cel"]>ret["cel"], name+" idle progression")
        label = f"{name} hit {b}"
        # A real return must be followed by fresh breathing poses, with no frozen tail.
        first_change = next((r for r in hold[1:] if r["cel"] != ret["cel"]), None)
        check(first_change is not None and first_change["us"]-ret["us"] < 100000, label+" stalled breathing")
        # A follow-up carries the current cel through six eased ticks. Only
        # fit the unmodulated portion of the last recovery, never the pulse.
        release = seen[b-1]["callback_us"] + (PULSE_TICKS*1e6 / rate if a != b else 0)
        fit = [x for x in seq if x["hit"] == b and x["us"] >= release]
        measured = measured_rate(fit, rate, label+" hurt")
        if a == b:
            check(abs((ret["us"]-seq[0]["us"])/1e6 - (CUT-7)/rate) <= .1,
                  label+" unexpected single-hit duration")
        idle_end = next((i for i in range(stop+1,len(rows)) if rows[i]["clip"]!="idle"),len(rows))
        # Preserve the real wall-clock fit. Also check the longest continuous
        # idle span when a viewport stall interrupts the game's delta clock.
        idle = rows[stop:idle_end]
        gaps = [(i, y["us"]-x["us"]) for i,(x,y) in enumerate(zip(idle,idle[1:]),1)]
        splits = [0]+[i for i,dt in gaps if dt>100000]+[len(idle)]
        start_i,end_i = max(zip(splits,splits[1:]),key=lambda ab: ab[1]-ab[0])
        idle_hz = measured_rate(idle[start_i:end_i], IDLE_HZ, label+" uninterrupted idle")
        idle_wall = measured_rate(idle, IDLE_HZ, label+" full idle",enforce=len(splits)==2)
        groups.append(dict(take=name,mode=mode,cap=fps,first_hit=a,last_hit=b,phase=seen[a-1]["idle_at_hit"],
                           first_us=seq[0]["us"],ret_us=ret["us"],last_pose=seq[-1]["cel"],idle_after=ret["cel"]+1,
                           visible_ms=(ret["us"]-seq[0]["us"])/1000,breath_change_ms=(first_change["us"]-ret["us"])/1000,
                           last_damage_to_idle_ms=(ret["us"]-seen[b-1]["damage_us"])/1000,
                           distinct_poses=len({r["cel"] for r in seq}),
                           max_gap_ms=max(y["us"]-x["us"] for x,y in zip(seq,rows[start+1:stop+1]))/1000,
                           fit_first_us=fit[0]["us"],fit_last_us=fit[-1]["us"],fit_draws=len(fit),
                           measured_hz=measured,idle_hz=idle_hz,idle_draws=idle_end-stop,
                           idle_wall_hz=idle_wall,idle_largest_gap_ms=max(dt for i,dt in gaps)/1000,
                           idle_fit_start=stop+start_i,idle_fit_end=stop+end_i-1,
                           return_minus_turn2_ms=round(ret["us"]/1000-turn2_ms,3) if a==1 else ""))
    intervals = [(y["damage_us"]-x["damage_us"])/1000 for x,y in zip(seen,seen[1:7])]
    delays = [r["response_ms"] for r in seen[:8]]
    data = dict(take=name,mode=mode,cap=fps,samples={k:len(v) for k,v in streams.items()},
                attack_interval_ms=[min(intervals), max(intervals)],hp_to_pose_ms=[min(delays),max(delays)],
                returns=[g["last_pose"] for g in groups],seven_ms=groups[0]["visible_ms"],single_ms=groups[1]["visible_ms"],
                clock_hz=rate,single_hz=groups[1]["measured_hz"],recovery_hz=groups[0]["measured_hz"],
                last_damage_to_idle_ms=groups[0]["last_damage_to_idle_ms"],
                turn2_observed_ms=turn2_ms,return_minus_turn2_ms=groups[0]["return_minus_turn2_ms"],
                idle_hz=[min(g["idle_hz"] for g in groups),max(g["idle_hz"] for g in groups)],
                phase_other_clips=sorted({row["clip"] for row in streams["phases"]}-{"idle","hurt_1"}),
                idle_long_gaps=[i for i in range(1,len(natural)) if natural[i]["us"]-natural[i-1]["us"]>100000
                                and natural[i]["clip"]=="idle"])
    check(not data["phase_other_clips"] and "play type=" not in traces, name+" unrelated card played")
    return data, seen, groups


def seams():
    # Measurements at the shared 1024 x 768 drawing scale, independent of camera shake.
    board = RIG / "canvas/1024"
    manifest = read(RIG / "exposures.csv")
    sources = read(ROOT / "docs/review/trial/godot/v001/sources.csv")
    images, hashes = {}, {}
    for k in (7,51,54,55,56,70,71):
        p = board / f"{k:04}.png"
        hashes[f"h{k:04}"] = sha(p)
        check(hashes[f"h{k:04}"] == manifest[k]["approved_png_sha256"], str(p))
        images[f"h{k:04}"] = cv.imdecode(np.frombuffer(p.read_bytes(), dtype=np.uint8), cv.IMREAD_UNCHANGED)
    for k in PHASES+[2]:
        item = next(r for r in sources if r["source"] == f"i{k:03}")
        p = ROOT / item["source_png"]
        hashes[item["source"]] = sha(p)
        check(hashes[item["source"]] == item["sha256_1024"], str(p))
        images[item["source"]] = cv.imdecode(np.frombuffer(p.read_bytes(), dtype=np.uint8), cv.IMREAD_UNCHANGED)
    pairs = [(f"i{k:03}","h0007") for k in PHASES] + [
        ("h0051","i002"),("h0054","h0055"),("h0054","i002"),("h0055","i001"),
        ("h0055","i002"),("h0056","i002"),("h0071","i002"),("i001","i002")]
    out = []
    for a,b in pairs:
        left, right = (images[key][:,:,3] > 128 for key in (a,b))
        out.append(dict(start=a,end=b,alpha_iou_pct=round(100*np.sum(left&right)/np.sum(left|right),4),
                        start_sha256=hashes[a],end_sha256=hashes[b]))
    return out


if __name__=="__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("review",type=Path)
    parser.add_argument("takes",nargs="+")
    parser.add_argument("--out",type=Path)
    args = parser.parse_args()
    summaries, events, blocks = [], [], []
    for name in args.takes:
        data, seen, groups = trial(name,args.review)
        print(json.dumps(data))
        summaries.append(data)
        events.extend(seen)
        blocks.extend(groups)
    checks = seams()
    if args.out:
        args.out.mkdir(exist_ok=False)
        csv_write(args.out/"hits.csv", events)
        csv_write(args.out/"returns.csv", blocks)
        csv_write(args.out/"seams.csv", checks)
        (args.out/"summary.json").write_text(json.dumps(summaries,indent=2)+"\n",encoding="utf-8")
        for name in args.takes:
            folder = args.out / name
            folder.mkdir()
            shutil.copyfile(PROFILES/name/"observed.log", folder/"observed.txt")
            for part in ("natural","phases"):
                shutil.copyfile(PROFILES/name/PROFILE_NAME/part/"frames.csv",folder/(part+".csv"))
