"""S1 v008 full 72-frame QA. Verify association with v006 and the selected v007 interval."""
import argparse
import csv
from pathlib import Path
import runpy
import cv2 as cv
import numpy as np

HERE=Path(__file__).resolve().parent
BASE=HERE.parent/'v007'
approved=runpy.run_path(str(BASE/'check.py'))
STATIC,REPORTS,SIZES,check=(approved[k] for k in ('STATIC','REPORTS','SIZES','check'))
FRAMES=range(72)

def run(folder, dry):
    with (REPORTS/"v009/checks.csv").open(encoding="utf-8-sig", newline="") as f:
        refs = {(int(r["frame"]), r["size"]): r for r in csv.DictReader(f)}
    with (REPORTS/"v010/checks.csv").open(encoding="utf-8-sig", newline="") as f:
        selected = {(int(r["frame"]), r["size"]): r for r in csv.DictReader(f)}
    idle = {s: STATIC["decode"](STATIC["reference"](0,s).read_bytes(), q)
            for s,q in SIZES.items()}
    rows, seen, failures = [], {}, []
    for n in FRAMES:
        kept = 30 <= n <= 45
        if dry and not any((folder/STATIC["filename"](n,size)).is_file() for size in SIZES):
            continue
        mask = np.fromfile((BASE if kept else HERE)/f"lock/{n:04d}.a8", np.uint8).reshape(1536, 2048)
        if not kept:
            # Only exclude the additional sleeve area that may lie under
            # the moving trim. All pixels of the pommel still count.
            _, labels, stats, _ = cv.connectedComponentsWithStats(
                (mask[540:621,718:852]>0).astype(np.uint8), connectivity=8)
            sleeve = 1 + np.argmax(stats[1:,cv.CC_STAT_AREA])
            assert np.any(labels[-1,57:] == sleeve)
            mask[560:610,718:770][labels[20:70,:52]==sleeve] = 0
        for size,q in SIZES.items():
            name = STATIC["filename"](n,size)
            if dry and not (folder/name).is_file():
                continue
            try:
                row, signature, flags = check(folder, n, size, q, idle[size], refs[n,size], mask)
            except (OSError, ValueError, cv.error) as exc:
                failures.append(f"{name} {exc}")
                continue
            if kept and (row["sha256"] != selected[n,size]["sha256"] or
                         (folder/name).read_bytes() != (BASE/"canvas"/name).read_bytes()):
                flags.append("accepted v007 bytes differ")
            row["static_status"] = "selected_v007" if kept else "review_v008"
            row["reference_bytes_equal"] = int(kept and row["sha256"] == selected[n,size]["sha256"])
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
        report = REPORTS/"v011/checks.csv"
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
