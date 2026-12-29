"""Verify the approved still and both registered layouts. No raster writing."""
import csv
import hashlib
import json
from pathlib import Path

import cv2 as cv
import numpy as np
from PIL import Image

ROOT = Path("refs/masters/A/v004")
BASE = ROOT / "canvas/v001"
OUT = Path("docs/review/v004/canvas/v001")
NAME = "astra_idle_A_v004"
SOURCE = ROOT / f"{NAME}.png"
SHA = "2f1bece538b06f6e8d3cdc70e2cddb2253c721e23693d852edd5e01c3356f5ca"
MID = np.array([776.25, 1241.0])  # Zero-based source indices
SIZE = (1254, 1254)
# Standard continuous x,y from the top left corner. For source indices add 0.5.
POINTS = {
    "P": (776.25, 1241), "R": (618.5, 1245), "L": (934, 1237),
    "heel_L": (861.5, 1230), "toe_L": (973, 1225),
    "crown": (766, 73), "chin": (807, 230), "horn_R": (659, 7),
    "wing_R": (252, 605), "wing_L": (1105, 583), "tail_tip": (978, 1147),
    "tail_edge": (1223, 903), "fist_R": (531, 626), "hand_L": (1010, 625),
    "G": (489.7, 665), "T": (33, 1118), "M": (616.5, 542.2),
    "star": (623, 606), "gem": (623, 635),
}
REGIONS = {"R": (560, 690), "L": (881, 995), "heel_L": (825, 880)}


def pair(a):
    return np.asarray(a, dtype=float).round(4).tolist()


def measure(path, size, s, p):
    buf = path.read_bytes()
    digest = hashlib.sha256(buf).hexdigest()
    with Image.open(path) as im:
        assert im.size == size and im.mode == "RGBA" and im.format == "PNG"
        if path != SOURCE:
            assert im.info["srgb"] == 0 and im.info["aspect"] == (1, 1)
        else:
            assert digest == SHA
        im.verify()
    a = cv.imdecode(np.frombuffer(buf, np.uint8), cv.IMREAD_UNCHANGED)[:, :, 3]
    assert a.dtype == np.uint8
    w, h = size

    def transform(point):
        return (np.asarray(point) - MID) * s + p

    contact = {}
    for label, (x0, x1) in REGIONS.items():
        x, y = transform((x0, 1190)).astype(int)
        x2, y2 = transform((x1, 1254)).astype(int)
        row = int(np.where(a[y:y2, x:x2] >= 128)[0].max() + y)
        xx = np.where(a[row, x:x2] >= 128)[0] + x
        assert len(xx) and not (np.diff(xx) > 1).any()
        contact[label] = {"row": row, "span": [int(xx[0]), int(xx[-1])],
                          "center": [float((xx[0] + xx[-1] + 1) / 2), row + .5]}
    soles = np.array([contact[k]["center"] for k in ("R", "L")])
    projected = {k: pair(transform(v)) for k, v in POINTS.items()}
    result = dict(file=path.as_posix(), sha256=digest, size=size, scale=s, P=pair(p),
                  points=projected, contacts=contact, measured_mid=pair(soles.mean(0)))
    if path == SOURCE:
        for k in REGIONS:
            assert contact[k]["center"] == projected[k]
    else:
        err = np.linalg.norm(soles * (1024 / w) - [[380, 675], [516, 669]], axis=1)
        result["error_in_game_px"] = pair(err)
        assert max(err) <= 2 and np.linalg.norm(soles.mean(0) - p) <= .5
        assert abs(p[1] - projected["crown"][1] - 1000 * w / 2048) < .001

    detail = {}
    for threshold in [1, 8, 16, 32, 64, 128, 200]:
        q = (a >= threshold).astype(np.uint8)
        n, labels, stats, _ = cv.connectedComponentsWithStats(q, connectivity=8)
        largest = stats[1:, cv.CC_STAT_AREA].argmax() + 1
        yv, xv = np.where(q)
        margins = [int(xv.min()), int(yv.min()), int(w-1-xv.max()), int(h-1-yv.max())]
        outside = (labels != largest) & (q > 0)
        detail[threshold] = dict(margins=margins, components=n-1, isolated=int(outside.sum()),
                                 max_isolated=int(a[outside].max(initial=0)))
        if path != SOURCE:
            assert min(margins) >= 24 * w / 1024
            if threshold in (8, 32, 64, 128):
                assert n == 2, (path, threshold, n)
    result["alpha"] = detail
    kernel = np.ones((7, 7), np.uint8)
    core = (a >= 128).astype(np.uint8)
    far = a[cv.dilate(core, kernel) == 0]
    inside = a[cv.erode(core, kernel) > 0]
    result["alpha_mass_source_units"] = round(float(a.sum() / (255*s*s)), 2)
    result["far_max"] = int(far.max())
    result["far_at_least_8"] = int((far >= 8).sum())
    result["interior_median"] = float(np.median(inside))
    result["interior_p01"] = float(np.percentile(inside, 1))
    # Restrict to a tight pendant crop, excluding sleeve, hair and skirt.
    x, y = transform((617, 567)).astype(int)
    x2, y2 = transform((630, 639)).astype(int)
    chain = a[y:y2, x:x2]
    result["chain_weakest_row_peak"] = int(chain.max(axis=1).min())
    assert result["chain_weakest_row_peak"] >= 128
    u, v = (int(t) for t in transform((623, 590)))
    result["chain_coverage_width"] = round(float(a[v, x:x2].sum()/255), 2)
    # Detect accidental losses of fine tips on reduction.
    for label in ("T", "G", "M", "horn_R", "wing_R", "wing_L", "tail_tip", "star", "gem"):
        u, v = map(int, projected[label])
        assert a[v-3:v+4, u-3:u+4].max() >= 128, label
    return result


