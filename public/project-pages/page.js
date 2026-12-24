// Helpers shared by the project pages.
const byId = (id) => document.getElementById(id);

// How fast the animations run. The seconds and delays on the pages are for a pace of 1.
const pace = .8;

// An animation told in steps. It plays by itself while it is on screen. Readers can pause it, or click a step to see it.
// steps: { name, seconds, title }, where title is the one sentence that explains the step.
// draw(step) redraws the stage. Its entrances are CSS animations, so a frozen stage that is redrawn shows its end state.
function makePlayer(id, { steps, draw }) {
  const root = byId(id);
  root.insertAdjacentHTML("afterbegin", `
    <div class="player-bar"><button class="player-toggle" type="button"></button><div class="chapters">${steps.map((s, i) => `<button type="button"><i></i><span>${i + 1}. ${s.name}</span></button>`).join("")}</div></div>
    <div class="player-text">${steps.map((s) => `<p>${s.title}</p>`).join("")}</div>`);
  const toggle = root.querySelector(".player-toggle");
  const chapters = [...root.querySelectorAll(".chapters button")], texts = [...root.querySelectorAll(".player-text p")];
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
    redraw();
  };
  const tick = (now) => {
    if (moving && onScreen) {
      elapsed = Math.min(steps[step].seconds, elapsed + Math.min(100, now - last) / 1000 * pace);
      if (auto && elapsed === steps[step].seconds) go(step + 1);
      chapters[step].firstElementChild.style.width = `${elapsed / steps[step].seconds * 100}%`;
    }
    last = now;
    requestAnimationFrame(tick);
  };
  // A step the reader picks plays once and then waits for them.
  const pick = (next) => {
    auto = false;
    moving = !calm;
    go(next);
    refresh();
    // The drawing waits while it is off the screen, so bring it into view.
    if (!onScreen) root.querySelector(".stage").scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  };

  toggle.addEventListener("click", () => {
    auto = !auto;
    moving = auto;
    if (auto && elapsed === steps[step].seconds) go(step + 1);
    // A stage redrawn while frozen has no animations left to resume, so the step starts again.
    else if (auto && root.classList.contains("still")) go(step);
    refresh();
  });
  chapters.forEach((c, i) => c.addEventListener("click", () => pick(i)));
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; refresh(); }, { threshold: .4 }).observe(root.querySelector(".stage"));
  go(calm ? steps.length - 1 : 0);
  refresh();
  requestAnimationFrame(tick);
}

// SVG text that turns like a counter: its values stand below each other behind a small window, and the column moves up.
// style sets its start (--d) and how long it takes (--t).
let windows = 0;
function counter(x, y, values, size, { style = "", fill = "#fff" } = {}) {
  const id = `window-${windows++}`, high = size * 1.5, width = Math.max(...values.map((v) => v.length)) * size * .6;
  return `<clipPath id="${id}"><rect x="${x - 1}" y="${y - size * 1.08}" width="${width + 2}" height="${size * 1.42}"/></clipPath><g clip-path="url(#${id})"><g class="spin" style="transform:translateY(${-high * (values.length - 1)}px);${style}">${values.map((v, i) => monoText(x, y + i * high, v, size, fill)).join("")}</g></g>`;
}
const monoText = (x, y, text, size, fill) => `<text x="${x}" y="${y}" font-size="${size}" textLength="${text.length * size * .6}" style="font-family:var(--mono)" font-weight="600" fill="${fill}" xml:space="preserve">${text}</text>`;

// The text sizes of all drawings, for wide and for narrow screens.
const sizes = (small) => small ? { text: 13, lead: 16, big: 24 } : { text: 16, lead: 20, big: 32 };

// Horizontal bars: rows of [name, value], with the last one highlighted. Bars are drawn from zero up to max.
function drawBars(id, rows, { max = 100, unit = "" } = {}) {
  byId(id).innerHTML = rows.map(([name, value], i) => `<div class="${i === rows.length - 1 ? "new" : ""}">${name}<span style="width:${value / max * 100}%">${value}${unit}</span></div>`).join("");
}

// Draw an SVG at the element's real width, so text keeps its size on every screen.
function drawToFit(id, draw) {
  const el = byId(id);
  const room = () => {
    const style = getComputedStyle(el);
    return el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  };
  let last = 0;
  const redraw = () => {
    if (room() <= 0) return;
    el.innerHTML = draw(room());
    el.getAnimations({ subtree: true }).forEach((animation) => { animation.playbackRate = pace; });
  };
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
