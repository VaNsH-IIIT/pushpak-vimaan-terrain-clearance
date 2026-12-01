"""Compare the two horizontal-position methods from their ArduCopter SITL batches.

    python -m tools.compare_methods > reports/method_comparison.md

- no mocap (ArUco markers give the position): reports/nomocap/summary.jsonl on the ardupilot-migration branch,
  read with `git show` (the branch does not need to be checked out)
- mocap: reports/mocap/summary.jsonl on this branch
Same flights for both (sitl/verify_*.sh: 2 courses x 20/15/10 cm x 2 seeds), same clearance pipeline (ArUco).
Also counts each method's own code and parameter changes since the shared base commit (git), and draws
reports/method_comparison.png.
"""
from __future__ import annotations

import argparse
import json
import math
import subprocess
from pathlib import Path

import numpy as np

from tools.method_report import aggregate

ROOT = Path(__file__).resolve().parent.parent
BASE = "b74751e"          # shared base: ArUco clearance, Pi 4, external-navigation plumbing
METHODS = {
    "no mocap (markers)": dict(branch="ardupilot-migration", path="reports/nomocap/summary.jsonl",
                               stress="reports/stress_nomocap/summary.jsonl",
                               code=["flight/marker_position.py", "flight/tfluna.py", "config/markers_course.yaml"],
                               params="ardupilot/params_sitl_extnav.parm"),
    "mocap": dict(branch="mocap_exp", path="reports/mocap/summary.jsonl", stress="reports/stress_mocap/summary.jsonl",
                  code=["flight/mocap.py", "config/mocap.yaml"],
                  params="ardupilot/params_sitl_mocap.parm"),
}


def git(*args) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def load_runs(branch: str, path: str) -> list[dict]:
    p = ROOT / path
    text = p.read_text() if p.exists() and git("rev-parse", "--abbrev-ref", "HEAD").strip() == branch \
        else git("show", f"{branch}:{path}")
    return [json.loads(line) for line in text.splitlines() if line.strip()]


def code_lines(branch: str, files: list[str]) -> int:
    """Non-blank, non-comment lines of the method's own files on its branch."""
    n = 0
    for f in files:
        for line in git("show", f"{branch}:{f}").splitlines():
            s = line.strip()
            if s and not s.startswith("#") and not s.startswith('"""'):
                n += 1
    return n


def n_params(branch: str, f: str) -> int:
    return sum(1 for line in git("show", f"{branch}:{f}").splitlines() if line.strip() and not line.startswith("#"))


def mean(runs, k):
    v = [r[k] for r in runs if k in r and isinstance(r[k], (int, float)) and math.isfinite(r[k])]
    return float(np.mean(v)) if v else math.nan


def worst(runs, k, fn=max):
    v = [r[k] for r in runs if k in r and isinstance(r[k], (int, float)) and math.isfinite(r[k])]
    return float(fn(v)) if v else math.nan


ROWS = [  # label, function(runs, agg) -> value, unit/format
    ("Flights finished + landed", lambda r, a: f"{a['done']}/{a['flights']}"),
    ("Flights below the failsafe floor", lambda r, a: f"{a['below_floor']}"),
    ("Clearance RMSE vs setpoint, mean", lambda r, a: f"{mean(r, 'clearance_rmse_m') * 100:.1f} cm"),
    ("Lowest true clearance (10 cm mode)", lambda r, a: f"{worst([x for x in r if x.get('mode') == '10cm'], 'min_true_clearance_m', min) * 100:.1f} cm"),
    ("Vision clearance error RMS, mean", lambda r, a: f"{mean(r, 'vision_err_rms_m') * 1000:.1f} mm"),
    ("Vision optimistic error p99, mean", lambda r, a: f"{mean(r, 'vision_optimistic_p99_m') * 1000:.1f} mm"),
    ("Horizontal position error RMS, mean", lambda r, a: f"{mean(r, 'pos_err_rms_m') * 1000:.1f} mm"),
    ("Horizontal position error, worst", lambda r, a: f"{worst(r, 'pos_err_max_m') * 1000:.1f} mm"),
    ("Cross-track drift, worst", lambda r, a: f"{worst(r, 'cross_track_max_m') * 1000:.1f} mm"),
    ("Vision-lost hovers (all flights)", lambda r, a: f"{a['vision_lost_events']}"),
]


