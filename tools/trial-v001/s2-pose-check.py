"""Read S2 candidates at both sizes from the Astra root. CSV coordinates use 1024x768.

Use --selection=<key CSV> to read a revision other than the initial S2 pose review.
Optional repeated arguments: --sword K05 Gx Gy Tx Ty --pommel K05 Mx My
--head K05 crown_y chin_y. Without annotations, unknown measures stay empty.
GT_angle_up_from_right measures the jewel-to-tip vector, not the blade centerline.
M_axis_error is distance to the GT line; the jewel may sit off the centerline.
"""
import argparse
import csv
from math import atan2, degrees, dist, isfinite
from pathlib import Path
import re
import sys

import cv2 as cv
import numpy as np


VERSIONS = {"K04": "v013", "K05": "v001", "K06": "v001", "K07": "v012"}
BASE = Path("shots/attack_3/v001/keys/candidates")


def default_art(key, s):
    version = VERSIONS[key]
    canvas = "v002" if key in ("K05", "K06") else "v001"
    return BASE/key/version/"canvas"/canvas/f"astra_attack_3_{key}_{version}_{1024*s}x{768*s}.png"


def read_selection(path):
    selected = {}
    with Path(path).open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f, strict=True)
        required = {"key", "tick", "version", "art_1024", "art_2048"}
        columns = reader.fieldnames or []
        if not required.issubset(columns) or len(set(columns)) != len(columns):
            raise ValueError(f"Invalid selection header in {path}")
        for row in reader:
            if None in row or None in row.values():
                raise ValueError(f"Wrong column count on line {reader.line_num}")
            key = row["key"]
            if key not in VERSIONS:
                continue
            if key in selected:
                raise ValueError(f"Duplicate selection: {key}")
            selected[key] = row
    for tick, key in enumerate(VERSIONS, 7):
        row = selected.get(key)
        if not row or row["tick"] != str(tick) or not re.fullmatch(r"v[0-9]+", row["version"]):
            raise ValueError(f"Expected {key} at tick {tick} with a version in {path}")
        stem = f"astra_attack_3_{key}_{row['version']}_"
        lo, hi = Path(row["art_1024"]), Path(row["art_2048"])
        if (lo.name != stem + "1024x768.png" or hi.name != stem + "2048x1536.png"
                or lo.parent != hi.parent):
            raise ValueError(f"Inconsistent artwork pair for {key} {row['version']}")
        for file in (lo, hi):
            if not file.is_file():
                raise FileNotFoundError(file)
    return selected


def arguments():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--selection", metavar="CSV", help="S2 key selection, paths relative to the project root")
    fields = {"sword": ("Gx", "Gy", "Tx", "Ty"), "pommel": ("Mx", "My"),
              "head": ("crown_y", "chin_y")}
    for name, names in fields.items():
        parser.add_argument("--" + name, nargs=1 + len(names), metavar=("key", *names),
                            action="append", default=[])
    args = parser.parse_args()
    if args.selection is not None:
        try:
            args.selection = read_selection(args.selection)
        except (OSError, ValueError, csv.Error) as error:
            parser.error(str(error))
    for name in fields:
        points = {}
        for key, *values in getattr(args, name):
            if key not in VERSIONS or key in points:
                parser.error(f"Unknown or duplicate key for --{name}: {key}")
            try:
                coord = tuple(map(float, values))
            except ValueError:
                parser.error(f"Invalid coordinates for {key}")
            bounds = (768, 768) if name == "head" else (1024, 768) * 2
            if any(not isfinite(n) or not 0 <= n < bound for n, bound in zip(coord, bounds)):
                parser.error(f"{key}: use 1024x768 coordinates")
            if name == "head" and coord[0] >= coord[1]:
                parser.error("The chin must be below the crown")
            if name == "sword" and coord[:2] == coord[2:]:
                parser.error("G and T must be distinct")
            points[key] = coord
        setattr(args, name, points)
    return args


def read(file, s):
    img = cv.imread(str(file), cv.IMREAD_UNCHANGED)
    if img is None or img.shape != (768*s, 1024*s, 4) or img.dtype != np.uint8:
        raise ValueError(f"Expected {1024*s}x{768*s} RGBA8: {file}")
    return img


