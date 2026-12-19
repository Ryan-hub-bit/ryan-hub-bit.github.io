import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const images = [
  ["ICSE2027-MajorRevision.png", "ICSE 2027", "ICSE 2027"],
  ["WOOT2027-PC.png", "ISSTA", "ISSTA"],
  ["RSTCON.jpg", "RSTCON 2026", "RSTCON 2026"],
  ["ICSE2027.jpg", "ICSE 2027", "ICSE 2027"],
  ["CCS2026.jpg", "ACM CCS 2026", "ACM CCS 2026"],
  ["Usenix26.jpg", "USENIX Security 2026", "USENIX Security 2026"],
  ["PLDISRC.jpg", "PLDI Student Research Competition", "PLDI 学生科研竞赛"],
];

for (const [locale, file, textIndex] of [["English", "index.html", 1], ["Chinese", "zh/index.html", 2]]) {
  test(`${locale} news maps all seven image previews to the matching entries`, async () => {
    const html = await readFile(new URL(`../out/${file}`, import.meta.url), "utf8");
    const section = html.match(/<section[^>]*id="news"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section);
    const entries = [...section.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => match[1]);
    assert.equal(entries.length, images.length);
    const imageEntries = entries.filter((entry) => /class="news-thumbnail"/.test(entry));
    assert.equal(imageEntries.length, images.length);
    assert.ok(imageEntries[0].includes(locale === "English"
      ? 'aria-label="View image: ICSE 2027 acceptance email after major revision for NeuCall"'
      : 'aria-label="查看图片: NeuCall 经大修后被 ICSE 2027 录用的通知邮件"'));
    assert.ok(imageEntries[1].includes(locale === "English"
      ? 'aria-label="View image: USENIX WOOT 2027 program committee confirmation email"'
      : 'aria-label="查看图片: USENIX WOOT 2027 程序委员会确认邮件"'));
    for (const [index, image] of images.entries()) {
      assert.ok(imageEntries[index].includes(image[textIndex]));
      assert.ok(imageEntries[index].includes(`src="/news/${image[0]}"`));
      const entryMarkup = imageEntries[index].replace(/<!--[\s\S]*?-->/g, "").trim();
      assert.match(entryMarkup, /^<time\b[^>]*>[\s\S]*?<\/time>\s*<span[^>]*class="news-entry-content"[^>]*>/, "The date must remain before the separate news content");
      const content = entryMarkup.match(/<span[^>]*class="news-entry-content"[^>]*>([\s\S]*)<\/span>$/)?.[1];
      assert.ok(content, `Missing news-entry-content for ${image[0]}`);
      const thumbnail = content.match(/(<button[^>]*class="news-thumbnail"[^>]*>)([\s\S]*?)<\/button>/);
      assert.ok(thumbnail, `Missing thumbnail button for ${image[0]}`);
      assert.ok(content.trimStart().startsWith(thumbnail[0]), "The thumbnail must be first inside news-entry-content");
      const proseAfterThumbnail = content.slice(content.indexOf(thumbnail[0]) + thumbnail[0].length).replace(/<[^>]+>/g, "").trim();
      assert.ok(proseAfterThumbnail.includes(image[textIndex]), "The matching news prose must follow the thumbnail");
      assert.match(thumbnail[1], /type="button"/);
      assert.match(thumbnail[1], /aria-haspopup="dialog"/);
      assert.match(thumbnail[1], locale === "English" ? /title="View full-size image"/ : /title="查看完整图片"/);
      assert.match(thumbnail[1], locale === "English" ? /aria-label="View image: [^"]+"/ : /aria-label="查看图片: [^"]+"/);
      assert.match(thumbnail[2], /<img[^>]*class="news-thumbnail-image"/);
      assert.match(thumbnail[2], /<img[^>]*alt=""/);
      assert.match(thumbnail[2], /loading="lazy"/);
      assert.doesNotMatch(thumbnail[2], /<svg\b/);
      const thumbnailContents = thumbnail[2].replace(/<!--[\s\S]*?-->/g, "").trim();
      assert.match(thumbnailContents, /^<img\b[^>]*\/?\s*>$/, "The thumbnail button must contain only its image");
      const visibleText = thumbnailContents.replace(/<[^>]+>/g, "").trim();
      assert.equal(visibleText, "", "The thumbnail must not contain a visible text label");
    }
    assert.match(section, /aria-expanded="false"/);
    assert.match(section, /<div[^>]*hidden=""/);
  });
}

test("all original full-resolution news images are included unchanged in the export", async () => {
  for (const [filename] of images) {
    const original = await readFile(new URL(`../public/news/${filename}`, import.meta.url));
    const exported = await readFile(new URL(`../out/news/${filename}`, import.meta.url));
    assert.ok(original.length > 0);
    assert.deepEqual(exported, original);
    if (filename === "ICSE2027-MajorRevision.png") {
      assert.deepEqual(original.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
      assert.equal(original.toString("ascii", 12, 16), "IHDR");
      assert.equal(original.readUInt32BE(16), 1290);
      assert.equal(original.readUInt32BE(20), 2307);
    }
  }
});
