"""Compare S1 v005 against v004. --dry-run never writes reports."""
import argparse
import csv
import hashlib
from pathlib import Path
import runpy

import cv2 as cv
import numpy as np


BASE = Path(__file__).resolve().parent
PREVIOUS = BASE.parent / "v004"
static = runpy.run_path(str(PREVIOUS / "check.py"))
REPORT = static["REPORT"].parents[1] / "v008"
SIZES = static["SIZES"]
PATCH = range(34, 41)
WINDOW = range(32, 44)


def landmarks(img):
    # Each row votes for two dark outlines, so a local fold cannot move the whole arm.
    red = img[:, :, 2]
    left = red[603:638, 771:800].argmin(axis=1) + 771
    right = red[603:638, 815:845].argmin(axis=1) + 815
    return dict(left_x=int(np.median(left)), right_x=int(np.median(right)),
                center_x=float(np.median((left + right) / 2)),
                width=int(np.median(right - left)),
                elbow_y=int(red[675:720, 798].argmin()) + 675)


def compare_arm(samples):
    rows = []
    for n in WINDOW:
        row = {"frame": f"{n:04d}"}
        for version in ("v004", "v005"):
            values = samples[n][version]
            for key, value in values.items():
                row[f"{version}_{key}"] = value
                row[f"{version}_step_{key}"] = (
                    value - samples[n-1][version][key] if n-1 in samples else "")
        for key, value in samples[n]["v005"].items():
            row[f"delta_{key}"] = value - samples[n]["v004"][key]
        rows.append(row)
    # Include the two joins to untouched frames 0033 and 0041.
    for version in ("v004", "v005"):
        maxima = {key: max(abs(row[f"{version}_step_{key}"]) for row in rows
                           if 34 <= int(row["frame"]) <= 41) for key in values}
        print(version, "max absolute step 0033..0041 (px)", maxima)
    return rows


def check_region(before, after, q):
    # Inclusive bounds in master pixels, downsampled in 2x2 blocks for game size.
    changed = np.any(before != after, axis=2)
    x, y, w, h = cv.boundingRect(changed.view(np.uint8))
    if not w:
        return "no visible edit"
    if x < 750//q or y < 560//q or x + w - 1 > 853//q or y + h - 1 > 730//q:
        return f"edit outside arm at bounding box {(x, y, x+w-1, y+h-1)}"
    if np.any((before[:, :, 3] >= 8) != (after[:, :, 3] >= 8)):
        return "outer silhouette changed"
    return None


def run(dry_run):
    with static["REPORT"].open(encoding="utf-8-sig", newline="") as fp:
        reader = csv.DictReader(fp)
        columns = reader.fieldnames
        original = {(int(r["frame"]), r["size"]): r for r in reader}
    idle = {s: static["decode"](static["reference"](0, s).read_bytes(), q)
            for s, q in SIZES.items()}
    rows, samples, seen, failures = [], {}, {}, []
    for n in range(static["COUNT"]):
        for size, q in SIZES.items():
            name = static["filename"](n, size)
            path = BASE / "canvas" / name
            if not path.exists():
                continue
            data = path.read_bytes()
            old = (PREVIOUS / "canvas" / name).read_bytes()
            ref = original[n, size]
            if hashlib.sha256(old).hexdigest() != ref["sha256"]:
                raise ValueError(f"v004 no longer matches its checks.csv: {name}")
            info, signature = static["measure"](data, size, idle[size])
            # Includes boots, guard, blade tip, blue pendant, margins, connected
            # components, transparent edges, horn gap and colour-space tag.
            flags = [key for key, value in info.items() if str(value) != ref[key]]
            if n not in PATCH and old != data:
                flags.append("changed outside 0034..0040")
            if n in PATCH or (q == 1 and n in WINDOW):
                before = static["decode"](old, q)
                after = static["decode"](data, q)
                if n in PATCH:
                    issue = check_region(before, after, q)
                    if issue:
                        flags.append(issue)
                if q == 1:
                    samples[n] = dict(v004=landmarks(before), v005=landmarks(after))
            frame = f"{n:04d}"
            duplicate = seen.setdefault((size, signature), frame)
            if duplicate != frame:
                flags.append(f"duplicate of {duplicate}")
            if flags:
                failures.append(f"{name}: {', '.join(flags)}")
            rows.append(dict(frame=frame, size=size, **info, static_status="review",
                             reference_bytes_equal=int(data == old),
                             sha256=hashlib.sha256(data).hexdigest(),
                             duplicate_alpha8_of=duplicate if duplicate != frame else ""))
    expected = static["COUNT"] * len(SIZES)
    print(f"Measured {len(rows)}/{expected}, changed {sum(1-r['reference_bytes_equal'] for r in rows)}")
    arm = compare_arm(samples) if len(samples) == len(WINDOW) else []
    for row in arm:
        if 34 <= int(row["frame"]) <= 41:
            for part, limit in (("left_x", 2), ("right_x", 2), ("center_x", 2),
                                ("width", 3), ("elbow_y", 3)):
                if abs(row[f"v005_step_{part}"]) > limit:
                    failures.append(f"{row['frame']} abrupt step in {part}")
    for issue in failures:
        print(issue)
    if failures or len(rows) != expected:
        return 1
    if not dry_run:
        REPORT.mkdir(parents=True, exist_ok=True)
        reports = (("checks.csv", columns, rows), ("arm.csv", list(arm[0]), arm))
        for name, _, _ in reports:
            if (REPORT / name).exists():
                raise FileExistsError(REPORT / name)
        for name, fields, content in reports:
            with (REPORT / name).open("x", newline="", encoding="utf-8") as fp:
                writer = csv.DictWriter(fp, fieldnames=fields)
                writer.writeheader()
                writer.writerows(content)
            print("Wrote", REPORT / name)
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dry-run", action="store_true")
    raise SystemExit(run(parser.parse_args().dry_run))
