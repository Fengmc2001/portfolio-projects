"""Marker tracking on real frames and a known-tempo synthetic fixture."""

from __future__ import annotations

from argparse import ArgumentParser
import math
from pathlib import Path

import cv2
import numpy as np
from scipy.signal import find_peaks


RED = ((160, 80, 90), (179, 180, 190))
GREEN = ((30, 70, 40), (80, 230, 230))


def angle(frame, pivot, bounds=RED):
    """Return the signed angle from vertical in degrees, or NaN when unavailable."""
    mask = cv2.inRange(cv2.cvtColor(frame, cv2.COLOR_BGR2HSV), *bounds)
    mask = cv2.medianBlur(mask, 11)
    m = cv2.moments(mask, binaryImage=True)
    if not m["m00"]:
        return math.nan
    dx = m["m10"] / m["m00"] - pivot[0]
    dy = pivot[1] - m["m01"] / m["m00"]
    if math.hypot(dx, dy) < 1:
        return math.nan
    return math.degrees(math.atan2(dx, dy))


def tempo(values, fps, max_gap=2):
    """Preserve the original frame indices and interpolate only brief internal gaps."""
    if not math.isfinite(fps) or fps <= 0:
        raise ValueError("The frame rate must be positive")
    y = np.array(values, dtype=float, copy=True)
    if y.ndim != 1:
        raise ValueError("Expected one angle per frame")
    good = np.flatnonzero(np.isfinite(y))
    if len(good) < 3:
        raise ValueError("Too few valid marker detections")
    if np.any(np.diff(good) > max_gap + 1):
        raise ValueError("Marker absent too long for a reliable period")
    index = np.arange(good[0], good[-1] + 1)
    filled = np.interp(index, good, y[good])
    local_peaks, _ = find_peaks(filled, height=10, prominence=5)
    if len(local_peaks) < 2:
        raise ValueError("At least two positive peaks are needed")
    peaks = index[local_peaks]
    period = float(np.mean(np.diff(peaks))) / fps
    return 120.0 / period, peaks


def synthetic_frames(bpm, fps=60, seconds=8):
    """A moving dot with a known angular period. No camera footage required."""
    if not math.isfinite(bpm) or not 30 <= bpm <= 240:
        raise ValueError("Use a synthetic tempo between 30 and 240 BPM")
    pivot = (128, 196)
    color = cv2.cvtColor(np.uint8([[[170, 140, 160]]]), cv2.COLOR_HSV2BGR)[0, 0]
    for i in range(int(fps * seconds)):
        phase = 2 * math.pi * i / fps * bpm / 120
        theta = math.radians(27 * math.sin(phase))
        center = (round(pivot[0] + 142 * math.sin(theta)), round(pivot[1] - 142 * math.cos(theta)))
        frame = np.zeros((220, 256, 3), dtype=np.uint8)
        cv2.circle(frame, center, 10, tuple(map(int, color)), -1)
        yield frame, pivot


def read_video(path, pivot, bounds):
    capture = cv2.VideoCapture(str(path))
    try:
        if not capture.isOpened():
            raise OSError(f"Cannot open {path}")
        fps = capture.get(cv2.CAP_PROP_FPS)
        values = []
        while True:
            ok, frame = capture.read()
            if not ok:
                break
            values.append(angle(frame, pivot, bounds))
        return np.array(values), fps
    finally:
        capture.release()


def main(*, default_file="single.mp4", default_pivot=(1031, 741), bounds=RED, measure=True):
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("video", nargs="?", type=Path, default=Path(default_file))
    parser.add_argument("--pivot", nargs=2, type=int, default=default_pivot, metavar=("X", "Y"))
    if measure:
        parser.add_argument("--synthetic", type=float, metavar="BPM")
    parser.add_argument("--plot", type=Path, help="New path for the angle plot")
    args = parser.parse_args()
    if measure and args.synthetic is not None:
        fps = 60
        samples = [angle(frame, pivot) for frame, pivot in synthetic_frames(args.synthetic, fps)]
        values = np.array(samples)
        print(f"Synthetic input: {args.synthetic:g} BPM")
    else:
        values, fps = read_video(args.video, args.pivot, bounds)
    if not len(values) or fps <= 0 or not math.isfinite(fps) or not np.any(np.isfinite(values)):
        parser.error("No usable frames. Check the input, frame rate and marker color.")
    peaks = np.array([], dtype=int)
    print(f"Valid frames: {np.isfinite(values).sum()}/{len(values)}")
    if measure:
        bpm, peaks = tempo(values, fps)
        print(f"Positive peaks: {len(peaks)} / Estimated BPM: {bpm:.2f}")
    if args.plot or not measure:
        import matplotlib.pyplot as plt

        t = np.arange(len(values)) / fps
        plt.figure(figsize=(10, 4))
        plt.plot(t, values, label="Angle")
        if len(peaks):
            plt.plot(t[peaks], values[peaks], "o", label="Positive peaks")
        plt.xlabel("Time (s)")
        plt.ylabel("Angle (degrees)")
        plt.grid(alpha=0.25)
        plt.legend()
        plt.tight_layout()
        if args.plot:
            if args.plot.exists():
                parser.error("Choose a new file for the plot")
            plt.savefig(args.plot)
        else:
            plt.show()


if __name__ == "__main__":
    main()
