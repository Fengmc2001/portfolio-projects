# 模擬臨床試験で2回の測定を照合する / Matching two visits in a simulated trial

[解析コード / Main script](kadai67.R) · [演習ノート（日本語）](https://fengmc2001.github.io/blog/simulated-clinical-trial-cards/)

## 日本語

予備演習は各群5件で、変化量の平均は0と1でした。別に、群間差8、標準偏差13を仮定して検出力を80%に設定すると、必要数は切り上げて各群43件になります。

本演習では2群で同じ番号を使っているため、IDだけで結合すると別の人の測定値まで対応してしまいます。群とIDの組がどちらの表でも一意か、開始時の全員に追跡測定があるかを確認してから、開始時の表に追跡値を結合しました。

開始時は各群43件で計86件、追跡時は200件です。追跡時にしかない114件は別に数え、開始時からの変化量を計算する対象から外しました。すべて演習用の模擬データです。

## English

The pilot has five records per group and mean changes of 0 and 1. For a separate planning exercise, I assumed a difference of 8 and a standard deviation of 13. At 80% power and a two-sided 5% significance level this calls for 43 records per group after rounding up.

Both groups reuse the same IDs. Joining on ID alone can pair a baseline measurement with somebody else's follow-up. I check that the pair `(group, id)` uniquely identifies a row in each file and that every baseline record has a match.

The baseline cohort has 43 records in each group. Of the 200 follow-up records, 114 have no baseline counterpart. The script counts them separately and estimates changes for the 86 matched records. All data in this exercise are simulated.

```sh
Rscript --vanilla 'cards[7].R'
Rscript --vanilla kadai67.R
```

[パッケージと一括検証 / Dependencies and checks](../README.en.md#run-the-examples)
