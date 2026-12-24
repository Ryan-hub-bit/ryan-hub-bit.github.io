import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const out = (file) => new URL(`../out/${file}`, import.meta.url);
const projects = [
  ["numanchor", "understanding assembly code", ["https://arxiv.org/pdf/2610.29027", "https://github.com/Ryan-hub-bit/numAnchor27"]],
  ["neucall", "resolving indirect calls", ["/neucall/neucall-icse27.pdf", "https://zenodo.org/records/17559057"]],
  ["icflownet", "indirect control-flow prediction", ["https://dl.acm.org/doi/pdf/10.1145/3830454.3846662", "https://github.com/Ryan-hub-bit/icflownet_artifact"]],
];

for (const file of ["index.html", "zh/index.html", "publications/index.html", "zh/publications/index.html"]) {
  test(`${file} links each first-author paper to its paper, code and project page`, async () => {
    const html = await readFile(out(file), "utf8");
    const articles = [...html.matchAll(/<article class="publication">([\s\S]*?)<\/article>/g)].map(([, article]) => article);
    for (const [slug, , links] of projects) {
      const article = articles.find((entry) => entry.includes(`class="project-page-link" href="/${slug}/"`));
      assert.ok(article, `Missing project page link for ${slug}`);
      assert.ok(!article.includes("AI for"));
      const [title, row, authors] = ["</h3>", 'class="paper-links"', 'class="authors"'].map((part) => article.indexOf(part));
      assert.ok(title < row && row < authors, "The links sit between the title and the authors");
      for (const link of links) assert.ok(article.includes(`href="${link}"`), link);
    }
  });
}

test("each project page exists, with the same topic and links", async () => {
  for (const [slug, topic, links] of projects) {
    const page = await readFile(out(`${slug}/index.html`), "utf8");
    assert.ok(page.includes(`<p class="topic"><b>AI for</b> ${topic}</p>`));
    for (const link of links) {
      // Files stored beside the page are linked by name.
      if (link.startsWith("/")) await access(out(link.slice(1)));
      assert.ok(page.includes(`href="${link.replace(`/${slug}/`, "")}"`), link);
    }
  }
});

test("ICFlowNet shows its media coverage and award between the project page link and the badge", async () => {
  const news = "https://theprimary.com/ai-tech/2026-11-24/icflownet-stripped-binaries";
  for (const file of ["index.html", "zh/index.html", "publications/index.html", "zh/publications/index.html"]) {
    const html = await readFile(out(file), "utf8");
    const row = [...html.matchAll(/<div class="paper-links">([\s\S]*?)<\/div>/g)].map(([, links]) => links).find((links) => links.includes('href="/icflownet/"'));
    const order = ['href="/icflownet/"', `href="${news}"`, 'href="/news/RSTCON.jpg"', 'class="artifact-badge"'].map((part) => row.indexOf(part));
    assert.ok(order.every((index, i) => index > (i === 0 ? -1 : order[i - 1])), file);
  }
  await access(out("news/RSTCON.jpg"));
  const page = await readFile(out("icflownet/index.html"), "utf8");
  const [actions, highlights, map] = ['class="actions"', 'class="icf-highlights"', 'id="map"'].map((part) => page.indexOf(part));
  assert.ok(actions < highlights && highlights < map, "The cards sit between the buttons and the map");
  assert.ok(page.includes(`href="${news}"`));
  assert.match(page, /<a class="icf-card icf-award"[^>]*href="\/news\/RSTCON\.jpg"/);
});

test("each project page tells its idea as a self-playing animation that readers can pause or step through", async () => {
  const player = await readFile(out("project-pages/page.js"), "utf8");
  assert.match(player, /auto \? "Pause" : "Play"/);
  assert.match(player, /prefers-reduced-motion/);
  assert.doesNotMatch(player, />(Back|Next)<\/button>/);
  assert.match(player, /chapters\.forEach\(\(c, i\) => c\.addEventListener\("click", \(\) => pick\(i\)\)\)/);
  for (const [slug, steps] of [["neucall", ["Build the graph", "Add a data node", "Add positions"]], ["icflownet", ["Missing edges", "Message passing", "Add the code hub", "Add the data hub", "Share one model"]], ["numanchor", ["It changes", "Where is it?", "It stays"]]]) {
    const page = await readFile(out(`${slug}/index.html`), "utf8");
    assert.ok(page.includes("makePlayer("), slug);
    for (const step of steps) assert.ok(page.includes(`name: "${step}"`), `${slug}: ${step}`);
  }
});
