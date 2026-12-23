// Helpers shared by the project pages.
const byId = (id) => document.getElementById(id);

// Turn a group of buttons into a switch. onPick receives the chosen index.
function makeSwitch(id, onPick, initial = 0) {
  const buttons = [...byId(id).querySelectorAll("button")];
  const pick = (index) => {
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    onPick(index);
  };
  buttons.forEach((button, index) => button.addEventListener("click", () => pick(index)));
  pick(initial);
}

// Draw an SVG at the element's real width, so text keeps its size on every screen.
function drawToFit(id, draw) {
  const el = byId(id);
  const room = () => {
    const style = getComputedStyle(el);
    return el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  };
  let last = 0;
  const redraw = () => { if (room() > 0) el.innerHTML = draw(room()); };
  new ResizeObserver(() => {
    if (room() === last) return;
    last = room();
    redraw();
  }).observe(el);
  return redraw;
}

// rows: [label, before, after]
function drawDumbbells(id, rows, { min, max, digits = 1 }) {
  const at = (value) => ((value - min) / (max - min)) * 100;
  byId(id).innerHTML = rows.map(([label, before, after]) => `
    <div class="dumbbell"><div>${label}</div><div class="rail">
      <i style="left:${at(before)}%;width:${at(after) - at(before)}%"></i>
      <b style="left:${at(before)}%"></b><b class="new" style="left:${at(after)}%"></b>
      <span class="old" style="left:${at(before)}%">${before.toFixed(digits)}</span>
      <span class="new" style="left:${at(after)}%">${after.toFixed(digits)}</span>
    </div></div>`).join("");
}

const copyButton = byId("copy");
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(byId("bibtex").textContent);
    copyButton.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(byId("bibtex"));
    copyButton.textContent = "Selected";
  }
  setTimeout(() => { copyButton.textContent = "Copy"; }, 1800);
});
