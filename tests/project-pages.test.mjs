import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const out = (file) => new URL(`../out/${file}`, import.meta.url);
const projects = [
  ["numanchor", "understanding machine code", "机器码理解", ["https://arxiv.org/abs/2610.29027", "https://github.com/Ryan-hub-bit/numAnchor27", "https://zenodo.org/records/19748674"]],
  ["neucall", "finding call targets", "调用目标识别", ["/neucall/neucall-icse27.pdf", "https://zenodo.org/records/17559057"]],
  ["icflownet", "program mapping", "程序地图补全", ["https://arxiv.org/abs/2609.03280", "https://github.com/Ryan-hub-bit/icflownet_artifact"]],
];

for (const file of ["index.html", "zh/index.html", "publications/index.html", "zh/publications/index.html"]) {
  test(`${file} links each first-author paper to its paper, code and project page`, async () => {
    const html = await readFile(out(file), "utf8");
    const articles = [...html.matchAll(/<article class="publication">([\s\S]*?)<\/article>/g)].map(([, article]) => article);
    for (const [slug, topic, topicZh, links] of projects) {
      const article = articles.map((entry) => entry.replace(/<!--[\s\S]*?-->/g, "")).find((entry) => entry.includes(`class="project-page-link" href="/${slug}/"`));
      assert.ok(article, `Missing project page link for ${slug}`);
      const label = `<strong>AI for ${file.startsWith("zh/") ? topicZh : topic}</strong>`;
      const order = ["</h3>", 'class="paper-links"', label, "<a ", 'class="authors"'].map((part) => article.indexOf(part));
      assert.ok(order[0] >= 0 && order.every((index, i) => i === 0 || index > order[i - 1]), "The topic and links sit between the title and the authors");
      for (const link of links) assert.ok(article.includes(`href="${link}"`), link);
    }
  });
}

test("each project page exists, with the same topic and links", async () => {
  for (const [slug, topic, , links] of projects) {
    const page = await readFile(out(`${slug}/index.html`), "utf8");
    assert.ok(page.includes(`<p class="topic"><b>AI for</b> ${topic}</p>`));
    for (const link of links) {
      // Files stored beside the page are linked by name.
      if (link.startsWith("/")) await access(out(link.slice(1)));
      assert.ok(page.includes(`href="${link.replace(`/${slug}/`, "")}"`), link);
    }
  }
});