def plot(results: dict, out: Path):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    modes = ["20cm", "15cm", "10cm"]
    names = list(results)
    colors = ["#d1495b", "#2a9d8f"]
    fig, axs = plt.subplots(1, 3, figsize=(12, 3.6))
    for ax, (k, title, scale, unit) in zip(axs, [("clearance_rmse_m", "Clearance RMSE vs setpoint", 100, "cm"),
                                                ("pos_err_rms_m", "Horizontal position error (RMS)", 1000, "mm"),
                                                ("min_true_clearance_m", "Lowest true clearance", 100, "cm")]):
        w = 0.38
        for i, n in enumerate(names):
            runs = results[n]
            fn = min if k == "min_true_clearance_m" else None
            vals = [(worst([r for r in runs if r.get("mode") == m], k, fn) if fn else
                     mean([r for r in runs if r.get("mode") == m], k)) * scale for m in modes]
            ax.bar(np.arange(3) + (i - 0.5) * w, vals, w, label=n, color=colors[i])
        if k == "min_true_clearance_m":
            for j, f in enumerate([10, 7.5, 5]):
                ax.plot([j - 0.45, j + 0.45], [f, f], color="0.3", ls=":", lw=1)
        ax.set_xticks(range(3), modes)
        ax.set_title(title, fontsize=10)
        ax.set_ylabel(unit)
    axs[0].legend(fontsize=8)
    fig.tight_layout()
    fig.savefig(out, dpi=120)
    plt.close(fig)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--png", default=str(ROOT / "reports" / "method_comparison.png"))
    a = ap.parse_args(argv)
    results = {n: load_runs(m["branch"], m["path"]) for n, m in METHODS.items()}
    aggs = {n: aggregate(r) for n, r in results.items()}
    names = list(results)
    print("# Position methods compared: no mocap (ArUco markers) vs mocap\n")
    print("ArduCopter 4.7.3 SITL, GPS and optical flow off, same 12 flights per method (2 courses x 20/15/10 cm x 2 "
          "seeds), same ArUco clearance pipeline (one OV9281, 45 deg portrait, latency 50 ms, 0.3 px noise, 2 % misses). "
          "Only the source of the drone's own position differs. Simulated mocap = true pose + 1 mm / 0.2 deg noise, "
          "10 ms, 50 Hz.\n")
    print("| | " + " | ".join(names) + " |")
    print("|---|" + "---|" * len(names))
    for label, f in ROWS:
        print(f"| {label} | " + " | ".join(f(results[n], aggs[n]) for n in names) + " |")
    tf = aggs[names[0]].get("tfluna_valid_fraction")
    if tf is not None:
        print(f"| TF-Luna (logged only) valid / RMS | {tf * 100:.0f} % / "
              f"{aggs[names[0]].get('tfluna_err_rms_m', math.nan) * 1000:.0f} mm | not used (IR confuses mocap) |")
    eff = {n: (code_lines(m["branch"], m["code"]), n_params(m["branch"], m["params"])) for n, m in METHODS.items()}
    print("| Method-specific code (lines, excl. tests) | " + " | ".join(f"{eff[n][0]}" for n in names) + " |")
    print("| Method-specific SITL parameters | " + " | ".join(f"{eff[n][1]}" for n in names) + " |")
    print("\n## Per mode\n")
    print("| mode | metric | " + " | ".join(names) + " |")
    print("|---|---|" + "---|" * len(names))
    for mode in ("20cm", "15cm", "10cm"):
        for k, lab, scale, unit in [("clearance_rmse_m", "clearance RMSE", 100, "cm"),
                                    ("min_true_clearance_m", "lowest true clearance", 100, "cm"),
                                    ("pos_err_rms_m", "position RMS", 1000, "mm")]:
            cells = []
            for n in names:
                v = aggs[n]["per_mode"].get(mode, {}).get(k, math.nan)
                cells.append(f"{v * scale:.1f} {unit}")
            print(f"| {mode} | {lab} | " + " | ".join(cells) + " |")
    plot(results, Path(a.png))
    print(f"\n![comparison]({Path(a.png).name})")
    stress_section(names)


SCENARIOS = [("harsh_camera", "Harsh camera: 1 px noise, 20 % missed detections, 100 ms delay"),
             ("no_markers_gap", "No readable markers 2.3-2.7 m (floor before the 15 cm box)"),
             ("no_markers_box", "No readable markers 3.7-4.0 m (most of the 20 cm box top)"),
             ("no_markers_long", "No readable markers for 1 m (2.2-3.2 m): longer than the camera sees")]


def stress_section(names):
    try:
        st = {n: load_runs(METHODS[n]["branch"], METHODS[n]["stress"]) for n in names}
    except subprocess.CalledProcessError:
        return
    print("\n## Stress tests (10 cm mode, full course, 2 seeds each)\n")
    print("| scenario | metric | " + " | ".join(names) + " |")
    print("|---|---|" + "---|" * len(names))
    for key, title in SCENARIOS:
        rs = {n: [r for r in st[n] if r.get("label") == key] for n in names}
        rows = [("landed + disarmed safely", lambda r: f"{sum(x.get('result') == 'DONE' for x in r)}/{len(r)}"),
                ("lowest true clearance", lambda r: f"{worst(r, 'min_true_clearance_m', min) * 100:.1f} cm"),
                ("course flown (end at 6.2 m)", lambda r: f"{worst(r, 'x_reached_m', min):.2f} m"),
                ("position error, worst", lambda r: f"{worst(r, 'pos_err_max_m') * 1000:.0f} mm"),
                ("cross-track drift, worst", lambda r: f"{worst(r, 'cross_track_max_m') * 1000:.0f} mm"),
                ("vision-lost hovers / landed for it", lambda r: f"{sum(x.get('vision_lost_events', 0) for x in r)} / "
                                                                f"{sum(bool(x.get('landed_vision_lost')) for x in r)}")]
        if key == "no_markers_long":
            rows += [("drift while hovering + landing blind, worst",
                      lambda r: f"{worst(r, 'lost_drift_max_m') * 1000:.0f} mm"),
                     ("position-estimate error while blind, worst",
                      lambda r: f"{worst(r, 'lost_pos_err_max_m') * 1000:.0f} mm")]
        for i, (lab, f) in enumerate(rows):
            print(f"| {title if i == 0 else ''} | {lab} | " + " | ".join(f(rs[n]) for n in names) + " |")


if __name__ == "__main__":
    main()
