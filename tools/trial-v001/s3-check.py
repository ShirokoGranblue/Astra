"""Measure S3 from the Astra root. No image writes. All positions use 1024x768.
--guard, --tip, --pommel and --head annotate K08 in both resolutions.
Negative steel direction means up on screen. Estimates need visual review.
"""
import argparse
from contextlib import nullcontext
import csv
from math import atan2, degrees, dist
from pathlib import Path
import runpy
import sys

import cv2 as cv
import numpy as np

# Share S2's contact windows, pixel conventions and face matching without running its CLI.
s2 = runpy.run_path(str(Path(__file__).with_name("s2-pose-check.py")))
SHOT = Path("shots/attack_3/v001")
POINTS = ("key version width R_x R_y L_x L_y heel_L_x heel_L_y "
          "dR_A dL_A dheel_A dR_prev dL_prev dheel_prev "
          "margin_L margin_T margin_R margin_B min128 min8 "
          "face_A_exact crown_y chin_y head_h projected_heads "
          "G_x G_y T_x T_y GT GT_angle_up_from_right blue_near_G alpha_T "
          "M_x M_y M_axis_error G_source T_source M_source head_source")
STEEL = ("key width direction_deg midwidth_137 T_to_M M_to_blade_axis "
         "centerline_max_residual clean_sections midwidth_sections")


def table(path):
    with Path(path).open(encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f, strict=True))


def center(mask, s, target, radius, area, flag):
    _, _, stats, centers = cv.connectedComponentsWithStats(mask.astype(np.uint8))
    hits = [(dist(p, target), p) for stat, p in zip(stats[1:], (centers[1:] + .5) / s)
            if area[0] <= stat[4]/s**2 <= area[1] and dist(p, target) <= radius]
    hits.sort(key=lambda row: row[0])
    if not hits or (len(hits) > 1 and hits[1][0] - hits[0][0] < 2):
        raise ValueError(f"K08 {1024*s}: ambiguous or missing {flag}, provide {flag} X Y")
    return tuple(hits[0][1])


def k08(img, s, args):
    b, g, r, a = cv.split(img.astype(np.int16))
    guard = args.guard or center((b-r > 40) & (b-g > 20) & (a >= 128), s,
                                 (595, 409), 42, (20, 100), "--guard")
    tip = args.tip
    if not tip:
        y, x = np.where(a >= 128)
        end = y[x == x.max()]
        if x.max() < 760*s or np.ptp(end) > 3*s:
            raise ValueError("K08: check rightmost edge or provide --tip X Y")
        tip = ((x.max()+.5)/s, (end.mean()+.5)/s)
    if dist(guard, tip) == 0:
        raise ValueError("Guard and tip coincide")
    # Search for the gold star near the expected handle extension, not across the skirt.
    near = np.array(guard) + .25*(np.array(guard)-tip)
    pommel = args.pommel or center((r > 200) & (r-b > 52) & (r-g > 17) & (a >= 128),
                                    s, near, 14, (18, 90), "--pommel")
    sources = ["manual" if p else "estimated" for p in (args.guard, args.tip, args.pommel)]
    return (*guard, *tip), pommel, sources


def blade(img, s, tip, pommel):
    delta = np.subtract(pommel, tip)
    length = np.linalg.norm(delta)
    if length == 0:
        raise ValueError("Tip and pommel coincide")
    d = delta / length
    n = np.array([-d[1], d[0]])
    line = np.arange(40, 197)
    band = np.arange(-15, 15.01, .125)
    query = ((tip + line[:, None, None]*d + band[None, :, None]*n)*s - .5).astype(np.float32)
    alpha = cv.remap(img[:, :, 3], query, None, cv.INTER_LINEAR).astype(float) / 255
    # Reject sections crossing another silhouette, including the wing or hair.
    clean = ((alpha[:, [0, -1]].max(axis=1) < 8/255) &
             (np.count_nonzero(np.diff(alpha >= .5, axis=1), axis=1) == 2))
    mid = clean & (abs(line-137) <= 4)
    count, nmid = clean.sum(), mid.sum()
    width = np.median(alpha[mid].sum(axis=1)/8) if nmid else None
    if count < 40 or np.ptp(line[clean]) < 60:
        return None, width, length, None, None, count, nmid
    x, a = line[clean], alpha[clean]
    y = (a @ band) / a.sum(axis=1)
    slope, bias = np.polyfit(x, y, 1)
    axis = d + slope*n
    error = abs(length*slope+bias) / np.linalg.norm(axis)
    return (degrees(atan2(-axis[1], -axis[0])), width, length, error,
            abs(y-x*slope-bias).max(), count, nmid)


