"""Visualize the green marker using the original camera calibration."""

from tracking import GREEN, main


if __name__ == "__main__":
    main(default_file="sample.MP4", default_pivot=(983, 900), bounds=GREEN, measure=False)
