# Run all four exercises from a temporary directory. No installation or data download.
file_arg <- grep("^--file=", commandArgs(FALSE), value = TRUE)[1]
root <- dirname(dirname(normalizePath(sub("^--file=", "", file_arg))))
packages <- c("survival", "alr4", "dplyr", "psych", "ggplot2")
missing <- packages[!vapply(packages, requireNamespace, logical(1), quietly = TRUE)]
if (length(missing)) stop("Missing R packages: ", paste(missing, collapse = ", "))

run_exercise <- function(name) {
  folder <- tempfile("r-exercise-")
  dir.create(folder)
  previous <- setwd(folder)
  on.exit(setwd(previous))
  grDevices::pdf(file = NULL)
  on.exit(grDevices::dev.off(), add = TRUE)
  workspace <- new.env(parent = globalenv())
  invisible(capture.output(source(file.path(root, name), local = workspace, encoding = "UTF-8")))
  message("OK  ", name)
  workspace
}

survival_run <- run_exercise("kaplan-meier-survival-estimation/kadai4.R")
stopifnot(all.equal(as.numeric(summary(survival_run$km, times = c(4, 5, 7))$surv),
                    c(0.75, 0.375, 0)))
pilot <- run_exercise("simulated-rct-baseline-analysis/cards[7].R")
stopifnot(nrow(pilot$yobi) == 10L)
trial <- run_exercise("simulated-rct-baseline-analysis/kadai67.R")
stopifnot(all.equal(unname(trial$pilot_test$estimate), c(0, 1)),
          trial$planned_per_group == 43L,
          all.equal(unname(trial$t_test_diff$estimate), c(-337, 75) / 43),
          all.equal(as.numeric(trial$sex_summary$count), c(23, 20, 19, 24)),
          nrow(trial$main) == 86L, trial$post_only == 114L,
          all(table(trial$main$group) == 43L), !anyNA(trial$main$diff))
regression <- run_exercise("multiple-linear-regression-analysis/multiple_regression_outliers.R")
stopifnot(regression$count_in + regression$count_out == 10000,
          regression$count_in == 9513,
          nobs(regression$mreg2) - nobs(regression$mreg2_new) == 1)
cat(sprintf("Paired rows %d, follow-up only %d. Regression coverage %d/%d.\n",
            nrow(trial$main), trial$post_only, regression$count_in, regression$M))
