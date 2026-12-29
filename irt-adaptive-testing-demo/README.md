# 解答パターンから能力値を推定する / Estimating ability from response patterns

[分布を比べる](https://fengmc2001.github.io/portfolio-projects/) · [Try the comparison in English](https://fengmc2001.github.io/portfolio-projects/?lang=en) · [実装ノート](PROJECT_NOTE_JA.md)

## 日本語

5問の英語テストを作りました。正解数が同じでも、どの問題に正解したかで推定値が変わります。上のデモでは、問題の難しさをそろえ、後半2問の識別力だけを変えられます。

テスト本体は出題順が固定です。回答するたびに、能力値 θ を −3 から 3 まで 0.1 刻みで調べ、事後確率が最大になる値を求めます。「わからない」を選んだ問題は推定から外します。前の問題に戻ると、その解答の直前まで履歴も戻ります。最後の自信度アンケートは採点しません。

## English

I built a five-question English quiz to see how much the response pattern matters when two people get the same score. In the linked experiment, the difficulty stays fixed. Change the discrimination of the last two items and watch the peaks move.

The quiz serves questions in a fixed order. After each scored response, it finds the posterior mode on a grid from −3 to 3 in steps of 0.1. Skipping an item leaves the estimate unchanged. Going back restores the earlier responses and estimate. The confidence survey at the end has no effect on the score.

## モデル / Model

```math
P_i(\theta) = \frac{1}{1+\exp(-1.7\,a_i(\theta-b_i))}
```

[推定コード / Model](src/1_functions.js) · [画面と履歴 / Quiz state](src/3_functions.js) · [問題とパラメータ / Items](src/2_itemBank.json)

`a` は識別力、`b` は困難度です。標準正規分布を事前分布に使い、尤度を対数で計算しています。

`a` controls discrimination and `b` sets difficulty. I use a standard normal prior and compute the likelihood on a log scale. The item parameters are for demonstration.

## テストを動かす / Run the quiz

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory src
```

[ブラウザで開く / Open locally](http://127.0.0.1:8000/) · [数値テスト / Numerical checks](../tools/check_irt.cjs)

各演習は個人の学習記録として掲載しています。 / This exercise is part of my academic portfolio.
