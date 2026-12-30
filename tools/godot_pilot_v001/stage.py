"""Stage the approved idle / attack_3 cut without decoding and re-saving its PNGs."""

import csv
import hashlib
import io
import json
from pathlib import Path

import cv2 as cv
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / "shots/idle_attack_3/v003/review"
ASSETS = ROOT / "lab/mods/Astra"
REPORT = ROOT / "docs/review/trial/godot/v001/sources.csv"
PHASES = (1, 32, 56, 79)
IDLE = [f"i{i:03d}" for i in range(1, 97)]
ATTACK = [f"a{i:03d}" for i in range(1, 81)] + [f"out_{i:02d}" for i in range(1, 8)]
CLIPS = {
    "idle": IDLE,
    **{f"in_{p:03d}": [f"in{p:03d}_{i:02d}" for i in range(1, 7)] for p in PHASES},
    "attack_3": ATTACK,
}


def source_index() -> dict[str, tuple[Path, str, str]]:
    raw = (REVIEW / "timeline.js").read_text(encoding="utf8")
    data = json.loads(raw.removeprefix("window.ASTRA=").strip().removesuffix(";"))
    with (REVIEW / "exposures.csv").open(encoding="utf-8-sig", newline="") as f:
        records = list(csv.DictReader(f))
    if data["fps"] != 96 or tuple(int(p["key"]) for p in data["phases"]) != PHASES:
        raise ValueError("Unexpected reference timeline")
    result = {}
    for phase, cut in zip(PHASES, data["phases"], strict=True):
        rows = [r for r in records if int(r["phase"]) == phase]
        pre = next(i for i, r in enumerate(rows) if r["source"].startswith("in"))
        first = (phase - pre) % len(IDLE)
        expected = [IDLE[(first + i) % len(IDLE)] for i in range(pre)]
        expected += CLIPS[f"in_{phase:03d}"] + ATTACK + IDLE[:first]
        if [r["source"] for r in rows] != expected:
            raise ValueError(f"Unexpected sequence at phase {phase}")
        tick = 0
        for i, (row, frame) in enumerate(zip(rows, cut["rows"], strict=True)):
            key = row["source"]
            part = "idle" if key in IDLE else "in" if key.startswith("in") else "out" if key.startswith("out") else "attack"
            ticks = 4 if part == "idle" else 1
            if ((int(row["index"]), int(row["tick"]), int(row["ticks"])) != (i, tick, ticks)
                    or (frame["part"], frame["ticks"], frame["hit"]) != (part, ticks, key == "a030")
                    or abs(float(row["seconds_from_card"]) - (tick - pre * 4) / 96) > 1e-6):
                raise ValueError(f"Timing mismatch at {phase}/{i}")
            path = (REVIEW / frame["image"]).resolve()
            path.relative_to(ROOT / "shots")
            entry = path, row["sha256_1024"], frame["label"]
            if result.setdefault(key, entry) != entry:
                raise ValueError(f"Different sources for {key}")
            tick += ticks
    if len(records) != 732 or len(result) != 207 or len({v[1] for v in result.values()}) != 207:
        raise ValueError("Expected 732 exposures and 207 unique source PNGs")
    return result


def verify(path: Path, digest: str) -> tuple[bytes, np.ndarray]:
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f"Wrong SHA-256 for {path}")
    if raw[:8] != b"\x89PNG\r\n\x1a\n" or raw[24:26] != b"\x08\x06":
        raise ValueError(f"Expected RGBA8 PNG at {path}")
    img = cv.imdecode(np.frombuffer(raw, np.uint8), cv.IMREAD_UNCHANGED)
    if img is None or img.shape != (768, 1024, 4) or img.dtype != np.uint8:
        raise ValueError(f"Wrong PNG layout at {path}")
    if img[:, :, 3].min() != 0 or img[:, :, 3].max() != 255:
        raise ValueError(f"Expected transparent silhouette at {path}")
    return raw, img


def comparison(img: np.ndarray) -> np.ndarray:
    # Match the review backdrop so hidden RGB in fully transparent texels has no effect.
    roi = img[110:694, 86:670].copy()
    bg = np.array([71, 50, 41], np.float32)
    roi[:, :, :3] = np.rint((roi[:, :, :3] - bg) * roi[:, :, 3:] / 255 + bg).astype(np.uint8)
    return roi


def score(idle: np.ndarray, entry: np.ndarray) -> float:
    diff = cv.absdiff(idle, entry)

    def mae(x, y, right, bottom):
        return sum(cv.mean(diff[y-110:bottom-110, x-86:right-86])[:3]) / 3

    return (.35 * mae(86, 110, 670, 694) + .18 * mae(381, 125, 520, 250)
            + .18 * mae(375, 249, 551, 358) + .18 * mae(259, 355, 401, 461)
            + .11 * cv.mean(diff)[3])


def stage():
    refs = source_index()
    inputs = {p: comparison(verify(*refs[f"in{p:03d}_01"][:2])[1]) for p in PHASES}
    phase_map = []
    clips = []
    files = {}
    table = io.StringIO(newline="")
    writer = csv.writer(table, lineterminator="\n")
    writer.writerow(["clip", "index", "loop", "fps", "source", "label", "hit", "source_png",
                     "lab_png", "sha256_1024", "entry_phase", *(f"score_{p:03d}" for p in PHASES)])
    for clip, keys in CLIPS.items():
        loop = int(clip == "idle")
        fps = 24 if loop else 96
        clips.append(f"{clip} {loop} {fps} {len(keys)}\n")
        folder = ASSETS / "frames" / clip
        unexpected = {p.name for p in folder.glob("*.png")} - {f"{i:03d}.png" for i in range(len(keys))}
        if unexpected:
            raise FileExistsError(f"Unexpected frames in {folder}: {sorted(unexpected)}")
        for i, key in enumerate(keys):
            src, digest, label = refs[key]
            raw, img = verify(src, digest)
            dest = folder / f"{i:03d}.png"
            files[dest] = raw
            match = [""] * 5
            if loop:
                roi = comparison(img)
                scores = {p: score(roi, first) for p, first in inputs.items()}
                best = min(scores, key=scores.get)
                if i + 1 in PHASES and best != i + 1:
                    raise ValueError(f"Entry anchor changed at {key}: {scores}")
                phase_map.append(best)
                match = [best, *(f"{x:.6f}" for x in scores.values())]
            writer.writerow([clip, i, loop, fps, key, label, int(key == "a030"),
                             src.relative_to(ROOT).as_posix(), dest.relative_to(ROOT).as_posix(),
                             digest, *match])
    files[ASSETS / "clips.txt"] = "".join(clips).encode("utf8")
    files[ASSETS / "phase_map.json"] = (json.dumps(phase_map) + "\n").encode("utf8")
    files[REPORT] = table.getvalue().encode("utf8")
    for path, content in files.items():
        if path.exists() and path.read_bytes() != content:
            raise FileExistsError(f"Refusing to replace different contents at {path}")
    for path, content in files.items():
        if not path.exists():
            path.parent.mkdir(parents=True, exist_ok=True)
            with path.open("xb") as f:
                f.write(content)
        if path.read_bytes() != content:
            raise IOError(f"Verification failed at {path}")
    print(f"Verified {len(refs)} PNGs, {len(CLIPS)} clips, entry matches",
          {p: phase_map.count(p) for p in PHASES})


if __name__ == "__main__":
    stage()
