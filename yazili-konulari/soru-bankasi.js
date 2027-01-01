"use strict";

const bankTopics = ["DNA eşleme", "Protein sentezi", "Genetik Müh. Biyoteknoloji"];
const bankSources = ["Biyotik", "Dr. Biyoloji", "Palme"];
const bankById = id => document.getElementById("bank-" + id);
const bankTopicButtons = bankById("topics");
const bankSource = bankById("source");
const bankFilter = bankById("filter");
const bankCard = bankById("card");
const bankTitle = bankById("title");
const bankImage = bankById("image");
const bankOptions = bankById("options");
const bankFeedback = bankById("feedback");
const bankLetters = "ABCDE";
let bankSaved;
try {
  bankSaved = JSON.parse(read("pdf-bank-v1")) || {};
} catch {
  bankSaved = {};
}
let bankGroup = 0;
let bankIndex = 0;
let bankVisible = [];

function bankTestName(question) {
  if (question.source === 0) return (question.test <= 11 ? "Analiz " : "Sentez ") + question.test;
  if (question.source === 1 && question.test > 4) return "ÖSYM Test " + (question.test - 4);
  if (question.source === 2 && question.test > 10) return "Biyoteknoloji Test " + (question.test - 10);
  return "Test " + question.test;
}

function updateBankScore() {
  const scoped = bankQuestions.filter(question =>
    question.group === bankGroup && (bankSource.value === "all" || String(question.source) === bankSource.value));
  const answered = scoped.filter(question => bankLetters.includes(bankSaved[question.id] || "-"));
  const correct = answered.filter(question => bankSaved[question.id] === question.answer).length;
  const empty = bankVisible.length ? "" : " Bu filtreye uyan soru yok.";
  bankById("score").textContent = scoped.length + " soru · " + correct + " doğru · " +
    (answered.length - correct) + " yanlış · " + (scoped.length - answered.length) + " boş." + empty;
}

function showBankAnswer(question) {
  const choice = bankSaved[question.id];
  for (const button of bankOptions.children) {
    const letter = button.dataset.letter;
    const correct = Boolean(choice) && letter === question.answer;
    const wrong = letter === choice && choice !== question.answer;
    button.classList.toggle("correct", correct);
    button.classList.toggle("incorrect", wrong);
    button.textContent = letter + (correct ? " ✓" : wrong ? " ✗" : "");
    button.disabled = Boolean(choice);
  }
  bankFeedback.textContent = !choice ? "" : choice === question.answer ?
    "Doğru cevap " + question.answer + "." :
    "Yanlış. İşaretlediğin seçenek " + choice + ". Cevap anahtarı " + question.answer +
    ". " + bankReasons[question.id];
}

function renderBankQuestion(moveFocus = false) {
  const question = bankVisible[bankIndex];
  bankCard.hidden = !question;
  if (!question) return;
  bankTitle.textContent = bankSources[question.source] + " · " + bankTestName(question) +
    " · Soru " + question.number + " · s. " + question.page;
  bankImage.width = question.width;
  bankImage.height = question.height;
  bankImage.alt = bankTitle.textContent + " ve seçenekleri";
  bankImage.src = "soru-bankasi/" + question.id + ".jpg";
  bankById("position").textContent = (bankIndex + 1) + " / " + bankVisible.length;
  bankById("prev").disabled = bankIndex === 0;
  bankById("next").disabled = bankIndex === bankVisible.length - 1;
  showBankAnswer(question);
  if (moveFocus) {
    bankTitle.focus({preventScroll:true});
    bankCard.scrollIntoView({block:"start"});
  }
}

function filterBank() {
  bankIndex = 0;
  bankVisible = bankQuestions.filter(question => {
    if (question.group !== bankGroup || (bankSource.value !== "all" && String(question.source) !== bankSource.value)) return false;
    const choice = bankSaved[question.id];
    if (bankFilter.value === "blank") return !choice;
    if (bankFilter.value === "wrong") return choice && choice !== question.answer;
    return true;
  });
  updateBankScore();
  renderBankQuestion();
}

bankTopics.forEach((label, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label + " · " + bankQuestions.filter(question => question.group === index).length;
  button.setAttribute("aria-pressed", String(index === bankGroup));
  button.addEventListener("click", () => {
    bankGroup = index;
    for (const tab of bankTopicButtons.children) tab.setAttribute("aria-pressed", String(tab === button));
    filterBank();
  });
  bankTopicButtons.append(button);
});

for (const letter of bankLetters) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.letter = letter;
  button.className = "test-option";
  button.addEventListener("click", () => {
    const question = bankVisible[bankIndex];
    if (!question || bankSaved[question.id]) return;
    bankSaved[question.id] = letter;
    save("pdf-bank-v1", JSON.stringify(bankSaved));
    showBankAnswer(question);
    updateBankScore();
    bankFeedback.focus();
  });
  bankOptions.append(button);
}

bankById("prev").addEventListener("click", () => {
  if (bankIndex > 0) {
    bankIndex--;
    renderBankQuestion(true);
  }
});
bankById("next").addEventListener("click", () => {
  if (bankIndex + 1 < bankVisible.length) {
    bankIndex++;
    renderBankQuestion(true);
  }
});
bankSource.addEventListener("change", filterBank);
bankFilter.addEventListener("change", filterBank);
filterBank();
