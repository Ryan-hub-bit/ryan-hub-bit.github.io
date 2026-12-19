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
    assert.ok(home.includes(`class="full-list-button" href="${route}"`));
    assert.ok(full.includes(`href="${homeRoute}#publications"`));
    assert.ok(full.includes(`href="${otherRoute}"`));
    assert.ok(full.includes(`rel="canonical" href="https://ryan-hub-bit.github.io${route}"`));
    const titles = /<h3\b[^>]*>([\s\S]*?)<\/h3>/g;
    const authors = /<p class="authors"[^>]*>([\s\S]*?)<\/p>/g;
    assert.equal(contents(detailed, titles).length, 4);
    assert.deepEqual(contents(detailed, titles), contents(compact, titles));
    assert.deepEqual(contents(detailed, authors), contents(compact, authors));
    const compactVenues = contents(compact, /<p class="venue"[^>]*>([\s\S]*?)<\/p>/g).map(plain);
    const fullVenues = contents(detailed, /<p class="venue"[^>]*>([\s\S]*?)<\/p>/g).map(plain);
    for (const value of [...locations, ...dates]) {
      assert.ok(!compactVenues.join(" ").includes(value));
      assert.ok(fullVenues.join(" ").includes(value));
    }
    for (const [index, rate] of ["5.0%", "16.7%", "16.7%", "8.4%"].entries()) {
      assert.ok(compactVenues[index].includes(rate));
      assert.doesNotMatch(compactVenues[index], /\d+\/\d+|Cycle B/);
    }
    for (const [index, evidence] of ["5.0%=119/2375", "16.7%=396/2375", "16.7%=396/2375", "8.4%=183/2188 (Cycle B)"].entries()) {
      assert.ok(fullVenues[index].includes(evidence));
    }
    assert.ok(plain(contents(detailed, authors)[1]).endsWith(locale === "English" ? "† Equal contribution." : "† 共同第一作者。"));
    assert.ok(fullVenues.every((venue) => venue.includes(locale === "English" ? "Acceptance rate: " : "录用率：")));
    assert.equal(contents(detailed, /class="artifact-badge">([\s\S]*?)<\/span>/g).length, 1);
  });
}
