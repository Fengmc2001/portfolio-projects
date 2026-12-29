# 1点の影響と区間推定 / One influential observation and a coverage experiment

[解析コード / R script](multiple_regression_outliers.R) · [演習ノート（日本語）](https://fengmc2001.github.io/blog/multiple-linear-regression-analysis/)

## 日本語

`alr4` の `BGSgirls` データで、9歳時の体重と18歳時の身長から18歳時の体重を説明する回帰式を当てはめました。診断図で目についた134番を含む場合と外した場合を比べ、1点で当てはまりがどれだけ変わるかを調べます。除外の妥当性はこの比較だけでは判断できません。

後半は別のシミュレーションです。第1説明変数の係数を2とし、毎回100件のデータを生成しました。乱数シード44で、95%信頼区間が2を含んだのは10,000回中9,513回でした。

## English

I fitted a model for weight at age 18 using weight at nine and height at 18 in the `BGSgirls` data from `alr4`. I refitted it without observation 134 to check how much one point affected the fit. That comparison alone cannot establish whether the observation should be excluded.

A separate simulation generated 100 observations per run with a true slope of 2 for the first predictor. With seed 44, the nominal 95% interval covered 2 in 9,513 of 10,000 runs.

```sh
Rscript --vanilla multiple_regression_outliers.R
```
