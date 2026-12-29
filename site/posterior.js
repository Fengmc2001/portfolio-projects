"use strict";
const english = new URLSearchParams(location.search).get("lang") === "en";
const node = id => document.getElementById(id);
const write = (id, text) => { node(id).textContent = text; };
const patterns = [[1, 1, 0, 0], [0, 0, 1, 1]];
const points = grid(-3, 3, 0.05);
const buttons = document.querySelectorAll("[data-slope]");

document.querySelectorAll("nav a")[Number(english)].setAttribute("aria-current", "page");
if (english) {
  document.documentElement.lang = "en";
  node("home").href = "https://fengmc2001.github.io/";
  node("others").href += "/blob/main/README.en.md";
  const copy = {
    title:"Two correct answers each. The same estimate?",
    intro:"Four items have the same difficulty. A answered the first two correctly and B the last two. Change the discrimination of the last pair to see how the estimates move.",
    patterns:"Which items were correct?", person:"Pattern", control:"Discrimination of Q3 and Q4",
    low:"Lower", same:"Equal", high:"Higher", distribution:"Posterior distribution of ability θ",
    definition:"Discrimination describes how sharply the probability of a correct answer changes with ability. The difficulty b is zero for every item.",
    method:"How the estimates are calculated", code:"Estimator code ↗", others:"All five projects ↗"
  };
  for (const [id, text] of Object.entries(copy)) write(id, text);
  document.title = copy.title + " | Ziyin Wu";
}
write("detail", english
  ? "I multiply a standard normal prior by each item’s likelihood using the two-parameter logistic model below. The estimates are the modes on a grid from −3 to 3 at intervals of 0.05. Both curves share the same vertical scale within a view. The horizontal axis is θ."
  : "標準正規分布を事前分布とし、下の2パラメータ・ロジスティックモデルで各問題の尤度を求めます。横軸は能力値 θ です。−3から3まで0.05刻みで事後確率が最大になる点を表示しています。2本の曲線は同じ縦軸の尺度で描いています。");
write("limit", english
  ? "These are fictional response patterns with assumed item parameters. The example illustrates the model and cannot assess an individual."
  : "問題のパラメータと回答は架空の設定です。モデルの仕組みを示すための例で、実際の学力判定には使えません。");

function render() {
  const a = Number(node("slope").value);
  for (const id of ["a3","a4","value"]) write(id, a.toFixed(1));
  buttons.forEach(b => b.setAttribute("aria-pressed", String(Number(b.dataset.slope) === a)));
  const bank = [1,1,a,a].map(slope => ({a:slope,b:0}));
  const curves = patterns.map(x => bayes(x,bank,-3,3,0.05));
  const top = Math.max(...curves.flat());
  const estimates = curves.map(c => points[argmax(c)].toFixed(2));
  curves.forEach((curve, index) => {
    const name = index ? "b" : "a";
    write("score-" + name,estimates[index]);
    const path = curve.map((value,i) =>
      (i ? "L" : "M") + (260 + points[i]*80).toFixed(2) + " " + (230-value/top*205).toFixed(3)
    ).join(" ");
    node("curve-" + name).setAttribute("d",path);
  });
  const reading = a === 1
    ? (english ? "Both pairs have the same discrimination. The two curves coincide." : "4問の識別力が同じなので、2人の分布は重なります。")
    : (english
      ? (a > 1 ? "B" : "A") + " answered the more discriminating items correctly. The dashed line represents B."
      : (a > 1 ? "B" : "A") + " が識別力の高い2問に正解しています。実線が A、破線が B の分布です。");
  write("result",reading);
  write("chart-title",node("distribution").textContent);
  write("chart-desc","A " + estimates[0] + " / B " + estimates[1] + ". " + reading);
}
buttons.forEach(button => button.onclick = () => {
  node("slope").value = button.dataset.slope;
  render();
});
node("slope").oninput = render;
render();