def measure(args):
    selected = table(args.selection)
    known = {(row["id"], int(row["width"])): row for row in table("docs/review/trial/k09/v003/points.csv")}
    points, steel = [POINTS.split()], [STEEL.split()]
    for s in (1, 2):
        width = 1024*s
        ref = s2["read"](f"refs/masters/A/v004/canvas/v001/astra_idle_A_v004_{width}x{768*s}.png", s)
        baseline, prev = s2["contacts"](ref, s), None
        for key, tick in (("K07", 10), ("K08", 12), ("K09", 13)):
            matches = [r for r in selected if r["key"] == key]
            if len(matches) != 1:
                raise ValueError(f"Expected one {key} in {args.selection}")
            row = matches[0]
            version = row["version"]
            art = Path(row[f"art_{width}"])
            stem = f"astra_attack_3_{key}_{version}"
            if int(row["tick"]) != tick or art.name != f"{stem}_{width}x{768*s}.png":
                raise ValueError(f"Wrong tick or art for {key}")
            if art.parent != Path(row["art_1024"]).parent:
                raise ValueError(f"Different canvas versions for {key}")
            img = s2["read"](art, s)
            feet = s2["contacts"](img, s)
            edges = s2["margins"](img, s, 128)
            if key == "K08":
                gt, m, source = k08(img, s, args)
                mark = args.head
            else:
                if version != {"K07": "v012", "K09": "v007"}[key] or art.parent.name != "v001":
                    raise ValueError(f"Endpoint changed: recheck {key} annotations")
                annotation = known[(f"{key}_{version}", width)]
                gt = tuple(float(annotation[k]) for k in ("G_x", "G_y", "T_x", "T_y"))
                m = (529.5, 376.5) if key == "K07" else (525, 478)
                source = ["k09_v003", "k09_v003", "manual"]
                # K09 v007: main hair above forehead, excluding horns and curl, to chin.
                mark = None if key == "K07" else (244.5, 311.75)
            head = s2["head"](img, ref, s, mark)
            head_source = "manual" if mark else "A_exact" if head[0] else "unmeasured"
            sword = s2["sword"](img, s, gt, m)
            fit = blade(img, s, gt[2:], m)
            if not sword[6] or sword[7] == 0 or not head[3] or fit[0] is None or fit[1] is None:
                print(f"Review {key} {width}: blue={sword[6]}, alpha_T={sword[7]}, "
                      f"head={head_source}, clean={fit[-2]}, width_samples={fit[-1]}", file=sys.stderr)
            points.append((key, version, width, *(v for p in feet.values() for v in p),
                           *(dist(feet[k], baseline[k]) for k in feet),
                           *(dist(feet[k], prev[k]) if prev else None for k in feet),
                           *edges, min(edges), min(s2["margins"](img, s, 8)),
                           *head, *sword, *source, head_source))
            steel.append((key, width, *fit))
            prev = feet
    return {"points.csv": points, "steel.csv": steel}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--selection", default=SHOT/"pick/attack_3_v008_key_selection.csv", type=Path)
    parser.add_argument("--output", type=Path, help="new CSVs only, otherwise print both tables")
    for name in ("guard", "tip", "pommel", "head"):
        parser.add_argument("--"+name, type=float, nargs=2,
                            metavar=("CROWN_Y", "CHIN_Y") if name == "head" else ("X", "Y"))
    args = parser.parse_args()
    for p in (args.guard, args.tip, args.pommel):
        if p and not (0 <= p[0] < 1024 and 0 <= p[1] < 768):
            parser.error("Use 1024x768 coordinates")
    if args.head and not 0 <= args.head[0] < args.head[1] < 768:
        parser.error("Expected crown_y < chin_y in 1024x768 coordinates")
    try:
        reports = measure(args)
        if args.output:
            args.output.mkdir(parents=True, exist_ok=True)
            if any((args.output/name).exists() for name in reports):
                parser.error("Review CSV already exists")
        for name, rows in reports.items():
            dest = (args.output/name).open("x", newline="", encoding="utf-8") if args.output else nullcontext(sys.stdout)
            with dest as stream:
                writer = csv.writer(stream, lineterminator="\n")
                for row in rows:
                    writer.writerow(round(v, 3) if isinstance(v, (float, np.floating)) else v for v in row)
    except (ValueError, OSError, csv.Error, KeyError) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
