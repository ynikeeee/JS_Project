const elementsInput = document.getElementById("elements");
const textTools = document.getElementById("text-tools");
const elementTools = document.getElementById("element-tools");
const messageInput = document.getElementById("message");
const sizeInput = document.getElementById("size");
const colorInput = document.getElementById("color");
const fontInput = document.getElementById("font");
const layerUp = document.getElementById("layer-up");
const layerDown = document.getElementById("layer-down");

let selectedIndex = -1;
let drag = null;

function updateElementList() {
  elementsInput.replaceChildren(new Option("Не выбран", ""));
  currentCard.elements.forEach((element, index) => {
    let name = "Текст";
    if (element.type === "text" && element.text.trim()) {
      name = element.text.trim().split("\n")[0].slice(0, 25);
    } else if (element.type === "decoration") {
      name = decorations[element.decoration].name;
    }
    elementsInput.add(new Option((index + 1) + ". " + name, index));
  });
  elementsInput.value = selectedIndex < 0 ? "" : selectedIndex;
}

function showSelection() {
  const element = currentCard.elements[selectedIndex];
  elementsInput.value = selectedIndex < 0 ? "" : selectedIndex;
  elementTools.hidden = !element;
  textTools.hidden = element?.type !== "text";
  layerDown.disabled = selectedIndex <= 0;
  layerUp.disabled = selectedIndex >= currentCard.elements.length - 1;

  if (element?.type === "text") {
    messageInput.value = element.text;
    sizeInput.value = element.size;
    colorInput.value = element.color;
    fontInput.value = element.font;
  }

  drawCard();
}

function addElement(properties) {
  const offset = (currentCard.elements.length % 6) * 15;
  const element = {
    ...properties,
    x: canvas.width / 2 + offset,
    y: canvas.height / 2 + offset
  };
  keepInside(element);
  currentCard.elements.push(element);
  selectedIndex = currentCard.elements.length - 1;
  updateElementList();
  showSelection();
}

function editText(property, value) {
  const element = currentCard.elements[selectedIndex];
  if (element?.type !== "text") return;

  element[property] = value;
  keepInside(element);
  if (property === "text") updateElementList();
  drawCard();
}

function moveSelected(x, y) {
  const element = currentCard.elements[selectedIndex];
  if (!element) return;

  element.x = x;
  element.y = y;
  keepInside(element);
  drawCard();
}

function changeLayer(step) {
  const nextIndex = selectedIndex + step;
  if (selectedIndex < 0 || nextIndex < 0 || nextIndex >= currentCard.elements.length) return;

  const element = currentCard.elements[selectedIndex];
  currentCard.elements.splice(selectedIndex, 1);
  currentCard.elements.splice(nextIndex, 0, element);
  selectedIndex = nextIndex;
  updateElementList();
  showSelection();
}

function canvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * canvas.width / bounds.width,
    y: (event.clientY - bounds.top) * canvas.height / bounds.height
  };
}

function findElement(point) {
  for (let i = currentCard.elements.length - 1; i >= 0; i--) {
    const element = currentCard.elements[i];
    const box = elementLayout(element);
    if (Math.abs(point.x - element.x) <= box.width / 2 &&
        Math.abs(point.y - element.y) <= box.height / 2) {
      return i;
    }
  }
  return -1;
}

function finishDrag(event) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  drag = null;
  canvas.classList.remove("dragging");
}

document.getElementById("add-text").addEventListener("click", () => {
  addElement({
    type: "text",
    text: "Ваш текст",
    font: "Georgia",
    size: 52,
    color: currentCard.background === "night" ? "#fff2cc" : "#523424"
  });
  messageInput.focus();
  messageInput.select();
});

decorations.forEach((item, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = item.symbol;
  button.addEventListener("click", () => {
    addElement({ type: "decoration", decoration: index });
  });
  button.title = item.name;
  button.setAttribute("aria-label", item.name);
  button.style.color = item.color;
  document.getElementById("decorations").append(button);
});

elementsInput.addEventListener("change", () => {
  selectedIndex = elementsInput.value === "" ? -1 : Number(elementsInput.value);
  showSelection();
});
messageInput.addEventListener("input", () => editText("text", messageInput.value));
fontInput.addEventListener("change", () => editText("font", fontInput.value));
sizeInput.addEventListener("input", () => {
  if (sizeInput.validity.valid && sizeInput.value) editText("size", Number(sizeInput.value));
});
sizeInput.addEventListener("change", () => {
  const element = currentCard.elements[selectedIndex];
  if (element?.type === "text") sizeInput.value = element.size;
});
colorInput.addEventListener("input", () => editText("color", colorInput.value));

for (const button of document.querySelectorAll("[data-x]")) {
  button.addEventListener("click", () => {
    const element = currentCard.elements[selectedIndex];
    if (element) {
      moveSelected(element.x + Number(button.dataset.x), element.y + Number(button.dataset.y));
    }
  });
}

canvas.addEventListener("pointerdown", event => {
  if (event.button !== 0 || drag) return;
  const point = canvasPoint(event);
  selectedIndex = findElement(point);
  showSelection();

  const element = currentCard.elements[selectedIndex];
  if (!element) return;
  drag = { pointerId: event.pointerId, x: point.x - element.x, y: point.y - element.y };
  canvas.setPointerCapture(event.pointerId);
  canvas.classList.add("dragging");
});

canvas.addEventListener("pointermove", event => {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const point = canvasPoint(event);
  moveSelected(point.x - drag.x, point.y - drag.y);
});
canvas.addEventListener("pointerup", finishDrag);
canvas.addEventListener("pointercancel", finishDrag);
canvas.addEventListener("lostpointercapture", finishDrag);

layerUp.addEventListener("click", () => changeLayer(1));
layerDown.addEventListener("click", () => changeLayer(-1));

document.getElementById("delete-element").addEventListener("click", () => {
  if (selectedIndex < 0) return;
  currentCard.elements.splice(selectedIndex, 1);
  selectedIndex = -1;
  updateElementList();
  showSelection();
});
