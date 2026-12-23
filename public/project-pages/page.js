// Helpers shared by the project pages.
const byId = (id) => document.getElementById(id);

// An animation told in steps. It plays by itself while it is on screen, and readers can pause it or jump to a step.
// steps: { name, seconds, title, text, reached }, where reached is how many of the scores are known by then.
// draw(step) redraws the stage. Its entrances are CSS animations, so a paused stage that is redrawn shows its end state.
function makePlayer(id, { steps, scores, scoreNote, draw }) {
  const root = byId(id);
  root.insertAdjacentHTML("beforeend", `
    <div class="player-bar"><button class="player-toggle" type="button"></button><div class="chapters">${steps.map((s, i) => `<button type="button"><i></i><span>${i + 1}. ${s.name}</span></button>`).join("")}</div></div>
    <div class="player-foot"><div class="player-text">${steps.map((s) => `<div><h3>${s.title}</h3><p>${s.text}</p></div>`).join("")}</div>
    <div class="scores"><dl>${scores.map(([name, value]) => `<div><dt>${name}</dt><dd>${(value + 1e-9).toFixed(1)}</dd></div>`).join("")}</dl><p>${scoreNote}</p></div></div>`);
  const toggle = root.querySelector(".player-toggle");
  const chapters = [...root.querySelectorAll(".chapters button")], texts = [...root.querySelectorAll(".player-text > div")], points = [...root.querySelectorAll(".scores dl > div")];
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let step = 0, elapsed = 0, playing = !calm, onScreen = false, last = 0;

  const redraw = () => { root.classList.toggle("still", !playing); draw(step); };
  const refresh = () => {
    root.classList.toggle("paused", !playing || !onScreen);
    toggle.textContent = playing ? "Pause" : "Play";
    root.querySelector(".player-text").setAttribute("aria-live", playing ? "off" : "polite");
  };
  const progress = () => { chapters[step].firstElementChild.style.width = `${Math.min(1, elapsed / steps[step].seconds) * 100}%`; };
  const go = (next) => {
    step = next;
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
    if (playing && onScreen) {
      elapsed += Math.min(100, now - last) / 1000;
      if (elapsed >= steps[step].seconds) go((step + 1) % steps.length);
      progress();
    }
    last = now;
    requestAnimationFrame(tick);
  };

  toggle.addEventListener("click", () => {
    playing = !playing;
    // A stage redrawn while paused has no running animations to resume, so the step starts again.
    if (playing && root.classList.contains("still")) go(step);
    refresh();
  });
  chapters.forEach((c, i) => c.addEventListener("click", () => go(i)));
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; refresh(); }, { threshold: .2 }).observe(root);
  go(calm ? steps.length - 1 : 0);
  refresh();
  requestAnimationFrame(tick);
  return redraw;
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
