const formatInput = document.getElementById("format");

const statusMessage = document.getElementById("status");
const backgrounds = document.querySelectorAll('input[name="background"]');

let currentCard = newCard();
let savedVersion = JSON.stringify(currentCard);

function newCard() {
  return {
    id: null,
    name: "Новая открытка",
    format: "landscape",
    background: "paper",
    elements: []
  };
}

function hasChanges() {
  return JSON.stringify(currentCard) !== savedVersion;
}

function showCard(card) {
  currentCard = card;
  savedVersion = JSON.stringify(card);
  selectedIndex = -1;
  updateEditor();
}

function updateEditor() {
  const size = formats[currentCard.format];
  canvas.width = size.width;
  canvas.height = size.height;
  canvas.classList.toggle("square", currentCard.format === "square");
  formatInput.value = currentCard.format;
  document.getElementById("project-name").textContent = currentCard.name;

  for (const input of backgrounds) {
    input.checked = input.value === currentCard.background;
  }

  updateElementList();
  showSelection();
}

formatInput.addEventListener("change", () => {
  const oldWidth = canvas.width;
  const oldHeight = canvas.height;
  currentCard.format = formatInput.value;
  const size = formats[currentCard.format];
  canvas.width = size.width;
  canvas.height = size.height;

  for (const element of currentCard.elements) {
    element.x *= size.width / oldWidth;
    element.y *= size.height / oldHeight;
    keepInside(element);
  }
  updateEditor();
});

for (const input of backgrounds) {
  input.addEventListener("change", () => {
    currentCard.background = input.value;
    drawCard();
  });
}

document.getElementById("clear-card").addEventListener("click", () => {
  if (hasChanges() && !confirm("Очистить открытку? Несохранённые изменения будут потеряны.")) return;
  showCard(newCard());
  statusMessage.textContent = "Открытка очищена.";
});

document.getElementById("save-card").addEventListener("click", saveCard);
document.getElementById("export-card").addEventListener("click", exportCard);

updateEditor();
renderSavedCards();
