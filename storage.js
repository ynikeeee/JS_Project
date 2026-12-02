const storageKey = "postcard-editor-projects";

const savedList = document.getElementById("saved-list");

function readCards() {
  try {
    const cards = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (Array.isArray(cards)) return cards;
  } catch {
    return null;
  }
  return null;
}

function writeCards(cards) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(cards));
    return true;
  } catch {
    statusMessage.textContent = "Не удалось записать данные в хранилище браузера.";
    return false;
  }
}

function makeSavedButton(label, action) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", action);
  return button;
}

function renderSavedCards() {
  const cards = readCards();
  const savedEmpty = document.getElementById("saved-empty");
  savedList.replaceChildren();
  savedEmpty.hidden = Boolean(cards?.length);
  savedEmpty.textContent = cards ? "Нет сохранённых открыток." : "Хранилище браузера недоступно.";

  for (const card of cards || []) {
    const row = document.createElement("li");
    const name = document.createElement("strong");
    const actions = document.createElement("div");
    actions.className = "button-row";
    name.textContent = card.name;

    actions.append(
      makeSavedButton("Открыть", () => {
        if (hasChanges() && !confirm("Открыть другую открытку без сохранения изменений?")) return;
        showCard(JSON.parse(JSON.stringify(card)));
        statusMessage.textContent = "Проект открыт.";
      }),
      makeSavedButton("Переименовать", () => renameCard(card)),
      makeSavedButton("Удалить", () => deleteCard(card))
    );
    actions.lastElementChild.className = "danger";
    row.append(name, actions);
    savedList.append(row);
  }
}

function askName(oldName) {
  const answer = prompt("Введите название открытки", oldName);
  if (answer === null) return null;
  const name = answer.trim().slice(0, 80);
  if (!name) statusMessage.textContent = "Введите непустое название проекта.";
  return name || null;
}

function saveCard() {
  const cards = readCards();
  if (!cards) {
    statusMessage.textContent = "Хранилище браузера недоступно.";
    return;
  }

  const index = cards.findIndex(card => card.id === currentCard.id);
  const card = { ...currentCard };

  if (index < 0) {
    const name = askName(card.name);
    if (!name) return;
    card.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    card.name = name;
    cards.push(card);
  } else {
    card.name = cards[index].name;
    cards[index] = card;
  }

  if (!writeCards(cards)) return;
  currentCard = card;
  savedVersion = JSON.stringify(card);
  document.getElementById("project-name").textContent = card.name;
  renderSavedCards();
  statusMessage.textContent = "Проект сохранён.";
}

function renameCard(card) {
  const name = askName(card.name);
  if (!name) return;

  const cards = readCards();
  const project = cards?.find(item => item.id === card.id);
  if (!project) {
    renderSavedCards();
    return;
  }

  project.name = name;
  if (!writeCards(cards)) return;
  if (currentCard.id === card.id) {
    currentCard.name = name;
    savedVersion = JSON.stringify({ ...JSON.parse(savedVersion), name });
    document.getElementById("project-name").textContent = name;
  }
  renderSavedCards();
  statusMessage.textContent = "Проект переименован.";
}

function deleteCard(card) {
  if (!confirm('Удалить открытку "' + card.name + '"?')) return;
  const cards = readCards();
  if (!cards || !writeCards(cards.filter(item => item.id !== card.id))) return;

  if (currentCard.id === card.id) {
    currentCard.id = null;
  }
  renderSavedCards();
  statusMessage.textContent = "Проект удалён из списка.";
}

window.addEventListener("storage", event => {
  if (event.key === storageKey || event.key === null) renderSavedCards();
});
