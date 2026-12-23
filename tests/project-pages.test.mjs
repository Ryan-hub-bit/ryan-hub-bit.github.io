import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const out = (file) => new URL(`../out/${file}`, import.meta.url);
const projects = [
  ["numanchor", "understanding machine code", "机器码理解", ["https://arxiv.org/abs/2610.29027", "https://github.com/Ryan-hub-bit/numAnchor27", "https://zenodo.org/records/19748674"]],
  ["neucall", "finding call targets", "调用目标识别", ["/neucall/neucall-icse27.pdf", "https://zenodo.org/records/17559057"]],
  ["icflownet", "program mapping", "程序地图补全", ["https://arxiv.org/abs/2609.03280", "https://github.com/Ryan-hub-bit/icflownet_artifact"]],
];

for (const [file, language] of [["index.html", "en"], ["zh/index.html", "zh"], ["publications/index.html", "en"], ["zh/publications/index.html", "zh"]]) {
  test(`${file} links each first-author paper to its paper, code and project page`, async () => {
    const html = await readFile(out(file), "utf8");
    const articles = [...html.matchAll(/<article class="publication">([\s\S]*?)<\/article>/g)].map(([, article]) => article);
    for (const [slug, topic, topicZh, links] of projects) {
      const article = articles.find((entry) => entry.includes(`class="project-page-link" href="/${slug}/"`));
      assert.ok(article, `Missing project page link for ${slug}`);
      assert.ok(article.replace(/<!--[\s\S]*?-->/g, "").includes(`<strong>AI for ${language === "zh" ? topicZh : topic}</strong>`));
      for (const link of links) assert.ok(article.includes(`href="${link}"`), link);
    }
  });
}

test("each project page and its homepage figure exist, with the same topic and links", async () => {
  for (const [slug, topic, , links] of projects) {
    await access(out(`project-pages/${slug}.webp`));
    const page = await readFile(out(`${slug}/index.html`), "utf8");
    assert.ok(page.includes(`<p class="topic"><b>AI for</b> ${topic}</p>`));
    for (const link of links) {
      // Files stored beside the page are linked by name.
      if (link.startsWith("/")) await access(out(link.slice(1)));
      assert.ok(page.includes(`href="${link.replace(`/${slug}/`, "")}"`), link);
    }
  }
});
