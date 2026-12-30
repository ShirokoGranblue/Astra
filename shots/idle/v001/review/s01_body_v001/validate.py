"""Measure the two 96-cel idle renders. No changes to art, picks or other shots."""
from __future__ import annotations

import csv
from hashlib import sha256
import io
import json
from math import dist, hypot
from pathlib import Path
import struct
import zlib

import cv2 as cv
import numpy as np


HERE = Path(__file__).resolve().parent
SHOT = HERE.parents[1]
CANVAS = SHOT / "paint/S1/v001/canvas"
REF = SHOT.parents[2] / "refs/masters/A/v004/canvas/v001"
COUNT = 96
FEET = {"R": (345, 405), "L": (493, 545), "heel_L": (464, 492)}
ANCHORS = {1024: ((380.5, 673.5), (515., 670.5)),
           2048: ((761., 1347.5), (1031., 1340.5))}
# Screen-space diagnostic windows can overlap. These do not isolate the layers.
REGIONS = {"hair": (283, 223, 381, 393), "face": (417, 183, 495, 245),
           "chest": (416, 256, 493, 313), "wing_left": (188, 250, 281, 435),
           "wing_right": (552, 253, 649, 426), "tail": (549, 492, 726, 657),
           "lining": (195, 539, 352, 668), "cape": (508, 420, 563, 579)}
cv.setNumThreads(2)


def check(condition, msg):
    if not condition:
        raise ValueError(msg)