def contacts(img, s):
    def bottom(left, right):
        mask = img[630*s:705*s, left*s:right*s, 3] >= 128
        rows = np.flatnonzero(mask.any(axis=1))
        if not rows.size:
            raise ValueError(f"No contact in x=[{left},{right})")
        y = rows[-1]
        x = np.flatnonzero(mask[y])
        if np.any(np.diff(x) != 1) or x[0] == 0 or x[-1] == mask.shape[1] - 1:
            raise ValueError(f"Check contact window x=[{left},{right})")
        return (left + (x[0] + x[-1] + 1) / (2*s), 630 + (y+.5) / s)
    return {"R": bottom(345, 405), "L": bottom(493, 545), "heel_L": bottom(464, 492)}


def margins(img, s, threshold):
    x, y, w, h = cv.boundingRect((img[:, :, 3] >= threshold).astype(np.uint8))
    return x/s, y/s, 1024-(x+w)/s, 768-(y+h)/s


def head(img, ref, s, manual):
    # Transfer A's anatomical landmarks only after checking the interior face patch.
    template = ref[190*s:239*s, 432*s:476*s]
    search = img[160*s:285*s, 390*s:540*s]
    score = cv.matchTemplate(search, template, cv.TM_CCOEFF_NORMED)
    x, y = cv.minMaxLoc(score)[3]
    exact = np.array_equal(search[y:y+49*s, x:x+44*s], template)
    if manual:
        crown, chin = manual
    elif exact:
        crown = 172 + y/s + 160 - 190
        chin = crown + 67.21
    else:
        return (False, None, None, None, None)
    return exact, crown, chin, chin-crown, (672-crown)/(chin-crown)


def sword(img, s, points, pommel):
    if not points:
        return (None,) * 11
    gx, gy, tx, ty = points
    length = dist((gx, gy), (tx, ty))
    angle = degrees(atan2(gy-ty, tx-gx))
    # Check only the supplied location. A global blue search could select a pendant.
    x, y = int(gx*s), int(gy*s)
    b, g, r, a = cv.split(img[max(0,y-3*s):y+3*s, max(0,x-3*s):x+3*s].astype(np.int16))
    blue = bool(((b-r > 40) & (b-g > 20) & (a >= 128)).any())
    tip = int(img[int(ty*s), int(tx*s), 3])
    offset = None
    if pommel:
        mx, my = pommel
        offset = abs((tx-gx)*(my-gy) - (ty-gy)*(mx-gx))/length
    return (*points, length, angle, blue, tip, *(pommel or (None, None)), offset)


def main():
    args = arguments()
    # K04 v013 changes only the grip of v011. Its measured G/T are unchanged.
    known = {}
    with Path("docs/review/trial/k09/v003/points.csv").open(encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            if row["id"] in ("K04_v011", "K07_v012"):
                known[row["id"][:3], int(row["width"])] = tuple(
                    float(row[k]) for k in ("G_x", "G_y", "T_x", "T_y"))
    writer = csv.writer(sys.stdout, lineterminator="\n")
    writer.writerow(("key version width R_x R_y L_x L_y heel_L_x heel_L_y "
                     "dR_A dL_A dheel_A dR_prev dL_prev dheel_prev "
                     "margin_L margin_T margin_R margin_B min128 min8 "
                     "face_A_exact crown_y chin_y head_h projected_heads "
                     "G_x G_y T_x T_y GT GT_angle_up_from_right blue_near_G alpha_T "
                     "M_x M_y M_axis_error").split())
    for s in (1, 2):
        suffix = f"_{1024*s}x{768*s}.png"
        ref = read("refs/masters/A/v004/canvas/v001/astra_idle_A_v004" + suffix, s)
        baseline = contacts(ref, s)
        prev = None
        for key in VERSIONS:
            art = args.selection[key] if args.selection else None
            version = art["version"] if art else VERSIONS[key]
            original = default_art(key, s)
            file = Path(art[f"art_{1024*s}"]) if art else original
            if not art and not file.exists() and key in ("K05", "K06"):
                print(f"Skipped missing {file}", file=sys.stderr)
                prev = None
                continue
            img = read(file, s)
            feet = contacts(img, s)
            edges = margins(img, s, 128)
            # Prior G/T annotations only describe the original endpoint canvases.
            points = args.sword.get(key, known.get((key, 1024*s)) if file == original else None)
            row = (key, version, 1024*s, *(v for p in feet.values() for v in p),
                   *(dist(feet[k], baseline[k]) for k in feet),
                   *(dist(feet[k], prev[k]) if prev else None for k in feet),
                   *edges, min(edges), min(margins(img, s, 8)),
                   *head(img, ref, s, args.head.get(key)),
                   *sword(img, s, points, args.pommel.get(key)))
            writer.writerow(round(v, 3) if isinstance(v, float) else v for v in row)
            prev = feet


if __name__ == "__main__":
    main()
