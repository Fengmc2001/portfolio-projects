# 映像からテンポを測る / Measuring tempo from video

[日本語の実験記録](https://fengmc2001.github.io/blog/synchronization-analysis/) · [English overview](../README.en.md) · [Source](src/tracking.py)

## 日本語

針先の色マーカーを HSV で抽出し、重心と支点から角度を計算します。正のピーク2つの間が1周期、つまり2拍です。元の映像は不要です。下の例では既知の速度で動くマーカーを作り、同じ画像処理を通します。

## English

I locate the marker in HSV space and measure the angle from its centroid to a fixed pivot. The interval between positive peaks covers two beats. The example below generates a moving dot at a known tempo and passes its frames through the same detector.

```sh
python3 -m pip install -r requirements.txt
python3 src/kadai4.py --synthetic 90 --plot tempo.png
python3 -m unittest discover -s tests -v
```

![Synthetic marker angle and positive peaks](../examples/tempo.png)

## 撮影映像を使う / With your own recordings

```sh
python3 src/kadai4.py single.mp4 --pivot 1031 741 --plot single.png
python3 src/kadai6.py pair.mp4 --start-frame 0 --seconds 5 --output pair-angles.mp4
python3 src/extracttest.py single.mp4 --output frames
```

支点は画面左上を原点としたピクセル座標です。撮影条件に合わせて [色の範囲](src/tracking.py)や [2台と板の支点](src/kadai6.py)を調整してください。単体では途中の欠測を2フレームまで補間し、長い欠測はエラーとして報告します。2台の例では角度を表示します。同期の判定は観察者に委ねています。

Pivot coordinates are pixels from the top left. Adjust the color thresholds and the two-device calibration for your recording. Single-device tracking interpolates up to two missing frames inside a trace and rejects longer gaps. The two-device script overlays angles for visual inspection. It does not classify synchronization automatically. The original videos are excluded.
