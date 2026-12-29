# Read the example next to this script under both Rscript and source().
input_dir <- local({
  paths <- Filter(Negate(is.null), lapply(sys.frames(), function(x) x$ofile))
  command <- grep("^--file=", commandArgs(FALSE), value = TRUE)
  if (length(paths)) {
    dirname(normalizePath(tail(paths, 1)[[1]]))
  } else if (length(command) && command[1] != "--file=-") {
    dirname(normalizePath(sub("^--file=", "", command[1])))
  } else {
    getwd()
  }
})

library(dplyr)
library(psych)

base0 <- read.csv(file.path(input_dir, "base0.csv"))
after0 <- read.csv(file.path(input_dir, "after0.csv"))

yobi <- merge(base0, after0, by=("id"))

yobi_n <- filter(yobi, group=="N")
yobi_p <- filter(yobi, group=="P")




describe(yobi_n)
describe(yobi_p)

hist(yobi_n$age)
hist(yobi_n$sbp_b)
hist(yobi_n$dbp_b)
hist(yobi_n$sbp_a)
hist(yobi_n$dbp_a)

hist(yobi_p$age)
hist(yobi_p$sbp_b)
hist(yobi_p$dbp_b)
hist(yobi_p$sbp_a)
hist(yobi_p$dbp_a)

# Keep missing values visible in the group proportions.
prop.table(table(yobi$group, yobi$sex, useNA = "ifany"), margin = 1)
