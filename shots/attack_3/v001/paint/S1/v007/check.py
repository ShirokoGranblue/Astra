"""S1 v007 full-body checks. --dry-run accepts partial renders, including --folder."""
import argparse
import csv
import hashlib
import math
from pathlib import Path
import runpy

import cv2 as cv
import numpy as np

HERE = Path(__file__).resolve().parent
OLD = HERE.parent / "v006/canvas"
STATIC = runpy.run_path(str(HERE.parent / "v004/check.py"))
REPORTS = STATIC["ROOT"] / "docs/review/trial/s1"
SIZES = STATIC["SIZES"]
FRAMES = range(30, 46)


def components(mask):
    n, labels, stats, _ = cv.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8)
    ranked = sorted(range(1, n), key=lambda j: -int(stats[j, cv.CC_STAT_AREA]))
    return labels, stats, ranked


def specks(alpha, threshold):
    """Top-left x:y:width:height:area, in native file pixels."""
    _, stats, ranked = components(alpha >= threshold)
    return "|".join(":".join(map(str, stats[j])) for j in ranked[1:])


def hair_clearance(alpha, q):
    # The fixed K04 rectangle occasionally clips the moving horn. Instead,
    # measure the transparent interval between its tip and the hair spring.
    crop = alpha[272//q:340//q, 862//q:986//q]
    labels, stats, ranked = components(crop > 0)
    if len(ranked) < 2:
        return 0.0
    tuft, horn = sorted(ranked[:2], key=lambda j: stats[j, 0])
    if (stats[tuft, 4] < 150/q**2 or stats[horn, 4] < 100/q**2 or
            stats[tuft, 0]*q > 28 or stats[horn, 0]*q < 50):
        return 0.0
    dist = cv.distanceTransform((labels != tuft).astype(np.uint8), cv.DIST_L2, cv.DIST_MASK_PRECISE)
    return round(float(dist[labels == horn].min()) - 1, 2)


def boots(src, img, q):
    # The historic boot rectangle also contains the outer line of the moving
    # skirt. Keep the two actual boot components of the reference separately.
    r = np.s_[1256//q:1376//q, 708//q:1078//q]
    labels, _, ranked = components(src[r][:, :, 3] >= 8)
    if len(ranked) < 2:
        raise ValueError("cannot locate both boots")
    keep = np.isin(labels, ranked[:2])
    return int(np.count_nonzero(np.any(img[r][keep] != src[r][keep], axis=1)))


def foreground(mask, src, img, q):
    # Only count game pixels whose four contributing master samples pass.
    if q == 2:
        mask = mask.reshape(768, 2, 1024, 2).min(axis=(1, 3))
    high = mask >= 248
    # The independently drawn moving shoulder trim can occlude the sleeve.
    # The pommel to the left of x=770 must remain visible (frame 0045).
    high[560//q:610//q, 770//q:852//q] = False
    y, x = np.nonzero(high)
    if len(x) < 15000/q**2:
        raise ValueError("replayed foreground missing")
    old, now = src[high].astype(np.float64), img[high].astype(np.float64)
    a = mask[high].astype(np.float64)
    # For coverage k an underlying colour change can contribute at most
    # (255-k) to premultiplied RGB. Allow two quantisation levels at edges.
    rgb = np.abs(now[:, :3]*now[:, 3:] - old[:, :3]*old[:, 3:]).max(1) / 255
    delta = np.maximum(rgb, np.abs(now[:, 3]-old[:, 3]))
    changed = np.any(old != now, axis=1)
    errors = (delta > 255-a+2) | ((a == 255) & changed)
    peak = int(np.argmax(delta+a-255))
    return dict(lock_samples=len(x), lock_solid=int((a == 255).sum()),
                lock_solid_changed=int(((a == 255) & changed).sum()),
                lock_mixed_changed=int(((a < 255) & changed).sum()),
                lock_worst_excess=round(float(max(0, (delta+a-255).max())), 3),
                lock_errors=int(errors.sum()),
                lock_issue_xy=f"{x[peak]}:{y[peak]}" if errors.any() else "")


def distance(row, ref, name):
    return round(math.hypot(*(float(row[name+"_"+axis]) - float(ref[name+"_"+axis])
                              for axis in "xy")), 4)


def blade(img, row):
    # Sample from 4% to 98% of the jewel-to-tip line, avoiding the jewel
    # and the last antialiased pixel where the blade narrows to a point.
    t = np.linspace(.04, .98, 600)
    x, y = [np.rint((1-t)*row["guard_"+k] + t*row["tip_"+k]).astype(int) for k in "xy"]
    return int(img[y, x, 3].min())


def check(folder, n, size, q, idle, ref, mask):
    name = STATIC["filename"](n, size)
    data, old = (folder/name).read_bytes(), (OLD/name).read_bytes()
    if hashlib.sha256(old).hexdigest() != ref["sha256"]:
        raise ValueError("v006 hash differs from checks.csv")
    src, img = (STATIC["decode"](buf, q) for buf in (old, data))
    info, signature = STATIC["measure"](data, size, idle)
    row = dict(frame=f"{n:04d}", size=size, **info)
    row.update(foreground(mask, src, img, q))
    alpha = img[:, :, 3]
    row["empty_rgb"] = int(((alpha == 0) & np.any(img[:, :, :3] != 0, axis=2)).sum())
    row["boot_pixels_changed"] = boots(src, img, q)
    row["horn_hair_gap_px"] = hair_clearance(alpha, q)
    row["blade_axis_min_alpha"] = blade(img, row)
    flags = []
    for key in ("guard", "tip", "pendant"):
        delta = distance(row, ref, key)
        row[key+"_delta"] = delta
        if delta > (0 if key == "tip" else .5/q):
            flags.append(f"{key} moved by {delta}px")
    for threshold in (1, 8, 16):
        key = f"islands_alpha{threshold}"
        row[key] = ""
        if row[f"components_alpha{threshold}"] != 1:
            row[key] = specks(alpha, threshold)
            flags.append(f"alpha>={threshold} islands {row[key][:150]}")
    margins = [row[k] for k in ("min_x_alpha8", "top_margin_alpha8",
                               "right_margin_alpha8", "bottom_margin_alpha8")]
    for bad, text in (
        (not row["srgb"], "sRGB tag missing"),
        (row["edge_max_alpha"] or row["empty_rgb"], "nonempty border or hidden RGB"),
        (min(margins) < 32//q, f"margin {margins}"),
        (row["boot_pixels_changed"] or row["R_delta_A"] or row["L_delta_A"],
         f"boots changed {row['boot_pixels_changed']}"),
        (row["lock_errors"], f"lock {row['lock_errors']} near {row['lock_issue_xy']}"),
        (not 542 <= row["GT"]*q <= 554 or row["blade_axis_min_alpha"] < 128,
         f"sword length {row['GT']} axis alpha {row['blade_axis_min_alpha']}"),
        (row["horn_hair_gap_px"] <= 0, "horn and hair touch or tuft missing"),
    ):
        if bad:
            flags.append(text)
    row.update(static_status="review", reference_bytes_equal=int(data == old),
               sha256=hashlib.sha256(data).hexdigest(), duplicate_alpha8_of="")
    return row, signature, flags


def run(folder, dry):
    with (REPORTS/"v009/checks.csv").open(encoding="utf-8-sig", newline="") as f:
        refs = {(int(r["frame"]), r["size"]): r for r in csv.DictReader(f)}
    idle = {s: STATIC["decode"](STATIC["reference"](0,s).read_bytes(), q)
            for s,q in SIZES.items()}
    rows, seen, failures = [], {}, []
    for n in FRAMES:
        mask = np.fromfile(HERE/f"lock/{n:04d}.a8", np.uint8).reshape(1536, 2048)
        for size,q in SIZES.items():
            name = STATIC["filename"](n,size)
            if dry and not (folder/name).is_file():
                continue
            try:
                row, signature, flags = check(folder, n, size, q, idle[size], refs[n,size], mask)
            except (OSError, ValueError, cv.error) as exc:
                failures.append(f"{name} {exc}")
                continue
            previous = seen.setdefault((size,signature), n)
            if previous != n:
                row["duplicate_alpha8_of"] = f"{previous:04d}"
                flags.append(f"duplicate of {previous:04d}")
            if flags:
                failures.append(f"{n:04d} {size} " + " | ".join(flags))
            rows.append(row)
    print(f"Checked {len(rows)}/{len(SIZES)*len(FRAMES)} files. Errors {len(failures)}")
    for size in SIZES:
        group = [r for r in rows if r["size"] == size]
        if not group:
            continue
        for key in ("min_x_alpha8","top_margin_alpha8","right_margin_alpha8","bottom_margin_alpha8",
                    "GT","blade_axis_min_alpha","guard_delta","tip_delta","pendant_delta","horn_hair_gap_px",
                    "boot_pixels_changed","lock_samples","lock_solid_changed","lock_worst_excess",
                    "lock_errors","components_alpha1"):
            values = [r[key] for r in group]
            print(size, key, min(values), max(values))
    for failure in failures:
        print(failure)
    if failures or not rows or (not dry and len(rows) != len(SIZES)*len(FRAMES)):
        return 1
    if not dry:
        report = REPORTS/"v010/checks.csv"
        report.parent.mkdir(exist_ok=True, parents=True)
        with report.open("x", encoding="utf8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=list(rows[0]))
            writer.writeheader()
            writer.writerows(rows)
        print("Wrote",report)
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--folder", type=Path, default=HERE/"canvas")
    parser.add_argument("--dry-run", action="store_true", help="accept partial proof sets without writing")
    args = parser.parse_args()
    if not args.dry_run and args.folder.resolve() != (HERE/"canvas").resolve():
        parser.error("use --dry-run for intermediate proof folders")
    raise SystemExit(run(args.folder,args.dry_run))
