// Shared helpers for the project pages.
const byId = (id) => document.getElementById(id);

// Build a row of buttons; onPick receives the index of the chosen one.
function makeTabs(id, labels, onPick, initial = 0) {
  const box = byId(id);
  const pick = (index) => {
    [...box.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    onPick(index);
  };
  labels.forEach((label, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => pick(index));
    box.append(button);
  });
  pick(initial);
}

// rows: [label, value, isBest]. Bars always start at zero.
function drawBars(id, rows, { max = 100, digits = 1, unit = "" } = {}) {
  byId(id).innerHTML = rows.map(([label, value, best]) => `
    <div class="bar-row${best ? " best" : ""}">
      <span>${label}</span>
      <span class="track"><span class="fill" style="width:${(value / max) * 100}%"></span></span>
      <b>${value.toFixed(digits)}${unit}</b>
    </div>`).join("");
}

// Redraw a figure when the screen crosses the phone breakpoint.
const phone = window.matchMedia("(max-width: 640px)");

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
