# Five undergraduate projects in measurement and data analysis

[日本語](README.md) · English · [中文简介](README.md#中文简介) · [Portfolio](https://fengmc2001.github.io/)

These come from my undergraduate courses. We filmed the metronomes as a group. The analysis and the other four projects are my own work. The ability-estimation and metronome projects each have a small example you can run without the original quiz or our footage.

## [Same score, different ability estimates](https://fengmc2001.github.io/portfolio-projects/?lang=en)

A gets the first two items right and B gets the last two right. Select **Equal** and their posterior distributions coincide. If you raise the discrimination of the last two items, the two curves separate.

[![Response patterns and posterior distributions](examples/irt-en.png)](https://fengmc2001.github.io/portfolio-projects/?lang=en)

The [original quiz](irt-adaptive-testing-demo/) updates the estimate after each scored response, but it always asks the items in the same order. The new experiment runs the [same two-parameter logistic model](irt-adaptive-testing-demo/src/1_functions.js) with fictional response patterns and lets you vary one parameter.

## [Measure tempo from video](metronome-synchronization-analysis/)

I track a colored marker, compute its angle relative to a pivot and find positive peaks. A complete swing covers two beats, so a period of T seconds corresponds to 120 / T beats per minute.

![Six peaks measured from a synthetic 90 BPM input](examples/tempo.png)

For the synthetic trace above, the program measured 90.00 BPM from six peaks in 480 frames at 60 fps. The [original exercise with camera footage](https://fengmc2001.github.io/blog/synchronization-analysis/) is documented in Japanese.

## Three analyses in R

| Topic | What I checked |
| --- | --- |
| [Survival estimates that drop censored observations](kaplan-meier-survival-estimation/) | I compared Kaplan–Meier estimates with an event-only analysis on simulated exponential survival times. |
| [Coverage of a regression confidence interval](multiple-linear-regression-analysis/) | In a simulation with seed 44, 9,513 of 10,000 nominal 95% intervals covered the true slope. |
| [Linking two visits in a simulated trial](simulated-rct-baseline-analysis/) | The same IDs appear in both groups, so I matched by group and ID, which keeps the original 43 baseline observations in each arm. |

## Run the examples

```sh
node --test tools/check_irt.cjs
node tools/build_demo.cjs
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist/demo
```

[Open the local demo](http://127.0.0.1:8080/?lang=en). Stop the server before using the same terminal for the other exercises. Use a virtual environment for Python.

```sh
python3 -m pip install -r metronome-synchronization-analysis/requirements.txt
python3 metronome-synchronization-analysis/src/kadai4.py --synthetic 90
python3 -m unittest discover -s metronome-synchronization-analysis/tests
Rscript --vanilla tools/check_analysis.R
```

The R scripts require `survival`, `alr4`, `dplyr`, `psych` and `ggplot2`. GitHub Actions checks the JavaScript and Python examples. I reran the R scripts locally.
