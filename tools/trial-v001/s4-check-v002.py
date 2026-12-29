"""S4 v002 recovery measurements from the Astra root. No image writes.

Repeat --sword K10 Gx Gy Tx Ty --pommel K10 Mx My --head K10 crown_y chin_y
for K10, K11 and K12. Positions use the 1024 x 768 canvas in both sizes.
Repeat --arm K09 Sx Sy Ex Ey Fx Fy for K09 through K13 with shoulder, elbow
and fist centers. The inside angle is 180 degrees for a straight arm.
Fist deltas are current minus previous drawing, with y increasing downward.
GT uses positive angles upward, fitted steel angles are positive downward.
--partial can inspect the planned paths before the new selection exists.
Missing annotations or an obscured blade leave the relevant fields empty.
"""
import argparse
from contextlib import nullcontext
import csv
from hashlib import sha256
from math import atan2, degrees, dist
from pathlib import Path
import runpy
import sys

import cv2 as cv
import numpy as np


s3 = runpy.run_path(str(Path(__file__).with_name("s3-check.py")))
s2, shot, table = s3["s2"], s3["SHOT"], s3["table"]
SELECTION = shot / "pick/attack_3_v011_key_selection.csv"
TICKS = {"K09": 13, "K10": 14, "K11": 15, "K12": 16, "K13": 18}
MIDDLE = ("K10", "K11", "K12")
IDLE = Path("refs/masters/A/v004/canvas/v001")
S3_REVIEW = Path("docs/review/trial/s3/v001")


def art_path(key, version, s):
    size = f"{1024*s}x{768*s}.png"
    if key == "K13":
        return IDLE / f"astra_idle_A_v004_{size}"
    return shot / "keys/candidates" / key / version / "canvas/v001" / f"astra_attack_3_{key}_{version}_{size}"


def inputs(args):
    rows = table(args.selection) if args.selection.is_file() or not args.partial else []
    result = {}
    for key, tick in TICKS.items():
        hits = [row for row in rows if row["key"] == key]
        version = {"K09": "v007", "K13": "v004"}.get(key, "v002")
        paths = [art_path(key, version, s) for s in (1, 2)]
        if hits:
            if len(hits) != 1:
                raise ValueError(f"Duplicate {key} in {args.selection}")
            row = hits[0]
            if row["tick"] != str(tick) or row["version"] != version:
                raise ValueError(f"Expected {key} {version} at tick {tick}")
            if paths != [Path(row[f"art_{w}"]) for w in (1024, 2048)]:
                raise ValueError(f"Check both canvas paths for {key} {version}")
        elif not args.partial:
            raise ValueError(f"Missing {key} in {args.selection}")
        else:
            print(f"{key} absent from selection, checking planned {version} paths", file=sys.stderr)
        if not all(p.is_file() for p in paths):
            if not args.partial or key not in MIDDLE:
                raise FileNotFoundError(next(p for p in paths if not p.is_file()))
            print(f"Skipping incomplete pair: {key}", file=sys.stderr)
            continue
        result[key] = version, paths

    # Reuse the annotated endpoints only while the source pixels are unchanged.
    expected = {r["path"]: r["sha256"] for folder in (S3_REVIEW, Path("docs/review/v004/canvas/v001"))
                for r in table(folder / "images.csv")}
    for key in ("K09", "K13"):
        for path in result[key][1]:
            if sha256(path.read_bytes()).hexdigest() != expected[path.as_posix()]:
                raise ValueError(f"Review endpoint annotations for changed art: {path}")
    master = result["K13"][1][1].read_bytes()
    for key in ("K00", "K13"):
        if (shot / f"keys/{key}.png").read_bytes() != master:
            raise ValueError(f"{key} differs from the confirmed A v004 master")
    return result


def idle_weapon(img, s):
    # The projected source tip falls in the faint fringe. Read the leftmost
    # covered pixel and the blue and gold landmarks directly in each PNG.
    b, g, r, a = cv.split(img.astype(np.int16))
    guard = s3["center"]((b-r > 40) & (b-g > 20) & (a >= 128), s,
                         (325.33, 425.42), 18, (20, 150), "idle guard")
    m = s3["center"]((r > 200) & (r-b > 52) & (r-g > 17) & (a >= 128), s,
                     (379.61, 372.86), 14, (18, 90), "idle pommel")
    y, x = np.where(a >= 128)
    tip = ((x.min()+.5)/s, (y[x == x.min()].mean()+.5)/s)
    if dist(tip, (129.83, 619.35)) > 3:
        raise ValueError(f"Unexpected A tip: {tip}")
    return (*guard, *tip), m


def arm_rows(marks, selected):
    rows = [("key", "version", "tick", "shoulder_x", "shoulder_y", "elbow_x", "elbow_y",
             "fist_x", "fist_y", "elbow_deg", "d_fist_x", "d_fist_y", "d_fist_px",
             "d_fist_y_per_tick")]
    prev = None
    for key, tick in TICKS.items():
        if key not in selected:
            prev = None
            continue
        metadata = key, selected[key][0], tick
        if key not in marks:
            rows.append((*metadata, *([None] * (len(rows[0]) - len(metadata)))))
            prev = None
            continue
        sx, sy, ex, ey, fx, fy = marks[key]
        ax, ay, bx, by = sx-ex, sy-ey, fx-ex, fy-ey
        angle = degrees(atan2(abs(ax*by - ay*bx), ax*bx + ay*by))
        dx = dy = distance = dy_per_tick = None
        if prev:
            px, py, pt = prev
            dx, dy = fx-px, fy-py
            distance = dist((px, py), (fx, fy))
            dy_per_tick = dy / (tick-pt)  # K12 to K13 spans two ticks.
        rows.append((*metadata, *marks[key], angle, dx, dy, distance, dy_per_tick))
        prev = fx, fy, tick
    return rows


