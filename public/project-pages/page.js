// Helpers shared by the project pages.
const byId = (id) => document.getElementById(id);

// An animation told in steps. It plays by itself while it is on screen. Readers can pause it, or go through it step by step.
// steps: { name, seconds, title, text, reached }, where reached is how many of the scores are known by then.
// draw(step) redraws the stage. Its entrances are CSS animations, so a frozen stage that is redrawn shows its end state.
function makePlayer(id, { steps, scores, scoreNote, draw }) {
  const root = byId(id);
  root.insertAdjacentHTML("afterbegin", `
    <div class="player-bar"><div class="player-buttons"><button class="player-back" type="button">Back</button><button class="player-toggle" type="button"></button><button class="player-next" type="button">Next</button></div><div class="chapters">${steps.map((s, i) => `<button type="button"><i></i><span>${i + 1}. ${s.name}</span></button>`).join("")}</div></div>`);
  root.insertAdjacentHTML("beforeend", `
    <div class="player-foot"><div class="player-text">${steps.map((s) => `<div><h3>${s.title}</h3><p>${s.text}</p></div>`).join("")}</div>
    <div class="scores"><dl>${scores.map(([name, value]) => `<div><dt>${name}</dt><dd>${(value + 1e-9).toFixed(1)}</dd></div>`).join("")}</dl><p>${scoreNote}</p></div></div>`);
  const toggle = root.querySelector(".player-toggle");
  const chapters = [...root.querySelectorAll(".chapters button")], texts = [...root.querySelectorAll(".player-text > div")], points = [...root.querySelectorAll(".scores dl > div")];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // auto: move on to the next step by itself. moving: the drawing of this step is in motion.
  let step = 0, elapsed = 0, auto = !calm, moving = !calm, onScreen = false, last = 0;

  const redraw = () => { root.classList.toggle("still", !moving); draw(step); };
  const refresh = () => {
    root.classList.toggle("paused", !moving || !onScreen);
    toggle.textContent = auto ? "Pause" : "Play";
    toggle.classList.toggle("is-playing", auto);
    root.querySelector(".player-text").setAttribute("aria-live", auto ? "off" : "polite");
  };
  const go = (next) => {
    step = (next + steps.length) % steps.length;
    elapsed = 0;
    chapters.forEach((c, i) => {
      c.setAttribute("aria-current", i === step ? "step" : "false");
      c.firstElementChild.style.width = i < step ? "100%" : "0";
    });
    texts.forEach((t, i) => t.classList.toggle("on", i === step));
    points.forEach((p, i) => { p.classList.toggle("known", i < steps[step].reached); p.classList.toggle("now", i === steps[step].reached - 1); });
    redraw();
  };
  const tick = (now) => {
    if (moving && onScreen) {
      elapsed = Math.min(steps[step].seconds, elapsed + Math.min(100, now - last) / 1000);
      if (auto && elapsed === steps[step].seconds) go(step + 1);
      chapters[step].firstElementChild.style.width = `${elapsed / steps[step].seconds * 100}%`;
    }
    last = now;
    requestAnimationFrame(tick);
  };
  // A step the reader picks plays once and then waits for them.
  const pick = (next) => { auto = false; moving = !calm; go(next); refresh(); };

  toggle.addEventListener("click", () => {
    auto = !auto;
    moving = auto;
    if (auto && elapsed === steps[step].seconds) go(step + 1);
    // A stage redrawn while frozen has no animations left to resume, so the step starts again.
    else if (auto && root.classList.contains("still")) go(step);
    refresh();
  });
  root.querySelector(".player-back").addEventListener("click", () => pick(step - 1));
  root.querySelector(".player-next").addEventListener("click", () => pick(step + 1));
  chapters.forEach((c, i) => c.addEventListener("click", () => pick(i)));
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; refresh(); }, { threshold: .4 }).observe(root.querySelector(".stage"));
  go(calm ? steps.length - 1 : 0);
  refresh();
  requestAnimationFrame(tick);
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