def load_png(path, width):
    data = path.read_bytes()
    check(data[:8] == b"\x89PNG\r\n\x1a\n", (path, "signature"))
    pos, srgb, done = 8, False, False
    while pos + 12 <= len(data):
        size, tag = struct.unpack_from(">I4s", data, pos)
        end = pos + 8 + size
        check(end + 4 <= len(data), (path, "truncated PNG"))
        check(zlib.crc32(data[pos + 4:end]) == struct.unpack_from(">I", data, end)[0],
              (path, "bad CRC", tag))
        if pos == 8:
            check(tag == b"IHDR" and data[24:26] == bytes([8, 6]), (path, "expected RGBA8"))
        if tag == b"sRGB":
            srgb = size == 1 and data[pos + 8] <= 3
        if tag == b"IDAT":
            check(srgb, (path, "no sRGB tag before IDAT"))
        pos = end + 4
        if tag == b"IEND":
            done = True
            break
    check(srgb and done and pos == len(data), (path, "bad PNG structure"))
    img = cv.imdecode(np.frombuffer(data, np.uint8), cv.IMREAD_UNCHANGED)
    check(img is not None and img.shape == (width * 3 // 4, width, 4)
          and img.dtype == np.uint8, (path, "PNG dimensions or type"))
    return img, sha256(data).hexdigest()


def contact(alpha, s, left, right):
    region = alpha[630*s:705*s, left*s:right*s] >= 128
    rows = np.flatnonzero(region.any(axis=1))
    check(rows.size, ("missing contact", left))
    y = int(rows[-1])
    xs = np.flatnonzero(region[y])
    check(xs[0] > 0 and xs[-1] < region.shape[1]-1 and np.all(np.diff(xs) == 1),
          ("ambiguous contact", left, y))
    return left*s + (int(xs[0])+int(xs[-1])+1)/2, 630*s + y + .5


def landmarks(img):
    """All reported point locations are continuous coordinates in the file's own pixels."""
    s = img.shape[1] // 1024
    a = img[:, :, 3]
    out = {}
    for name, span in FEET.items():
        out[name+"_x"], out[name+"_y"] = contact(a, s, *span)
    # Walk upward inside the main hair mass, excluding horns and the free strand.
    crown = a[154*s:190*s, 446*s:455*s] >= 128
    tops = 190*s - np.argmax(~crown[::-1], axis=0)
    top = float(np.median(tops))
    b, g, r, _ = cv.split(img[218*s:246*s, 455*s:465*s].astype(np.int16))
    skin = np.where((r > 242) & (g > 212) & (r-b > 18))[0]
    check(skin.size and top < 188*s, "unable to locate chin or crown")
    chin = int(218*s + skin.max() + 1)
    out.update(crown_y=top, chin_y=chin, head_height=chin-top,
               head_units=round((672*s-top)/(chin-top), 5))
    # Median cross-section of each dark stocking, away from the knee emblems.
    for side, left, right in (("R", 371, 415), ("L", 466, 510)):
        b, g, r, alpha = cv.split(img[570*s:576*s, left*s:right*s])
        dark = (r < 117) & (g < 105) & (b < 134) & (alpha >= 128)
        out[side+"_calf_width"] = float(np.median(dark.sum(axis=1)))
    # The leftmost opaque sword pixel and the blue region within the guard.
    blade = a[551*s:646*s, 75*s:208*s] >= 128
    xs = np.flatnonzero(blade.any(axis=0))
    check(xs.size, "no sword tip")
    x = int(xs[0])
    tx = float(x + 75*s + .5)
    ty = float(np.mean(np.flatnonzero(blade[:, x])) + 551*s + .5)
    b, _, r, alpha = cv.split(img[409*s:436*s, 307*s:344*s].astype(np.int16))
    ys, xs = np.where((b-r > 88) & (alpha >= 128))
    check(xs.size >= 10*s*s, "no blue stone in guard")
    gx, gy = float(xs.mean()+307*s+.5), float(ys.mean()+409*s+.5)
    axis = np.linspace((gx, gy), (tx, ty), 300).astype(int)
    covered = a[axis[:, 1], axis[:, 0]] >= 8
    out.update(tip_x=tx, tip_y=ty, guard_x=round(gx, 4), guard_y=round(gy, 4),
               blade_len=round(hypot(gx-tx, gy-ty), 4), tip_clear=672*s-ty,
               blade_axis_samples=int(covered.sum()))
    return out


def silhouette(alpha):
    h, w = alpha.shape
    # The approved A v004 canvas itself peaks at 254 after sampling.
    check(alpha.max() >= 254 and alpha.min() == 0, "bad alpha range")
    out = {"max_alpha": int(alpha.max())}
    for k in (1, 8):
        mask = (alpha >= k).astype(np.uint8)
        n, _, stats, _ = cv.connectedComponentsWithStats(mask, connectivity=8)
        areas = stats[1:, cv.CC_STAT_AREA]
        out[f"components{k}"] = n-1
        out[f"island_pixels{k}"] = int(areas.sum()-areas.max())
        x, y, bw, bh = cv.boundingRect(mask)
        if k == 8:
            out.update(left=x, top=y, right=w-x-bw, bottom=h-y-bh)
        out[f"min_margin{k}"] = min(x, y, w-x-bw, h-y-bh)
    return out


def visible(img):
    # RGB and coverage both matter. Hidden transparent RGB must not affect motion.
    b, g, r, a = cv.split(img)
    return cv.merge([cv.multiply(ch, a, scale=1/255) for ch in (b, g, r)] + [a])


def change(row, before, now, s):
    delta = cv.absdiff(before, now)
    b, g, r, a = cv.mean(delta)
    row.update(rgb_mae=round((b+g+r)/3, 7), alpha_mae=round(a, 7),
               rgba_mae=round((b+g+r+a)/4, 7))
    for name, (l, t, r, b) in REGIONS.items():
        roi = delta[t*s:b*s, l*s:r*s]
        row[name+"_mae"] = round(cv.norm(roi, cv.NORM_L1)/roi.size, 6)


def run_size(w):
    folder, s = CANVAS / str(w), w // 1024
    names = [f"f{i:04}.png" for i in range(1, COUNT+1)]
    check(sorted(p.name for p in folder.glob("*.png")) == names, (folder, "PNG numbering"))
    ref_img, ref_sha = load_png(REF / f"astra_idle_A_v004_{w}x{w*3//4}.png", w)
    ref = landmarks(ref_img)
    for side, true in zip(("R", "L"), ANCHORS[w]):
        check((ref[side+"_x"], ref[side+"_y"]) == true, ("reference changed", side))
    rows, mini = [], []
    first = previous = None
    for i, name in enumerate(names):
        img, hash_file = load_png(folder / name, w)
        row = dict(width=w, frame=i+1, source=i, pts=round(i/24, 6),
                   from_frame=i or COUNT, file_sha256=hash_file, pixel_sha256=sha256(img).hexdigest(),
                   **silhouette(img[:, :, 3]), **landmarks(img))
        now = visible(img)
        mini.append(cv.GaussianBlur(cv.resize(now, (256, 192), interpolation=cv.INTER_AREA),
                                    (5, 5), .86).astype(np.float32))
        if i:
            change(row, previous, now, s)
        else:
            first = now
        previous = now
        rows.append(row)
    change(rows[0], previous, first, s)
    unique = len({r["pixel_sha256"] for r in rows})
    speed = np.array([r["rgba_mae"] for r in rows])
    median = float(np.median(speed))
    check(median > 0, "more than half of the sequence is static")
    for i, row in enumerate(rows):
        row["speed_over_median"] = round(float(speed[i])/median, 5)
        row["rank_fastest"] = 1+int(np.sum(speed > speed[i]))
        # A low-pass derivative angle supplements scalar motion. The seam is
        # assessed twice, entering the first cel and leaving it for the second.
        u, v = mini[i-1]-mini[i-2], mini[i]-mini[i-1]
        row["motion_cos"] = round(float(np.sum(u*v))/max(1e-10, cv.norm(u)*cv.norm(v)), 5)
        for part in (*FEET, "tip", "guard"):
            def point(d):
                return d[part+"_x"], d[part+"_y"]
            row[part+"_offset"] = round(dist(point(row), point(ref)), 5)
            row[part+"_step"] = round(dist(point(row), point(rows[i-1])), 5)
        row["head_delta_pct"] = round(100*(row["head_units"]/ref["head_units"]-1), 4)
    summary = dict(width=w, count=len(rows), unique_pixels=unique, reference=ref,
                   reference_sha256=ref_sha, median_rgba_mae=round(median, 7))
    for key in ("file_sha256", "pixel_sha256"):
        summary["unique_"+key] = len({r[key] for r in rows})
    summary["range"] = {k: [min(r[k] for r in rows), max(r[k] for r in rows)]
                        for k in rows[0] if k not in ("file_sha256", "pixel_sha256", "width")}
    def brief(i):
        return {k: rows[i][k] for k in ("from_frame", "frame", "rgb_mae", "alpha_mae",
                                         "rgba_mae", "speed_over_median", "rank_fastest", "motion_cos")}
    summary["seam"] = [brief(i) for i in range(-3, 4)]
    order = np.argsort(speed)
    summary["fastest"] = [brief(i) for i in order[:-6:-1]]
    summary["slowest"] = [brief(i) for i in order[:5]]
    summary["review_frames"] = {
        "foot_drift": [r["frame"] for r in rows if any(r[k+q] > 2*s for k in FEET for q in ("_offset", "_step"))],
        "alpha_islands": [r["frame"] for r in rows if r["components8"] != 1],
        "margins_below_target": [r["frame"] for r in rows if r["min_margin8"] < 24*s],
        "sword": [r["frame"] for r in rows if r["blade_axis_samples"] < 298 or r["tip_clear"] <= 0],
        "head_estimate": [r["frame"] for r in rows if abs(r["head_delta_pct"]) > 3],
        "identical": [r["frame"] for r in rows if r["rgba_mae"] == 0],
    }
    return rows, summary


def main():
    table, report = [], {}
    for width in (1024, 2048):
        rows, summary = run_size(width)
        table.extend(rows)
        report[width] = summary
        print(width, "unique", summary["unique_pixels"], "seam", summary["seam"][3],
              "review", summary["review_frames"])
    text = io.StringIO(newline="")
    writer = csv.DictWriter(text, fieldnames=list(table[0]))
    writer.writeheader()
    writer.writerows(table)
    report["method"] = {
        "units": "Native file pixels. Frame numbers start at 1. Source starts at 0.",
        "contact": "Midpoint of lowest contiguous alpha >= 128 foreground row per foot.",
        "anatomy": "Crown and chin estimated from alpha and skin color, calf width from dark stocking cross-section. Inspect visually.",
        "sword": "Leftmost alpha >= 128 blade tip to centroid of blue stone. 300 coverage samples.",
        "motion": "Full-canvas 8-bit MAE on premultiplied RGB and alpha from previous to current frame. Rank 1 is fastest. Circular comparison includes 96 to 1.",
        "motion_cos": "Cosine between two successive 256x192 low-pass difference images, evaluated at from_frame.",
        "windows_1024": REGIONS,
    }
    for name, body in (("qa.csv", text.getvalue()), ("qa.json", json.dumps(report, indent=2)+"\n")):
        p, data = HERE / name, body.encode("utf-8")
        if p.exists():
            check(p.read_bytes() == data, ("prior report differs", p))
        else:
            with p.open("xb") as output:
                output.write(data)
    for k in (1024, 2048):
        info = report[k]
        check(info["unique_pixels"] == COUNT and not info["review_frames"]["identical"], "repeat")
        check(not info["review_frames"]["foot_drift"], "foot drift beyond 2 game pixels")
        check(info["range"]["min_margin8"][0] >= 16*(k//1024), "insufficient alpha margin")


if __name__ == "__main__":
    main()
