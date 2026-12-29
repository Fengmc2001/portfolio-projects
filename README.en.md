# Five studies in measurement and data analysis

[日本語](README.md) · English · [Portfolio](https://fengmc2001.github.io/)

These are five projects from my undergraduate work. Two have small experiments you can run without the original recordings or quiz.

## [Two correct answers each. The same estimate?](https://fengmc2001.github.io/portfolio-projects/?lang=en)

A gets the first two items right and B gets the last two right. Select **Equal** to make their posterior distributions coincide. What happens when you raise the discrimination of the last two items?

[![Response patterns and posterior distributions](examples/irt-en.png)](https://fengmc2001.github.io/portfolio-projects/?lang=en)

The [original quiz](irt-adaptive-testing-demo/) updates the estimate after each scored response. It presents items in a fixed order. The new experiment runs the [same two-parameter logistic model](irt-adaptive-testing-demo/src/1_functions.js) with fictional response patterns and lets you vary one parameter.

## [Measure tempo from video](metronome-synchronization-analysis/)

I track a colored marker, compute its angle relative to a pivot and find positive peaks. A complete swing covers two beats, so a period of T seconds corresponds to 120 / T beats per minute.

![Six peaks measured from a synthetic 90 BPM input](examples/tempo.png)

For the synthetic trace above, the program measured 90.00 BPM from six peaks in 480 frames at 60 fps. The [original exercise with camera footage](https://fengmc2001.github.io/blog/synchronization-analysis/) is documented in Japanese.

## Three analyses in R

| Question | What I checked |
| --- | --- |
| [What happens if we drop censored observations?](kaplan-meier-survival-estimation/) | Compare Kaplan–Meier estimates with an event-only analysis on simulated exponential survival times. |
| [How often does the regression interval cover the true coefficient?](multiple-linear-regression-analysis/) | A simulation separate from the outlier analysis covered the true slope in 9,513 of 10,000 runs with seed 44. |
| [Which keys link two visits in the simulated trial?](simulated-rct-baseline-analysis/) | IDs recur across groups. Matching by group and ID preserves the original 43 baseline observations in each arm. |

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
