# 映像とデータから何が分かるか

日本語 · [English](README.en.md) · [個人サイト](https://fengmc2001.github.io/ja/)

大学で取り組んだ5つの演習をまとめました。ブラウザで試せる項目反応理論のデモと、映像からテンポを測る OpenCV のコードを先に紹介します。

## [同じ2問正解でも、推定値は同じ？](https://fengmc2001.github.io/portfolio-projects/)

4問のうち、A は前半、B は後半の2問に正解します。「同じにする」を選ぶと、2人の推定値は一致します。後半の識別力を変えるとどちらが高くなるでしょうか。

[![同じ得点の回答パターンと能力値の事後分布](examples/irt.png)](https://fengmc2001.github.io/portfolio-projects/)

[原型のテスト](irt-adaptive-testing-demo/)は決まった順に出題し、回答のたびに推定値を更新します。上のデモも同じ [2PL モデル](irt-adaptive-testing-demo/src/1_functions.js)を使い、問題のパラメータを変えたときの違いを可視化しています。出題順の自動最適化は実装していません。

## [映像からメトロノームのテンポを測る](metronome-synchronization-analysis/)

マーカーの色を抽出し、重心と支点から針の角度を求めます。同じ向きのピークから次のピークまでに2拍進むので、周期が T 秒ならテンポは 120 / T BPM です。

![90 BPM の合成入力から得た角度と6つのピーク](examples/tempo.png)

図は合成した90 BPM の入力です。60 fps の480フレームで6個の正のピークを検出し、90.00 BPM と推定しました。[撮影映像を使った元の演習](https://fengmc2001.github.io/blog/synchronization-analysis/)も公開しています。

## R を使った3つの演習

| 問い | 分析で確認したこと |
| --- | --- |
| [右打ち切りを除くと、生存曲線はどう変わるか](kaplan-meier-survival-estimation/) | 指数分布から作った標本で、打ち切りを扱う Kaplan–Meier 推定と、イベントのあった例だけの推定を比べます。 |
| [重回帰の信頼区間はどの程度真値を含むか](multiple-linear-regression-analysis/) | 回帰診断と独立したシミュレーションを行いました。乱数シード44で、10,000回中9,513回、区間に真値が入りました。 |
| [模擬試験の前後をどのキーで結合するか](simulated-rct-baseline-analysis/) | 群によって同じ番号が使われているため、群と ID の組で照合します。開始時の各群43件を対象にしました。 |

## 実行と検証

```sh
node --test tools/check_irt.cjs
node tools/build_demo.cjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/demo
```

[ローカルデモ](http://127.0.0.1:8080/)を確認したらサーバーを停止し、別の演習を試せます。Python は仮想環境で実行してください。

```sh
python3 -m pip install -r metronome-synchronization-analysis/requirements.txt
python3 metronome-synchronization-analysis/src/kadai4.py --synthetic 90
python3 -m unittest discover -s metronome-synchronization-analysis/tests
Rscript --vanilla tools/check_analysis.R
```

R の実行には `survival`、`alr4`、`dplyr`、`psych`、`ggplot2` が必要です。GitHub Actions は JavaScript と Python を検証し、R の解析は手元で再実行しました。
