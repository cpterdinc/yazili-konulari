"use strict";

const byId = id => document.getElementById(id);
const lessons = byId("lessons");
const search = byId("search");
const filters = [...document.querySelectorAll("[data-filter]")];
const storageKey = "yazili-rehberi-12-1-2-v1";
let studied = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) studied = new Set(saved);
} catch {}
let active = subjects[0];
let filter = "exam";

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function searchText(value) {
  return value.toLocaleLowerCase("tr")
    .normalize("NFD").replace(/\p{Diacritic}/gu, "").replaceAll("ı", "i");
}

function outcomeRow(row) {
  const label = element("label", "outcome");
  const checkbox = element("input");
  checkbox.type = "checkbox";
  checkbox.checked = studied.has(row.id);
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) studied.add(row.id);
    else studied.delete(row.id);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...studied]));
    } catch {}
  });
  label.append(checkbox, element("span", "", row.outcome));
  if (row.questions) label.append(element("span", "count", row.questions + " soru"));
  return label;
}

function renderTopics() {
  const query = searchText(search.value.trim());
  const visible = active.rows.filter(row => {
    const haystack = searchText([row.unit, row.topic, row.outcome].join(" "));
    return (filter === "all" || row.questions > 0) && haystack.includes(query);
  });
  const groups = new Map();
  for (const row of visible) {
    const key = JSON.stringify([row.unit, row.topic]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  const topics = byId("topics");
  topics.replaceChildren();
  if (active.id === "ders-5") {
    const guide = element("a", "biology-guide", "Biyoloji yazılı rehberini aç →");
    guide.href = "./biyoloji.html";
    guide.target = "_top";
    topics.append(guide);
  }
  byId("results").textContent = visible.length
    ? groups.size + " konu · " + visible.length + " kazanım"
    : "Eşleşen kazanım bulunamadı.";
  let index = 0;
  for (const rows of groups.values()) {
    const { unit, topic } = rows[0];
    const [heading, ...note] = topic.split("\n");
    const details = element("details", "topic");
    details.open = Boolean(query) || index === 0;
    const summary = element("summary");
    const headings = element("span");
    headings.append(element("span", "unit", unit), element("span", "topic-title", heading));
    const count = rows.reduce((sum, row) => sum + row.questions, 0);
    summary.append(headings, element("span", count ? "count" : "", count ? count + " soru" : ""));
    details.append(summary);
    if (note.join("").trim()) details.append(element("p", "topic-note", note.join("\n").trim()));
    for (const row of rows) details.append(outcomeRow(row));
    topics.append(details);
    index++;
  }
}

function showSubject(subject) {
  active = subject;
  search.value = "";
  for (const button of lessons.children) {
    button.setAttribute("aria-pressed", String(button.dataset.subject === active.id));
  }
  byId("scenario").textContent = "SENARYO " + active.scenario;
  byId("subject-title").textContent = active.name;
  byId("question-total").textContent = active.rows.reduce((sum, row) => sum + row.questions, 0) + " soru";
  renderTopics();
}

for (const subject of subjects) {
  const name = subject.id === "ders-1" ? "Edebiyat" : subject.name;
  const button = element("button", "", name);
  button.type = "button";
  button.dataset.subject = subject.id;
  button.addEventListener("click", () => showSubject(subject));
  lessons.append(button);
}
for (const button of filters) {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    for (const option of filters) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    renderTopics();
  });
}
search.addEventListener("input", renderTopics);
showSubject(active);
