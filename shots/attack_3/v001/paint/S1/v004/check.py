"""Measure S1's static PNGs. --dry-run never writes, even for a complete set."""
import argparse
import csv
import hashlib
import math
from pathlib import Path

import cv2 as cv
import numpy as np

BASE = Path(__file__).resolve().parent
ROOT = BASE.parents[5]
SHOT = ROOT / "shots/attack_3/v001"
REPORT = ROOT / "docs/review/trial/s1/v006/checks.csv"
SIZES = {"2048x1536": 1, "1024x768": 2}
COUNT = 72


def filename(n, size):
    return f"astra_S1_src_{n:04d}_v001_{size}.png"


def reference(n, size):
    if n == 0:
        return ROOT / f"refs/masters/A/v004/canvas/v001/astra_idle_A_v004_{size}.png"
    if n == 71:
        return SHOT / f"keys/candidates/K04/v013/canvas/v001/astra_attack_3_K04_v013_{size}.png"
    if 34 <= n <= 40:
        return BASE.parent / "v003/canvas" / filename(n, size)
    return None


def decode(data, q):
    if data[:8] != b"\x89PNG\r\n\x1a\n" or data[24:26] != bytes((8, 6)):
        raise ValueError("expected RGBA8 PNG")
    img = cv.imdecode(np.frombuffer(data, np.uint8), cv.IMREAD_UNCHANGED)
    if img is None or img.shape != (1536 // q, 2048 // q, 4):
        raise ValueError("unexpected image size or decode failure")
    return img


def boot(alpha, q, x0, x1):
    # Contact points use continuous pixel centres per IMAGE_SPEC.md.
    y, x = np.nonzero(alpha[1288//q:1380//q, x0//q:x1//q] >= 128)
    if not len(y):
        raise ValueError("missing forefoot")
    sole = x[y == y.max()]
    return (int(sole[0]) + int(sole[-1]) + 1) / 2 + x0//q, int(y.max()) + 1288//q + .5


def blue_center(img, q, x0, y0, x1, y1):
    # Separate guard and pendant windows exclude the belt and shoulder jewels.
    b, g, r, a = cv.split(img[y0//q:y1//q, x0//q:x1//q].astype(np.int16))
    y, x = np.nonzero((b - r > 78) & (b - g > 24) & (b > 158) & (a > 112))
    if not len(x):
        raise ValueError(f"blue detail missing near x={x0//q}")
    return round(float(x.mean()) + x0//q, 2), round(float(y.mean()) + y0//q, 2)


def measure(data, size, idle):
    q = SIZES[size]
    img = decode(data, q)
    alpha = img[:, :, 3]
    mask8 = alpha >= 8
    x, y, w, h = cv.boundingRect(mask8.view(np.uint8))
    tip_columns = np.flatnonzero(alpha.max(axis=0) >= 128)
    if not len(tip_columns):
        raise ValueError("no visible body")
    tx = int(tip_columns[0])
    ty = float(np.flatnonzero(alpha[:, tx] >= 128).mean())
    gx, gy = blue_center(img, q, 510, 454, 675, 884)
    dx, dy = blue_center(img, q, 675, 540, 818, 894)
    length = round(math.hypot(gx - tx, gy - ty), 2)
    angle = round(math.degrees(math.atan2(gy - ty, gx - tx)), 2)
    feet = np.s_[1258//q:1370//q, 698//q:1092//q]
    covered = mask8[feet] | (idle[feet][:, :, 3] >= 8)
    changed = np.any(img[feet] != idle[feet], axis=2) & covered
    row = dict(guard_x=gx, guard_y=gy, tip_x=tx, tip_y=ty, GT=length,
               angle_above_left_deg=angle, pendant_x=dx, pendant_y=dy,
               min_x_alpha8=x, top_margin_alpha8=y,
               right_margin_alpha8=img.shape[1] - x - w,
               bottom_margin_alpha8=img.shape[0] - y - h,
               boot_differences_alpha8=int(changed.sum()))
    for side, lo, hi in [("R", 700, 870), ("L", 986, 1090)]:
        point = boot(alpha, q, lo, hi)
        row[f"{side}_x"], row[f"{side}_y"] = point
        row[f"{side}_delta_A"] = round(math.dist(point, boot(idle[:, :, 3], q, lo, hi)), 3)
    row["srgb"] = int(b"sRGB" in data[:data.find(b"IDAT")])
    row["edge_max_alpha"] = int(max(alpha[[0, -1], :].max(), alpha[:, [0, -1]].max()))
    # The two untouched masters contain very faint alpha specks.
    for threshold in (1, 8, 16):
        mask = (alpha >= threshold).view(np.uint8)
        row[f"components_alpha{threshold}"] = cv.connectedComponents(mask, connectivity=8)[0] - 1
    row["K04_gap_max_alpha"] = int(alpha[306//q:339//q, 926//q:932//q].max())
    # Match displayed pixels as well as the encoded file, ignoring sub-threshold matte noise.
    signature = hashlib.sha256(np.packbits(mask8))
    signature.update(img[mask8])
    return row, signature.digest()


def run(dry_run):
    idle = {size: decode(reference(0, size).read_bytes(), q) for size, q in SIZES.items()}
    rows, seen, missing, failures = [], {}, [], []
    for n in range(COUNT):
        for size, q in SIZES.items():
            file = BASE / "canvas" / filename(n, size)
            if not file.is_file():
                missing.append(file.name)
                continue
            try:
                data = file.read_bytes()
                row, signature = measure(data, size, idle[size])
            except (ValueError, cv.error, OSError) as error:
                failures.append(f"{file.name}: {error}")
                continue
            frame = f"{n:04d}"
            ref = reference(n, size)
            row["static_status"] = "approved" if 34 <= n <= 40 else "review"
            row["reference_bytes_equal"] = int(data == ref.read_bytes()) if ref else ""
            row["sha256"] = hashlib.sha256(data).hexdigest()
            key = size, signature
            row["duplicate_alpha8_of"] = seen.get(key, "")
            seen.setdefault(key, frame)
            rows.append(dict(frame=frame, size=size, **row))
            flags = []
            if row["static_status"] == "approved" and not row["reference_bytes_equal"]:
                flags.append("approved cel changed")
            if not row["srgb"] or row["edge_max_alpha"] or row["components_alpha16"] != 1:
                flags.append("colour/alpha")
            margins = (row["min_x_alpha8"], row["top_margin_alpha8"],
                       row["right_margin_alpha8"], row["bottom_margin_alpha8"])
            if min(margins) < 32 // q or not 542 <= row["GT"] * q <= 554:
                flags.append("margin/sword")
            if max(row["R_delta_A"], row["L_delta_A"]) > 4 / q:
                flags.append("foot drift")
            if flags:
                failures.append(f"{file.name}: {', '.join(flags)}")
    print(f"Measured {len(rows)}/{COUNT * len(SIZES)}, missing {len(missing)}")
    for size in SIZES:
        part = [r for r in rows if r["size"] == size]
        if not part:
            continue
        lengths = [r["GT"] for r in part]
        print(size, f"GT={min(lengths)}..{max(lengths)}",
              "min_x=", min(r["min_x_alpha8"] for r in part),
              "max_foot_delta=", max(max(r["R_delta_A"], r["L_delta_A"]) for r in part),
              "boot_changes=", sum(r["boot_differences_alpha8"] > 0 for r in part),
              "max_components_alpha1=", max(r["components_alpha1"] for r in part),
              "K04_gap_max_alpha=", max(r["K04_gap_max_alpha"] for r in part),
              "duplicate_alpha8=", [r["frame"] for r in part if r["duplicate_alpha8_of"]])
    for failure in failures:
        print(failure)
    if not dry_run and len(rows) == COUNT * len(SIZES):
        REPORT.parent.mkdir(parents=True, exist_ok=True)
        with REPORT.open("x", newline="", encoding="utf-8") as fp:
            writer = csv.DictWriter(fp, fieldnames=rows[0].keys())
            writer.writeheader()
            writer.writerows(rows)
        print("Wrote", REPORT.relative_to(ROOT))
    return int(bool(failures or (missing and not dry_run)))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true", help="skip absent frames and write nothing")
    raise SystemExit(run(parser.parse_args().dry_run))
