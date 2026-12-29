# 大学の演習5つ：項目反応理論、映像解析、R による統計

日本語 · [English](README.en.md) · [中文简介](#中文简介) · [個人サイト](https://fengmc2001.github.io/ja/)

大学の授業で取り組んだ5つの演習です。項目反応理論のデモはブラウザで試せます。メトロノームの撮影は班で行い、解析とほかの4つは個人で取り組みました。

## [正答数が同じでも、能力の推定値は同じとは限らない](https://fengmc2001.github.io/portfolio-projects/)

4問のうち、A は前半、B は後半の2問に正解します。「同じにする」を選ぶと、2人の推定値は一致します。後半の識別力を上げると、2人の値が離れていきます。

[![同じ得点の回答パターンと能力値の事後分布](examples/irt.png)](https://fengmc2001.github.io/portfolio-projects/)

[元の試作版](irt-adaptive-testing-demo/)は決まった順に出題し、回答のたびに推定値を更新します。上のデモも同じ [2PL モデル](irt-adaptive-testing-demo/src/1_functions.js)を使い、問題のパラメータを変えたときの違いを可視化しています。出題順の自動最適化は実装していません。

## [映像からメトロノームのテンポを測る](metronome-synchronization-analysis/)

マーカーの色を抽出し、重心と支点から振り子の角度を求めます。同じ向きのピークから次のピークまでに2拍進むので、周期が T 秒ならテンポは120 / T BPM です。

![90 BPM の合成入力から得た角度と6つのピーク](examples/tempo.png)

図は、90 BPM で振れる映像を合成し、角度を測った結果です。60 fps の480フレームで6個の正のピークを検出し、90.00 BPM と推定しました。[撮影映像を使った元の演習](https://fengmc2001.github.io/blog/synchronization-analysis/)も公開しています。

## R を使った3つの演習

| 調べたこと | 結果と方法 |
| --- | --- |
| [打ち切り例を除いたときの生存曲線](kaplan-meier-survival-estimation/) | 指数分布から作った標本で、打ち切りを考慮した Kaplan–Meier 推定と、イベントのあった例だけの推定を比べました。 |
| [重回帰の信頼区間が真値を含む割合](multiple-linear-regression-analysis/) | 回帰診断とは別にシミュレーションを行いました（乱数シード44）。10,000回中9,513回で、95%信頼区間が真値を含みました。 |
| [模擬臨床試験の2回の測定を対応させるキー](simulated-rct-baseline-analysis/) | 2つの群で同じ番号が使われているため、群と ID の組で照合しました。対象は開始時の各群43件です。 |

## 実行と検証

```sh
node --test tools/check_irt.cjs
node tools/build_demo.cjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/demo
```

[ローカルデモ](http://127.0.0.1:8080/)を確認したら、サーバーを止めてください。ほかの演習は次のコマンドで試せます。Python は仮想環境で実行してください。

```sh
python3 -m pip install -r metronome-synchronization-analysis/requirements.txt
python3 metronome-synchronization-analysis/src/kadai4.py --synthetic 90
python3 -m unittest discover -s metronome-synchronization-analysis/tests
Rscript --vanilla tools/check_analysis.R
```

R の実行には `survival`、`alr4`、`dplyr`、`psych`、`ggplot2` が必要です。GitHub Actions で検証しているのは JavaScript と Python です。R の解析は手元で再実行しました。

## 中文简介

大学课程里的五个练习：

- 可以在浏览器里操作的项目反应理论（IRT）演示：两个人都答对两题，改变题目的区分度后，能力估计值会分开。
- 用 OpenCV 追踪视频里的颜色标记，测出节拍器的速度。拍摄是小组一起做的，分析由我完成。
- 三个 R 练习：生存曲线与删失、多元回归的置信区间、模拟临床试验数据的匹配。
