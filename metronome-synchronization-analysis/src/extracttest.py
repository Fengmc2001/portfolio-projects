"""Save every fifth frame, up to ten frames, in a new directory for inspection."""
import argparse
from pathlib import Path

import cv2


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("video", nargs="?", default="sample.MP4")
    parser.add_argument("--output", type=Path, default=Path("frames"))
    args = parser.parse_args()
    cap = cv2.VideoCapture(args.video)
    try:
        if not cap.isOpened():
            parser.error("Cannot open the input video")
        args.output.mkdir(parents=True, exist_ok=False)
        for i in range(1, 51):
            ok, frame = cap.read()
            if not ok:
                break
            if i % 5 == 0:
                path = args.output / f"frame-{i:03d}.jpg"
                if not cv2.imwrite(str(path), frame):
                    raise OSError(f"Could not save {path}")
                print(path)
    finally:
        cap.release()


if __name__ == "__main__":
    main()
