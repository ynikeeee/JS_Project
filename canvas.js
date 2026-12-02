const canvas = document.getElementById("card");
const ctx = canvas.getContext("2d");

const symbolFont = '"Segoe UI Symbol", "DejaVu Sans", sans-serif';

const formats = {
  landscape: { width: 900, height: 600 },
  square: { width: 720, height: 720 }
};

const decorations = [
  { symbol: "♥", name: "Сердце", color: "#b53c58" },
  { symbol: "★", name: "Звезда", color: "#ac7418" },
  { symbol: "✿", name: "Цветок", color: "#b42377" },
  { symbol: "☀", name: "Солнце", color: "#b46a10" },
  { symbol: "☾", name: "Месяц", color: "#6953a2" },
  { symbol: "❄", name: "Снежинка", color: "#327b9b" },
  { symbol: "◆", name: "Ромб", color: "#267958" },
  { symbol: "♪", name: "Нота", color: "#a2453c" }
];

function drawBackground() {
  const width = canvas.width;
  const height = canvas.height;
  const gradient = ctx.createLinearGradient(0, 0, width, height);

  if (currentCard.background === "blush") {
    gradient.addColorStop(0, "#fce9e8");
    gradient.addColorStop(1, "#efbfce");
  } else if (currentCard.background === "mint") {
    gradient.addColorStop(0, "#e5f3fd");
    gradient.addColorStop(1, "#a9d5f0");
  } else if (currentCard.background === "night") {
    gradient.addColorStop(0, "#24233f");
    gradient.addColorStop(1, "#4a5080");
  } else {
    gradient.addColorStop(0, "#fff7e5");
    gradient.addColorStop(1, "#f3e2be");
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  if (currentCard.background === "blush" || currentCard.background === "night") {
    ctx.fillStyle = currentCard.background === "night" ? "#fff3c788" : "#b458743b";
    for (let x = 26; x < width; x += 44) {
      for (let y = x % 3 === 0 ? 20 : 37; y < height; y += 46) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.strokeStyle = currentCard.background === "night" ? "#f4d99788" : "#785b4b55";
  ctx.lineWidth = 2;
  ctx.strokeRect(17, 17, width - 34, height - 34);
  ctx.strokeRect(23, 23, width - 46, height - 46);
}

function elementLayout(element) {
  if (element.type === "decoration") {
    return { width: 85, height: 85 };
  }

  const lines = element.text.split("\n");
  const size = Math.min(element.size, (canvas.height - 24) / (lines.length * 1.2));
  const lineHeight = size * 1.2;
  ctx.font = size + 'px "' + element.font + '"';

  let width = 32;
  for (const line of lines) {
    width = Math.max(width, ctx.measureText(line).width);
  }

  return {
    lines,
    size,
    lineHeight,
    width: Math.min(width, canvas.width - 24),
    height: lineHeight * lines.length
  };
}

function drawCard(showBorder = true) {
  drawBackground();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const element of currentCard.elements) {
    if (element.type === "decoration") {
      const decoration = decorations[element.decoration];
      ctx.font = "76px " + symbolFont;
      ctx.fillStyle = decoration.color;
      ctx.fillText(decoration.symbol, element.x, element.y);
    } else {
      const layout = elementLayout(element);
      ctx.fillStyle = element.color;
      let y = element.y - layout.height / 2 + layout.lineHeight / 2;
      for (const line of layout.lines) {
        ctx.fillText(line, element.x, y, layout.width);
        y += layout.lineHeight;
      }
    }
  }

  const selected = currentCard.elements[selectedIndex];
  if (showBorder && selected) {
    const box = elementLayout(selected);
    ctx.strokeStyle = currentCard.background === "night" ? "#ffffff" : "#87442d";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(
      selected.x - box.width / 2 - 4,
      selected.y - box.height / 2 - 4,
      box.width + 8,
      box.height + 8
    );
    ctx.setLineDash([]);
  }
}

function keepInside(element) {
  const box = elementLayout(element);
  const halfWidth = box.width / 2 + 5;
  const halfHeight = box.height / 2 + 5;
  element.x = Math.min(canvas.width - halfWidth, Math.max(halfWidth, element.x));
  element.y = Math.min(canvas.height - halfHeight, Math.max(halfHeight, element.y));
}

function exportCard() {
  drawCard(false);
  const link = document.createElement("a");
  link.download = (currentCard.name.replace(/[\\/:*?"<>|]/g, "-") || "Открытка") + ".png";
  link.href = canvas.toDataURL("image/png");
  drawCard();
  link.click();
  statusMessage.textContent = "PNG подготовлен для скачивания.";
}
