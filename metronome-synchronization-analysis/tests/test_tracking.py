from pathlib import Path
import math
import sys
import tempfile
import unittest

import cv2
import numpy as np

SRC = Path(__file__).resolve().parents[1] / "src"
sys.path.insert(0, str(SRC))

from tracking import angle, synthetic_frames, tempo, read_video
from kadai6 import calc_angle


class TrackingTests(unittest.TestCase):
    def test_three_tempos_and_short_gaps(self):
        for expected in (60, 90, 120):
            with self.subTest(bpm=expected):
                samples = [angle(frame, pivot) for frame, pivot in synthetic_frames(expected)]
                self.assertTrue(np.all(np.isfinite(samples)))
                samples[7:9] = [math.nan, math.nan]
                estimated, peaks = tempo(samples, 60)
                self.assertAlmostEqual(estimated, expected, places=2)
                self.assertEqual(len(peaks), expected // 15)

    def test_missing_detection_and_pivot(self):
        blank = np.zeros((150, 150, 3), dtype=np.uint8)
        self.assertTrue(math.isnan(angle(blank, (50, 100))))
        self.assertIsNone(calc_angle(None, (50, 100), 150))
        self.assertIsNone(calc_angle((50, 100), (50, 100), 150))
        self.assertAlmostEqual(calc_angle((40, 90), (50, 100), 150), -45)

    def test_rate_and_missing_data(self):
        for series, fps in [([11, 15, 12], 0), ([0, 15, 0], 60), ([math.nan] * 20, 60),
                            ([1, 12, 8, math.nan, math.nan, math.nan, 7, 16, 8], 30)]:
            with self.assertRaises(ValueError):
                tempo(series, fps)

    def test_encoded_marker(self):
        with tempfile.TemporaryDirectory() as root:
            source = Path(root) / "marker.avi"
            writer = cv2.VideoWriter(str(source), cv2.VideoWriter_fourcc(*"MJPG"), 30, (256, 220))
            self.assertTrue(writer.isOpened())
            try:
                for frame, pivot in synthetic_frames(90, fps=30):
                    writer.write(frame)
            finally:
                writer.release()
            values, fps = read_video(source, pivot, ((155, 60, 60), (179, 225, 225)))
            self.assertEqual(len(values), 240)
            self.assertAlmostEqual(tempo(values, fps)[0], 90, delta=1)


if __name__ == "__main__":
    unittest.main()