def main():
    rows = {"source": measure(SOURCE, SIZE, 1, MID + .5)}
    for key, w, h in (("master", 2048, 1536), ("game", 1024, 768)):
        f = w/2048
        rec = measure(BASE / f"{NAME}_{w}x{h}.png", (w, h), 1000*f/1168, np.array([896, 1344])*f)
        assert abs(rec["alpha_mass_source_units"]/rows["source"]["alpha_mass_source_units"]-1) < .0001
        rows[key] = rec
    OUT.mkdir(exist_ok=True, parents=True)
    (OUT / "measurements.json").write_text(json.dumps(rows, indent=2)+"\n", encoding="utf-8")
    with (OUT / "points.csv").open("w", encoding="utf-8", newline="") as fp:
        writer = csv.writer(fp)
        writer.writerow(["key", "source_col", "source_row", "master_x", "master_y", "game_x", "game_y",
                         "master_read_x", "master_read_y", "game_read_x", "game_read_y"])
        for key, xy in POINTS.items():
            values = [key, *xy]
            for out in ("master", "game"):
                values.extend(rows[out]["points"][key])
            for out in ("master", "game"):
                values.extend(rows[out]["measured_mid"] if key == "P" else
                              rows[out]["contacts"].get(key, {}).get("center", ["", ""]))
            writer.writerow(values)
    with (OUT / "images.csv").open("w", encoding="utf-8", newline="") as fp:
        writer = csv.writer(fp)
        writer.writerow("folder path width height channels bits sha256 status".split())
        for key, info in rows.items():
            writer.writerow(["refs", info["file"], *info["size"], 4, 8, info["sha256"], key])
            print(key, info["measured_mid"], info.get("error_in_game_px"), info["alpha"][128],
                  info["far_max"], info["far_at_least_8"], info["chain_weakest_row_peak"],
                  info["chain_coverage_width"], info["interior_median"], info["interior_p01"])
    print("PASS")


if __name__ == "__main__":
    main()