def measure(args):
    selected = inputs(args)
    endpoint = {int(r["width"]): r for r in table(S3_REVIEW/"points.csv") if r["key"] == "K09"}
    points, steel = [s3["POINTS"].split()], [s3["STEEL"].split()]
    for s in (1, 2):
        width = 1024*s
        ref = s2["read"](selected["K13"][1][s-1], s)
        baseline, prev = s2["contacts"](ref, s), None
        for key in TICKS:
            if key not in selected:
                prev = None  # No adjacency measurement across a missing drawing.
                continue
            version, paths = selected[key]
            img = ref if key == "K13" else s2["read"](paths[s-1], s)
            feet, edges = s2["contacts"](img, s), s2["margins"](img, s, 128)
            mark = args.head.get(key)
            if key == "K09":
                old = endpoint[width]
                gt = tuple(float(old[k]) for k in ("G_x", "G_y", "T_x", "T_y"))
                m = float(old["M_x"]), float(old["M_y"])
                mark = float(old["crown_y"]), float(old["chin_y"])
                source = ["s3_v001"] * 3
            elif key == "K13":
                gt, m = idle_weapon(img, s)
                source = ["estimated"] * 3
            else:
                gt, m = args.sword.get(key), args.pommel.get(key)
                source = ["manual" if val else "unmeasured" for val in (gt, gt, m)]
            head = s2["head"](img, ref, s, mark)
            head_source = "manual" if mark else "A_exact" if head[0] else "unmeasured"
            blade = s2["sword"](img, s, gt, m)
            fit = (None,) * 7
            if gt and m:
                # S3 requires two alpha edges and clear space on both sides.
                # Do not infer the axis from GT across an opaque skirt or boot.
                fit = s3["blade"](img, s, gt[2:], m)
                if fit[0] is None or fit[-1] < 3:
                    fit = (fit[0], None, *fit[2:])
            if not head[3] or not blade[6] or not blade[7] or fit[0] is None or fit[1] is None:
                print(f"Review {key} {width}: head={head_source}, blue={blade[6]}, alpha_T={blade[7]}, "
                      f"clear sections={fit[-2]}, midwidth samples={fit[-1]}", file=sys.stderr)
            points.append((key, version, width, *(v for pt in feet.values() for v in pt),
                           *(dist(feet[k], baseline[k]) for k in feet),
                           *(dist(feet[k], prev[k]) if prev else None for k in feet),
                           *edges, min(edges), min(s2["margins"](img, s, 8)),
                           *head, *blade, *source, head_source))
            steel.append((key, width, *fit))
            prev = feet
    return {"points.csv": points, "steel.csv": steel, "arm.csv": arm_rows(args.arm, selected)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--selection", type=Path, default=SELECTION)
    parser.add_argument("--partial", action="store_true", help="skip missing K10–K12 image pairs")
    parser.add_argument("--output", type=Path, help="new CSVs only, otherwise print all three tables")
    fields = {"sword": ("Gx", "Gy", "Tx", "Ty"), "pommel": ("Mx", "My"), "head": ("crown_y", "chin_y"),
              "arm": ("Sx", "Sy", "Ex", "Ey", "Fx", "Fy")}
    for name, labels in fields.items():
        parser.add_argument("--"+name, action="append", nargs=len(labels)+1,
                            metavar=("key", *labels), default=[])
    args = parser.parse_args()
    try:
        for name in fields:
            values = {}
            for key, *raw in getattr(args, name):
                if key not in (TICKS if name == "arm" else MIDDLE) or key in values:
                    raise ValueError(f"Unexpected or duplicate {key} for --{name}")
                p = tuple(map(float, raw))
                limits = (768, 768) if name == "head" else (1024, 768)*(len(p)//2)
                if not all(0 <= v < bound for v, bound in zip(p, limits)):
                    raise ValueError(f"Check {key} --{name} in 1024x768 units")
                if (name == "head" and p[0] >= p[1]) or (name == "sword" and p[:2] == p[2:]):
                    raise ValueError(f"Invalid --{name} landmarks for {key}")
                if name == "arm" and (p[:2] == p[2:4] or p[2:4] == p[4:]):
                    raise ValueError(f"Zero-length arm segment for {key}")
                values[key] = p
            setattr(args, name, values)
        if args.pommel.keys() - args.sword.keys():
            raise ValueError("Provide --sword for each --pommel")
        reports = measure(args)
        if args.output:
            args.output.mkdir(parents=True, exist_ok=True)
            if any((args.output/name).exists() for name in reports):
                raise ValueError("Review CSV already exists")
        for name, rows in reports.items():
            dest = (args.output/name).open("x", encoding="utf-8", newline="") if args.output else nullcontext(sys.stdout)
            with dest as f:
                writer = csv.writer(f, lineterminator="\n")
                for row in rows:
                    writer.writerow(round(v, 3) if isinstance(v, (float, np.floating)) else v for v in row)
    except (KeyError, ValueError, OSError, csv.Error) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
