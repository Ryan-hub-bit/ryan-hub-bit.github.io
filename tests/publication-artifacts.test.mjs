import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const CCS_TITLE = "Long-Range Indirect Control-Flow Prediction in Stripped Binaries via Dual Virtual Hubs and Multi-Task Graph Learning";
const ICSE_TITLE = "Beyond Tokens: NumAnchor for Address-Grounded Numeric Operand Representation in Assembly Language Models";
const ARTIFACT_TEXT = "🎀 ACM Artifact Badges: Available, Functional";
const ARTIFACT_URL = "https://cs.tulane.edu/~jming/publication/icflownet-ccs26/";

const attributes = (tag) => Object.fromEntries(
  [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1].toLowerCase(), match[2]]),
);
const withoutComments = (html) => html.replace(/<!--[\s\S]*?-->/g, "");
const visibleText = (html) => withoutComments(html).replace(/<[^>]+>/g, "").trim();
const artifactBadges = (html) => [...html.matchAll(/(<span\b[^>]*>)([\s\S]*?)<\/span>/g)]
  .map((match) => ({ attributes: attributes(match[1]), openingTag: match[1], content: match[2], text: visibleText(match[2]), index: match.index }))
  .filter((badge) => badge.attributes.class?.split(/\s+/).includes("artifact-badge"));

test("uses consistent borderless publication and poster spacing", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const declarations = (pattern, label) => {
    const body = css.match(pattern)?.[1];
    assert.ok(body, "Missing " + label + " rule");
    return Object.fromEntries(
      [...body.matchAll(/([\w-]+)\s*:\s*([^;]+);/g)].map(([, property, value]) => [property, value.trim()]),
    );
  };

  assert.deepEqual(declarations(/(?:^|\n)\.publication\s*\{([^}]+)\}/, "base publication"), {
    "margin-bottom": "calc(6 * var(--publication-line-gap))",
    "padding-bottom": "0",
    "border-bottom": "0",
  });
  assert.deepEqual(declarations(/\.publication:last-child\s*\{([^}]+)\}/, "last publication"), {
    "margin-bottom": "var(--section-spacing)",
  });
  assert.deepEqual(declarations(/\.content-section\s*\{([^}]+)\}/, "content section"), {
    "margin-top": "var(--section-spacing)",
  });
  assert.deepEqual(declarations(/\.publication-list\s*\{([^}]+)\}/, "publication list"), {
    "--publication-line-gap": "2.56px",
    "margin-top": "0",
  });
  assert.deepEqual(
    [...css.matchAll(/--section-spacing\s*:\s*([^;]+);/g)].map(([, value]) => value.trim()),
    ["16px", "14px"],
    "Desktop and mobile section-spacing values must stay unchanged",
  );
});

for (const [locale, file] of [["English", "index.html"], ["Chinese", "zh/index.html"]]) {
  test(`${locale} adds a noninteractive English artifact badge only below the CCS title`, async () => {
    const html = await readFile(new URL(`../out/${file}`, import.meta.url), "utf8");
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
    assert.ok(main, "Missing homepage main content");
    const section = main.match(/<section[^>]*id="publications"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section, "Missing publications section");
    const articles = [...section.matchAll(/<article\b[^>]*class="publication"[^>]*>([\s\S]*?)<\/article>/g)]
      .map((match) => match[1]);
    const ccs = articles.find((article) => article.includes(CCS_TITLE));
    const icse = articles.find((article) => article.includes(ICSE_TITLE));
    assert.ok(ccs, "Missing CCS publication");
    assert.ok(icse, "Missing ICSE publication");
    assert.equal(artifactBadges(main).length, 1, "Only the CCS publication should have an artifact badge span");
    assert.equal(artifactBadges(icse).length, 0, "The ICSE publication must remain without an artifact badge");
    assert.equal(visibleText(main).split(ARTIFACT_TEXT).length - 1, 1, "The artifact badge text should appear only once");
    assert.ok(!main.includes(ARTIFACT_URL), "The former artifact URL must not remain in the main markup");
    assert.doesNotMatch(main, /class="[^"]*\bartifact-badge-link\b[^"]*"/, "The former artifact hyperlink must be removed");
    for (const interactive of main.matchAll(/<(a|button)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
      assert.ok(!visibleText(interactive[2]).includes(ARTIFACT_TEXT), "The badge must not be wrapped in a link or button");
    }

    const heading = ccs.match(/(<h3\b[^>]*>)([\s\S]*?)<\/h3>/);
    assert.ok(heading, "Missing CCS publication heading");
    assert.equal(attributes(heading[1]).lang, "en", "The title stays English in both locales");
    const badges = artifactBadges(ccs);
    assert.equal(badges.length, 1, "The CCS publication must have one artifact badge span");
    const [badge] = badges;
    assert.equal(badge.text, ARTIFACT_TEXT);
    assert.equal(badge.attributes.href, undefined, "The badge must not have an href");
    assert.equal(badge.attributes.tabindex, undefined, "The plain-text badge must not enter the tab order");
    assert.doesNotMatch(badge.openingTag, /\s(?:href|tabindex)(?:\s|=|>)/i);
    assert.doesNotMatch(badge.attributes.role ?? "", /(?:^|\s)(?:link|button)(?:\s|$)/i, "The badge must not have an interactive role");
    assert.doesNotMatch(badge.content, /<(?:a|button)\b/i, "The badge must not contain links or buttons");

    assert.ok(visibleText(heading[2]).endsWith(CCS_TITLE), "The CCS title must remain unchanged");
    const headingEnd = heading.index + heading[0].length;
    assert.ok(ccs.slice(headingEnd).startsWith('<div class="paper-links"><a '), "The links must open the line below the title");
    assert.ok(badge.index > ccs.lastIndexOf("</a>"), "The badge must follow the links");
    const authors = ccs.match(/<p\b[^>]*class="authors"[^>]*>/);
    assert.ok(authors, "Missing CCS authors");
    assert.ok(authors.index > badge.index, "The title and artifact badge must precede the authors");

    const icseHeading = icse.match(/<h3\b[^>]*>([\s\S]*?)<\/h3>/)?.[1];
    assert.ok(icseHeading && visibleText(icseHeading).endsWith(ICSE_TITLE), "The ICSE title must remain unchanged");
  });
}
