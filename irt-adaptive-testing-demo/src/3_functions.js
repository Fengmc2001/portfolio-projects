let startTime = 0;
const items = fetch('2_itemBank.json').then(response => {
  if (!response.ok) throw new Error('Question data could not be loaded.');
  return response.json();
});
const getItem = async i => (await items)[i];

const goBack = async () => {
  if (exam.history.length === 0) return;

  const prev = exam.history.pop(); // 戻る
  exam.n = prev.n;
  exam.theta = prev.theta;
  exam.x = prev.x;
  exam.bank = prev.bank;
  exam.ans = prev.ans;
  exam.time = prev.time;
  startTime = Date.now();
  confidence.splice(0, confidence.length, ...prev.confidence);

  const item = await getItem(exam.n);

  if (item && item.type === "confidence") {
    startSurvey(item);
  } else {
    createExam(item);
  }
}


// getItem(0).then(item => console.log(item));

const exam = {};
//edit2-2
const confidence = [];

const startTesting = async () => {
  exam.n = 0;//解答数
  exam.x = [];//正誤
  exam.theta = 0;//能力値
  exam.time = [];
  exam.bank = [];//項目履歴
  //edit2-1
  exam.ans = [];
  startTime = Date.now();
  exam.history = [];
  createExam(await getItem(0));
  //edit3-3
}

document.getElementById('back-btn').onclick = goBack;
document.getElementById('exam-box').onsubmit = (e) => {
  e.preventDefault();
  continueTesting();
}

const continueTesting = async () => {
  let item = await getItem(exam.n);
  if (item.type !== 'confidence') {
    //get back up
    exam.history.push({
      n: exam.n,
      theta: exam.theta,
      x: [...exam.x],
      bank: [...exam.bank],
      ans: [...exam.ans],
      time: [...exam.time],
      confidence: [...confidence],
      startTime
    });
  }


  const choice = parseInt(document.getElementById('exam-box').choices.value);

  // タイム
  if (item.type !== 'confidence') {
    exam.time.push((Date.now() - startTime));
    startTime = Date.now();

    if (choice == 4) {
      //未解答の場合
      exam.x.push(-1);
      exam.ans.push("未回答");
      exam.n++;
    } else {
      //有効回答
      exam.x.push(choice == item.correct ? 1 : 0);
      exam.ans.push(item.choices[choice]);
      exam.bank.push(item);
      exam.n++;
      exam.theta = estimation(exam.x.filter(v => v >= 0), exam.bank, -3, 3, 0.1);//未回答を飛び
    }
    //exam.n++;
    //exam.theta = exam.x.reduce((a, b) => a + b) / exam.n;
  }
  else {
    confidence.push(item.choices[choice]);
    exam.n++;
  }

  item = await getItem(exam.n);

  if (item && item.type !== 'confidence') {
    createExam(item);
  }
  else if (item && item.type === 'confidence') {
    startSurvey(item);
  }
  else {
    finishTesting();
  }
}


const startSurvey = async (item) => {
  // //edit2-2
  const questionArea = document.getElementById('question-area');
  questionArea.innerHTML = "<h3>自信度アンケート<br>" + item.question + "</h3>";

  if (item.type === "confidence") {
    const choices = item.choices;
    const choiceArea = document.getElementById('choice-area');
    //同様に追加
    choiceArea.classList.add("m-3");

    choiceArea.innerHTML = '';
    choices.forEach((eachChoice, index) => {
      const input = document.createElement('input');
      input.id = 'choice' + index;
      input.type = 'radio';
      input.name = 'choices';
      input.value = index;
      input.style.cursor = 'pointer';
      input.classList.add("form-check-input");
      input.required = true;


      const label = document.createElement('label');
      label.setAttribute('for', 'choice' + index);
      label.textContent = eachChoice;
      label.style.cursor = 'pointer';
      label.classList.add("form-check-label");

      const div = document.createElement('div');
      div.appendChild(input);
      div.appendChild(label);
      div.classList.add("form-check");
      choiceArea.appendChild(div);
    });
  }
}


const finishTesting = async () => {
  const answered = exam.x.filter(v => v >= 0);
  const correctCount = answered.filter(v => v === 1).length;
  const wrongCount = answered.filter(v => v === 0).length;
  const unansweredCount = exam.x.filter(v => v === -1).length;


  const summary = answered.length
    ? `<p>推定した能力値 θ は ${exam.theta.toFixed(2)} です。</p>
       <p>回答した ${answered.length} 問のうち、正解は ${correctCount} 問、不正解は ${wrongCount} 問です。
          正答率は ${(100 * correctCount / answered.length).toFixed(1)}% でした。</p>`
    : '<p>すべて未回答のため、能力値と正答率は計算していません。</p>';
  const result = `
    <div class="card m-4 p-4 shadow-sm">
      <h2 class="card-title text-center">テスト結果</h2>
      <div class="card-body">
        ${summary}
        <p>未回答は ${unansweredCount} 問です。</p>
        <p>自信度の回答は「${confidence.join('、')}」でした。</p>
      </div>
    </div>
  `;

  document.getElementById('exam-box').innerHTML = result;

  const table = document.createElement("table");
  table.className = "mx-auto";
  const tr = table.createTHead().insertRow();
  const headers = ["問", "あなたの解答", "正誤", "回答時間"];
  headers.forEach(header => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = header;
    tr.appendChild(th);
  });


  const body = table.createTBody();
  for (let i = 0; i < exam.x.length; i++) {
    const row = body.insertRow();
    let ansResult;
    if (exam.x[i] === 1) {
      ansResult = "○";
    } else if (exam.x[i] === 0) {
      ansResult = "×";
    } else {
      ansResult = "—";
    }
    //edit2-1

    const ansText = exam.ans[i];
    const ansTime = (exam.time[i] / 1000).toFixed(1) + "s";
    const columns = [i + 1, ansText, ansResult, ansTime];
    columns.forEach(column => {
      const td = document.createElement('td');
      td.textContent = column;
      row.appendChild(td);
    });

    //edit2-1
    row.classList.add(exam.x[i] === -1 ? "skipped" : exam.x[i] === 1 ? "correct" : "wrong");

  }

  document.getElementById("exam-box").appendChild(table);
}


const createExam = (item) => {
  const questionArea = document.getElementById('question-area');
  //問題追加
  startTime = Date.now();
  questionArea.innerHTML = "<h3>第" + (exam.n + 1) + "問<br>" + item.question + "</h3>";

  const choices = item.choices;
  const choiceArea = document.getElementById('choice-area');
  choiceArea.classList.add("m-3");
  choiceArea.innerHTML = '';
  choices.forEach((eachChoice, index) => {

    const input = document.createElement('input');
    input.id = 'choice' + index;
    input.type = 'radio';
    input.name = 'choices';
    input.value = index;
    input.style.cursor = 'pointer';
    input.classList.add("form-check-input");
    input.required = true;

    const label = document.createElement('label');
    label.setAttribute('for', 'choice' + index);
    label.textContent = eachChoice;
    label.style.cursor = 'pointer';
    label.classList.add("form-check-label");


    const div = document.createElement('div');
    div.appendChild(input);
    div.appendChild(label);
    div.classList.add("form-check");
    choiceArea.appendChild(div);
  });
}




startTesting().catch(() => {
  document.getElementById('question-area').textContent =
    '問題を読み込めませんでした。ローカルサーバーから開いてください。';
});
