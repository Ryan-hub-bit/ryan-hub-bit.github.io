import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (file) => readFile(new URL(`../out/${file}`, import.meta.url), "utf8");
const section = (html) => html.match(/<section\b[^>]*id="publications"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
const contents = (html, pattern) => [...html.matchAll(pattern)].map(([, content]) => content);
const plain = (html) => html.replace(/<!--[\s\S]*?-->|<[^>]+>/g, "");

for (const [locale, homeFile, fullFile, route, homeRoute, otherRoute, locations, dates] of [
  ["English", "index.html", "publications/index.html", "/publications/", "/", "/zh/publications/", ["Dublin, Ireland", "The Hague, the Netherlands"], ["April 25–May 1, 2027", "November 15–19, 2026"]],
  ["Chinese", "zh/index.html", "zh/publications/index.html", "/zh/publications/", "/zh/", "/publications/", ["爱尔兰都柏林", "荷兰海牙"], ["2027 年 4 月 25 日至 5 月 1 日", "2026 年 11 月 15–19 日"]],
]) {
  test(`${locale} links the compact homepage to a complete publication page`, async () => {
    const [home, full] = await Promise.all([read(homeFile), read(fullFile)]);
    const compact = section(home);
    const detailed = section(full);
    const fullListNavigation = `<div class="full-list-navigation"><a class="full-list-button news-toggle" href="${route}"`;
    assert.ok(compact.includes(fullListNavigation));
    assert.ok(compact.indexOf(fullListNavigation) > compact.lastIndexOf("</article>"));
    assert.ok(full.includes(`href="${homeRoute}#publications"`));
    const navigation = full.match(/<nav\b[^>]*class="publications-navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(navigation);
    assert.ok(navigation.includes(`class="news-toggle" href="${homeRoute}#publications"`));
    assert.ok(!navigation.includes(`href="${otherRoute}"`));
    assert.doesNotMatch(navigation, /←|中文/);
    assert.ok(full.includes(`rel="canonical" href="https://ryan-hub-bit.github.io${route}"`));
    const titles = /<h3\b[^>]*>([\s\S]*?)<\/h3>/g;
    const authors = /<p class="authors"[^>]*>([\s\S]*?)<\/p>/g;
    assert.equal(contents(detailed, titles).length, 5);
    assert.ok(compact.includes(locale === "English" ? "Selected Publications" : "精选论文"));
    assert.deepEqual(contents(detailed, titles).slice(0, 4), contents(compact, titles));
    assert.deepEqual(contents(detailed, authors).slice(0, 4), contents(compact, authors));
    const compactVenues = contents(compact, /<p class="venue"[^>]*>([\s\S]*?)<\/p>/g).map(plain);
    const fullVenues = contents(detailed, /<p class="venue"[^>]*>([\s\S]*?)<\/p>/g).map(plain);
    for (const value of [...locations, ...dates]) {
      assert.ok(!compactVenues.join(" ").includes(value));
      assert.ok(fullVenues.join(" ").includes(value));
    }
    for (const [index, rate] of ["5.0%", "16.7%", "16.7%", "8.4%"].entries()) {
      assert.ok(compactVenues[index].includes(rate));
      assert.ok(compactVenues[index].includes(["119/2375", "396/2375", "396/2375", "183/2188"][index]));
    }
    for (const [index, evidence] of ["5.0%=119/2375", "16.7%=396/2375", "16.7%=396/2375", "8.4%=183/2188 (Cycle B)"].entries()) {
      assert.ok(fullVenues[index].includes(evidence));
    }
    assert.ok(plain(contents(detailed, authors)[1]).endsWith(locale === "English" ? "† Equal contribution." : "† 共同第一作者。"));
    for (const [index, venue] of fullVenues.slice(0, 4).entries()) {
      const direct = index === 0 || index === 3;
      const label = locale === "English"
        ? (direct ? "Direct acceptance rate: " : "Acceptance rate: ")
        : (direct ? "直接录用率：" : "录用率：");
      assert.ok(venue.includes(label));
      assert.ok(compactVenues[index].includes(label));
    }
    const apsecTitle = "Reassessing Function-Name Recovery in Stripped Binaries: Preprocessing, Metrics, and Reproducibility";
    assert.ok(!compact.includes(apsecTitle));
    assert.ok(detailed.includes(apsecTitle));
    assert.ok(detailed.includes('href="https://criscgarces.github.io/publication/2026-reassessing-function-name-recovery"'));
    assert.equal(plain(contents(detailed, authors)[4]), "Cristian Garces, Keith Mitchell, Kun Liu, Chenke Luo, Haotian Zhang, and Jiang Ming");
    assert.ok(fullVenues[4].includes("Proceedings of the 33rd Asia-Pacific Software Engineering Conference (APSEC)"));
    assert.ok(fullVenues[4].includes("2026"));
    assert.ok(!fullVenues[4].includes("Acceptance rate"));
    assert.ok(home.includes("Primary News — “Virtual routing hubs map hidden execution routes across stripped software”"));
    assert.equal(contents(detailed, /class="artifact-badge">([\s\S]*?)<\/span>/g).length, 1);
  });
}
