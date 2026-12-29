# 打ち切りと生存曲線 / Censoring and survival curves

[解析コード / R script](kadai4.R) · [演習ノート（日本語）](https://fengmc2001.github.io/blog/kaplan-meier-survival-analysis/)

## 日本語

5人の例で、4か月目にはイベントと打ち切りが1件ずつあります。その直前に観察していたのは4人です。したがって4か月時点の生存率は 3/4 で、5か月、7か月ではそれぞれ 3/8、0 になります。

次に、指数分布から100人分の時間を生成し、打ち切りを考慮した推定とイベントが起きた例だけの推定を、既知の生存曲線と比べます。最後に [2群の小さな例](example_data.csv) と `survival` パッケージの `veteran` データでログランク検定を行います。

## English

In the five-person example, one event and one censoring time coincide at month four. Four people are at risk just before that point. The Kaplan–Meier estimate therefore drops to 3/4, then to 3/8 at month five and zero at month seven.

I then simulated 100 exponential event times. The graph compares the known curve with two estimates, one using all the observed follow-up and one keeping only records with an event. The last section runs log-rank tests on a small CSV and the `veteran` data from the R package `survival`.

```sh
Rscript --vanilla kadai4.R
```
