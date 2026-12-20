import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const en = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
const zh = await readFile(new URL("../out/zh/index.html", import.meta.url), "utf8");
const main = (html) => html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0] ?? "";
const text = (html) => main(html).replace(/<!--.*?-->|<[^>]+>/g, "");
const attributes = (tag) => Object.fromEntries(
  [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((match) => [match[1], match[2]]),
);
const links = (html) => [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => attributes(tag));

test("exports both language pages with reciprocal, accessible switch links", () => {
  for (const [html, lang, target, label, buttonText] of [
    [en, "en", "/zh/", "切换到中文", "中"],
    [zh, "zh-CN", "/", "Switch to English", "EN"],
  ]) {
    assert.match(main(html), new RegExp(`<main[^>]*lang="${lang}"`));
    const switchLink = main(html).match(/<a\b[^>]*class="language-switch"[^>]*>[\s\S]*?<\/a>/)?.[0];
    assert.ok(switchLink);
    assert.equal(attributes(switchLink).href, target);
    assert.equal(attributes(switchLink)["aria-label"], label);
    assert.ok(switchLink.includes(`>${buttonText}</a>`));
  }
});

test("offers an accessible enabled CV PDF link in both languages", () => {
  for (const [html, label] of [
    [en, "View CV (PDF)"],
    [zh, "查看简历（PDF）"],
  ]) {
    const cvLinks = [...main(html).matchAll(/(<a\b[^>]*>)([\s\S]*?)<\/a>/g)]
      .filter(([, tag]) => attributes(tag).href === "/cv.pdf");
    assert.equal(cvLinks.length, 1, "There must be exactly one CV PDF link");
    const [, tag, content] = cvLinks[0];
    const cv = attributes(tag);
    assert.equal(cv.class, "social-link");
    assert.equal(cv["aria-label"], label);
    assert.equal(cv.title, label);
    assert.equal(cv.target, "_blank");
    assert.ok(cv.rel?.split(/\s+/).includes("noreferrer"));
    assert.notEqual(cv["aria-disabled"], "true");
    assert.notEqual(cv.tabindex, "-1");
    assert.notEqual(cv.role, "img");
    assert.doesNotMatch(tag, /\sdisabled(?:\s|=|>)/i);
    const icon = content.match(/<svg\b[^>]*>/)?.[0];
    assert.ok(icon, "The CV link must retain its icon");
    assert.equal(attributes(icon)["aria-hidden"], "true");
    assert.doesNotMatch(main(html), /CV coming soon|简历即将上线/);
  }
});

test("exports the CV PDF without changing its contents", async () => {
  const [source, exported] = await Promise.all([
    readFile(new URL("../public/cv.pdf", import.meta.url)),
    readFile(new URL("../out/cv.pdf", import.meta.url)),
  ]);
  assert.equal(source.toString("ascii", 0, 5), "%PDF-");
  assert.deepEqual(exported, source);
});

test("translates every main content section, including the newest remote updates", () => {
  for (const heading of ["关于我", "研究方向", "最新动态", "精选论文", "海报展示", "近期报告", "获奖情况", "教学经历", "学术服务"]) {
    assert.match(zh, new RegExp(`<h2[^>]*>${heading}</h2>`));
  }
  for (const phrase of ["博士候选人", "博士学习的最后一年", "自主 AI 智能体", "第一名"]) {
    assert.ok(text(zh).includes(phrase), phrase);
  }
  assert.ok(text(en).includes("Ph.D. Candidate"));
  assert.ok(text(en).includes("I am a final-year Ph.D. candidate"));
  assert.ok(text(en).includes("I won 1st place"));
  assert.match(main(en), /<h2\b[^>]*>Recent Talks<\/h2>/);
  assert.ok(text(en).includes("Teaching"));
});

test("omits the job-market notice from both homepages", () => {
  for (const [html, notice] of [
    [en, "I am actively seeking postdoctoral and tenure-track assistant professor positions."],
    [zh, "我正在积极寻找博士后及长聘轨助理教授职位。"],
  ]) {
    assert.ok(!text(html).includes(notice), notice);
    assert.ok(!main(html).includes("opportunity-notice"));
  }
});

test("wraps all recent talk titles in straight double quotation marks in both languages", () => {
  for (const [html, expectedTitles] of [
    [en, [
      "Mapping What Software Hides, Before Attackers Do",
      "Building More Reliable Program Maps from Stripped Binaries",
      "Can AI Reverse-Engineer Everything?",
    ]],
    [zh, [
      "抢在攻击者之前，绘出软件隐藏的路径",
      "从去符号二进制程序中构建更可靠的程序图",
      "AI 能逆向一切吗？",
    ]],
  ]) {
    const section = main(html).match(/<section[^>]*id="invited-talks"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section);
    const titles = [...section.matchAll(/<(a|span)\b[^>]*class="entry-title"[^>]*>([\s\S]*?)<\/\1>/g)]
      .map(([, , title]) => title.replace(/<!--[\s\S]*?-->/g, "").trim());
    assert.deepEqual(titles, expectedTitles.map((title) => "&quot;" + title + "&quot;"));
  }
});

test("places Recent Talks below Awards with the linked Tulane 3MT talk first in both languages", () => {
  const plain = (html) => html.replace(/<!--.*?-->|<[^>]+>/g, "").trim();
  for (const [html, title, event, date, photos, captions] of [
    [en, "Mapping What Software Hides, Before Attackers Do", "Three Minute Thesis (3MT), Tulane University", ", Nov. 2026", "Photos", ["Certificate", "Portrait", "Group photo", "On stage"]],
    [zh, "抢在攻击者之前，绘出软件隐藏的路径", "杜兰大学三分钟论文演讲（3MT）", "，2026 年 11 月", "照片", ["参赛证书", "个人肖像", "活动合照", "演讲现场"]],
  ]) {
    const section = main(html).match(/<section[^>]*id="awards"[^>]*>[\s\S]*?<\/section>\s*<section[^>]*id="invited-talks"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section);
    const firstEntry = section.match(/<li>([\s\S]*?)<\/li>/)?.[1];
    assert.ok(firstEntry);
    const talkLinks = [...firstEntry.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)];
    assert.equal(talkLinks.length, 2);
    assert.equal(attributes(talkLinks[0][1]).class, "entry-title");
    assert.deepEqual(
      talkLinks.map(([, tag, content]) => [plain(content), attributes(tag).href]),
      [
        ["&quot;" + title + "&quot;", "https://ogps.tulane.edu/sites/default/files/2026-2027/3MT%2011-11-26%20Full%20Program.pdf#page=4"],
        [event, "https://ogps.tulane.edu/three-minute-thesis"],
      ],
    );
    const photosButton = firstEntry.match(/(<button\b[^>]*class="talk-photos-link"[^>]*>)([^<]*)<\/button>/);
    assert.ok(photosButton);
    assert.equal(attributes(photosButton[1])["aria-haspopup"], "dialog");
    assert.equal(photosButton[2], photos);

    const gallery = firstEntry.match(/(<dialog\b[^>]*class="image-dialog photo-gallery-dialog"[^>]*>)([\s\S]*?)<\/dialog>/);
    assert.ok(gallery);
    assert.doesNotMatch(gallery[1], /\sopen(?:[\s=>])/);
    const cards = [...gallery[2].matchAll(/(<button\b[^>]*class="photo-gallery-card"[^>]*>)([\s\S]*?)<\/button>/g)];
    assert.deepEqual(cards.map(([, , content]) => plain(content)), captions);
    const imageSources = cards.map(([, button, content]) => {
      assert.equal(attributes(button)["aria-haspopup"], "dialog");
      const image = content.match(/<img\b[^>]*>/)?.[0];
      assert.ok(image);
      assert.equal(attributes(image).loading, "lazy");
      return attributes(image).src;
    });
    assert.deepEqual(imageSources, [
      "/talks/3mt-certificate-thumb.webp",
      "/talks/3mt-portrait-thumb.webp",
      "/talks/3mt-group-thumb.webp",
      "/talks/3mt-presentation-thumb.webp",
    ]);
    assert.doesNotMatch(firstEntry.replace(gallery[0], ""), /<(?:img|picture)\b/i);
    assert.ok(plain(firstEntry).endsWith(date), date);
  }
});

test("exports the cropped 3MT certificate unchanged as a landscape PNG", async () => {
  const [source, exported] = await Promise.all([
    readFile(new URL("../public/talks/3mt-certificate-cropped.png", import.meta.url)),
    readFile(new URL("../out/talks/3mt-certificate-cropped.png", import.meta.url)),
  ]);
  assert.deepEqual(exported, source);
  assert.ok(source.length >= 24);
  assert.deepEqual(source.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  assert.equal(source.readUInt32BE(8), 13);
  assert.equal(source.toString("ascii", 12, 16), "IHDR");
  const width = source.readUInt32BE(16);
  const height = source.readUInt32BE(20);
  assert.ok(height > 0 && width > height, "certificate must have landscape dimensions");
});

test("lists the Wuhan University school and October 2026 talk after RSTCON in both languages", () => {
  for (const [html, title, removedSubtitle, institution, date] of [
    [en, "Can AI Reverse-Engineer Everything?", "From Incomplete Program Maps to More Reliable Binary Analysis", "School of Cyber Science and Engineering, Wuhan University", "Oct. 2026"],
    [zh, "AI 能逆向一切吗？", "从不完整的程序地图到更可靠的二进制分析", "武汉大学国家网络安全学院", "2026 年 10 月"],
  ]) {
    const section = main(html).match(/<section[^>]*id="invited-talks"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section);
    const entries = [...section.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => match[1]);
    assert.equal(entries.length, 3);
    assert.ok(entries[1].includes("RSTCON"));
    assert.ok(entries[1].includes("2026"));
    assert.ok(entries[2].includes(title));
    assert.ok(!entries[2].replace(/<!--.*?-->|<[^>]+>/g, "").includes(removedSubtitle), removedSubtitle);
    assert.ok(entries[2].includes(institution));
    assert.ok(entries[2].includes(date));
    for (const entry of entries.slice(1)) {
      assert.ok(entry.replace(/<!--.*?-->|<[^>]+>/g, "").trim().endsWith(date), date);
    }
  }
});

test("lists teaching terms chronologically in both languages", () => {
  for (const [html, terms] of [
    [en, "(Spring 2026, Fall 2026)"],
    [zh, "（2026 年春季、2026 年秋季）"],
  ]) {
    const teaching = main(html).match(/<section\b[^>]*id="teaching"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(teaching);
    assert.ok(teaching.replace(/<!--.*?-->|<[^>]+>/g, "").includes(terms), terms);
  }
});

test("lists program committees first and workshop reviewing separately in both languages", () => {
  const plain = (html) => html.replace(/<!--.*?-->|<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  const rawEntries = (html) => [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, item]) => item);
  const entries = (html) => rawEntries(html).map(plain);

  for (const [html, headings] of [
    [en, ["Conference Program Committee", "Conference Poster Committee", "Conference External Reviewer", "Conference Workshop Reviewer", "Journal Reviewer"]],
    [zh, ["会议程序委员会", "会议海报评审委员会", "会议外部审稿人", "会议研讨会审稿人", "期刊审稿"]],
  ]) {
    const service = main(html).match(/<section\b[^>]*id="service"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(service);
    assert.doesNotMatch(plain(service), /Research Assistant|科研助理/);

    const [, ...groups] = service.split(/<h3\b[^>]*>([\s\S]*?)<\/h3>/g);
    assert.deepEqual(groups.filter((_, index) => index % 2 === 0).map(plain), headings);
    const [, programCommittee, , poster, , review, , workshop, , journal] = groups;
    assert.deepEqual(
      [...service.matchAll(/<ul\b[^>]*>/g)].map(([tag]) => attributes(tag).class),
      ["compact-entry-list", "compact-entry-list service-poster-list", "compact-entry-list", "compact-entry-list", "compact-entry-list"],
    );
    assert.deepEqual(entries(programCommittee), [
      "IEEE/ACM International Conference on Automated Software Engineering (ASE), 2027",
      "ACM SIGSOFT International Symposium on Software Testing and Analysis (ISSTA), 2027",
      "USENIX Security Symposium Artifact Evaluation (USENIX Security AE), 2027",
      "USENIX WOOT Conference on Offensive Technologies, 2027",
    ]);
    assert.deepEqual(entries(poster), [
      "Network and Distributed System Security Symposium (NDSS), 2027",
    ]);
    assert.deepEqual(entries(review), [
      "USENIX Security Symposium (USENIX Sec), 2024, 2025, 2026, 2027",
      "ACM SIGPLAN Conference on Programming Language Design and Implementation (PLDI), 2026",
    ]);
    assert.doesNotMatch(review, /<(?:a|strong|b|font)\b/i);
    assert.doesNotMatch(review, /\bstyle\s*=|\bfont-size\s*[:=]/i);

    const posterEntry = rawEntries(poster)[0];
    assert.doesNotMatch(posterEntry, /<(?:a|strong|b)\b/i);
    assert.deepEqual(entries(workshop), ["AAAI Workshop on Agentic Software Engineering (AgenticSE), 2027"]);
    assert.deepEqual(entries(journal), ["Computers &amp; Security 2026"]);
  }
});

test("keeps publication order, authors, equal contributions, and numeric evidence consistent in both languages", () => {
  const plain = (markup) => markup.replace(/<!--[\s\S]*?-->|<[^>]+>/g, "").trim();
  const titles = (html) => [...html.matchAll(/<h3 lang="en">([\s\S]*?)<\/h3>/g)].map((match) => match[1]);
  const authors = (html) => [...html.matchAll(/<p class="authors" lang="en">([\s\S]*?)<\/p>/g)].map((match) => match[1].replace(/<span class="author-note">[\s\S]*?<\/span>/g, ""));
  assert.equal(titles(en).length, 6);
  assert.deepEqual(titles(zh), titles(en));
  assert.deepEqual(titles(en).map((heading) => plain(
    heading.replace(/<span\b[^>]*class="(?:publication-venue-label|artifact-badge)"[^>]*>[\s\S]*?<\/span>/g, ""),
  )), [
    "Beyond Tokens: NumAnchor for Address-Grounded Numeric Operand Representation in Assembly Language Models",
    "NeuCall: Cross-Reference Graph Learning for Binary-Only Indirect-Call Target Refinement",
    "Towards Faithful Parameter Analysis for Detecting Misuses of Java Cryptographic APIs",
    "Long-Range Indirect Control-Flow Prediction in Stripped Binaries via Dual Virtual Hubs and Multi-Task Graph Learning",
    "Addresses Are Not Tokens: Grounding Numeric Operands in Learned Binary Analysis",
    "Towards Taming Indirect Control Flow in Binaries with Multi-Task Graph Learning",
  ]);
  assert.equal(authors(en).length, 4);
  assert.deepEqual(authors(zh), authors(en));
  for (const [html, note] of [[en, "† Equal contribution."], [zh, "† 共同第一作者。"]]) {
    const authorLines = authors(html);
    assert.deepEqual(authorLines.map((line) => plain(line.replace(/<sup\b[^>]*>[\s\S]*?<\/sup>/g, ""))), [
      "Kun Liu, Keith Mitchell, Xin Hu, Jiangcheng Yu, Chenke Luo, Zhengming Ding, Haotian Zhang, and Jiang Ming",
      "Kun Liu, Haotian Zhang, Cristian Garces, Chenke Luo, Yu Lei, and Jiang Ming",
      "Lige Zhan, Yafei He, Kun Liu, Yu Nie, Letian Sha, Jiang Ming, Guojun Peng, and Jianming Fu",
      "Kun Liu, Zhengming Ding, Chenke Luo, Tianyi Xu, Zizhan Zheng, Haotian Zhang, and Jiang Ming",
    ]);
    const equalContributors = authorLines.map((line) =>
      [...line.matchAll(/<span\b[^>]*>([\s\S]*?)<\/span>/g)]
        .filter(([, author]) => /<sup\b[^>]*>†<\/sup>/.test(author))
        .map(([, author]) => plain(author.split(/<sup\b/)[0])),
    );
    assert.deepEqual(equalContributors, [[], ["Kun Liu", "Haotian Zhang"], [], []]);
    assert.equal([...authorLines[1].matchAll(/<sup\b/g)].length, 2);
    const section = main(html).match(/<section\b[^>]*id="publications"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section);
    const articles = [...section.matchAll(/<article\b[^>]*class="publication"[^>]*>([\s\S]*?)<\/article>/g)]
      .map(([, article]) => article);
    const notes = [...section.matchAll(/<span\b[^>]*class="author-note"[^>]*>([\s\S]*?)<\/span>/g)]
      .map(([, content]) => plain(content));
    assert.deepEqual(notes, [note]);
    const neuCallAuthors = articles[1].match(/<p\b[^>]*class="authors"[^>]*>([\s\S]*?)<\/p>/)?.[1];
    assert.ok(neuCallAuthors);
    assert.ok(neuCallAuthors.includes(`<span class="author-note">${note}</span>`));
    const beforeNote = neuCallAuthors.split('<span class="author-note">')[0];
    assert.ok(plain(beforeNote).includes("Jiang Ming"));
    assert.ok(plain(neuCallAuthors).endsWith(note));
    assert.ok(text(html).includes("5.0%=119/2375"));
    assert.equal([...text(html).matchAll(/16\.7%/g)].length, 2);
    assert.ok(text(html).includes("8.4%=183/2188 (Cycle B)"));
    assert.ok(text(html).includes("kliu14 [AT] tulane.edu"));
    assert.ok(!main(html).includes("mailto:"));
  }
});

test("uses published wording for CCS 2026 and forthcoming wording for ICSE 2027 in both languages", () => {
  for (const [html, ccsPrefix, icsePrefix, directLabel, acceptanceLabel, icseLocation, icseDate] of [
    [en, "In ", "To appear in ", "Direct acceptance rate:", "Acceptance rate:", "Dublin, Ireland", "April 25–May 1, 2027"],
    [zh, "发表于 ", "即将发表于 ", "直接录用率：", "录用率：", "爱尔兰都柏林", "2027 年 4 月 25 日至 5 月 1 日"],
  ]) {
    const section = main(html).match(/<section\b[^>]*id="publications"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(section);
    assert.doesNotMatch(section, /Overall|总体/);
    const articles = [...section.matchAll(/<article\b[^>]*class="publication"[^>]*>([\s\S]*?)<\/article>/g)]
      .map(([, article]) => article);
    for (const [title, expectedPrefix, rateLabel, rate] of [
      ["Beyond Tokens: NumAnchor for Address-Grounded Numeric Operand Representation in Assembly Language Models", icsePrefix, directLabel, "5.0%"],
      ["NeuCall: Cross-Reference Graph Learning for Binary-Only Indirect-Call Target Refinement", icsePrefix, acceptanceLabel, "16.7%"],
      ["Long-Range Indirect Control-Flow Prediction in Stripped Binaries via Dual Virtual Hubs and Multi-Task Graph Learning", ccsPrefix, directLabel, "8.4%"],
      ["Towards Faithful Parameter Analysis for Detecting Misuses of Java Cryptographic APIs", icsePrefix, acceptanceLabel, "16.7%"],
    ]) {
      const article = articles.find((entry) => entry.includes(title));
      assert.ok(article, title);
      const venue = article.match(/<p\b[^>]*class="venue"[^>]*>([\s\S]*?)<\/p>/)?.[1];
      assert.ok(venue, title + " venue");
      const prefix = venue.split(/<em\b/)[0].replace(/<!--[\s\S]*?-->/g, "");
      assert.equal(prefix, expectedPrefix, title + " venue prefix");
      const venueText = venue.replace(/<!--[\s\S]*?-->|<[^>]+>/g, "");
      assert.ok(venueText.includes(`${rateLabel}${html === en ? " " : ""}${rate}`), title + " acceptance rate");
      if (expectedPrefix === icsePrefix) {
        assert.ok(venueText.includes("Proceedings of the 49th IEEE/ACM International Conference on Software Engineering"));
        assert.ok(!venueText.includes(icseLocation));
        assert.ok(!venueText.includes(icseDate));
      }
    }
  }
});

test("renders compact, bracket-free venue labels for both publications and posters", () => {
  for (const html of [en, zh]) {
    const labels = [...main(html).matchAll(/<span\b[^>]*class="publication-venue-label"[^>]*>([^<]*)<\/span>/g)]
      .map(([, label]) => label.replace(/&#x27;|&#39;|&apos;/gi, "'"));
    assert.deepEqual(labels, ["ICSE '27", "ICSE '27", "ICSE '27", "CCS '26", "USENIX Sec '26", "PLDI '26 SRC"]);
  }
});

test("shows five current news entries and keeps the two older posters in the localized collapsed archive", () => {
  const plain = (markup) => markup.replace(/<!--[\s\S]*?-->|<[^>]+>/g, "").replace(/&amp;/g, "&");
  for (const [html, label, expectedNewsText, pldiLabel] of [
    [en, "More news", [
      "Two papers were accepted to ICSE 2027 after major revision.",
      "Invited as PC/reviewer (ASE, ISSTA, USENIX Sec(AE), NDSS (Poster), USENIX WOOT & AAAI AgenticSE), 2027.",
      "I won 1st place in the Ph.D. Student Research Competition at RSTCON 2026. Featured by Tulane SSE.",
      "One paper was directly accepted to ICSE 2027.",
      "One paper was directly accepted to ACM CCS 2026 (Cycle B). Featured in Primary News.",
      "One poster was accepted to USENIX Security 2026. See you in Baltimore!",
      "One poster was accepted to the PLDI Student Research Competition (SRC). See you in Denver!",
    ], "PLDI Student Research Competition (SRC)"],
    [zh, "更多动态", [
      "两篇论文经大修后被 ICSE 2027 录用。",
      "受邀担任 PC／审稿人（ASE、ISSTA、USENIX Sec(AE)、NDSS (Poster)、USENIX WOOT 及 AAAI AgenticSE），2027。",
      "我在博士生科研竞赛中获得第一名，赛事：RSTCON 2026。相关报道：Tulane SSE。",
      "一篇论文被 ICSE 2027 直接录用。",
      "一篇论文被 ACM CCS 2026（Cycle B）直接录用。相关报道：Primary News。",
      "一项海报展示被 USENIX Security 2026 接收。巴尔的摩见！",
      "一项海报展示被 PLDI 学生科研竞赛（SRC）接收。丹佛见！",
    ], "PLDI 学生科研竞赛（SRC）"],
  ]) {
    const news = main(html).match(/<section[^>]*id="news"[^>]*>([\s\S]*?)<\/section>/)?.[1];
    assert.ok(news);
    assert.equal([...news.matchAll(/<time\b/g)].length, 7);
    const lists = [...news.matchAll(/<ul\b[^>]*class="news-list"[^>]*>([\s\S]*?)<\/ul>/g)]
      .map(([, content]) => [...content.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, entry]) => entry));
    assert.deepEqual(lists.map((entries) => entries.length), [5, 2]);
    const entries = lists.flat();
    const contents = entries.map((entry) => {
      const content = entry.match(/<span\b[^>]*class="news-entry-content"[^>]*>([\s\S]*)<\/span>/)?.[1];
      assert.ok(content);
      return content;
    });
    assert.deepEqual(contents.map(plain), expectedNewsText);
    assert.deepEqual(entries.map((entry) => attributes(entry.match(/<time\b[^>]*>/)?.[0] ?? "").dateTime), [
      "2026-12", "2026-11", "2026-10", "2026-10", "2026-07", "2026-07", "2026-04",
    ]);
    const latestEntry = entries[0];
    assert.match(latestEntry, /<time\b[^>]*dateTime="2026-12"/);
    assert.doesNotMatch(contents[0], /<strong\b/);
    assert.doesNotMatch(entries[1], /<strong\b/);
    for (const content of contents.slice(3, 5)) {
      assert.deepEqual(
        [...content.matchAll(/<strong\b[^>]*>([\s\S]*?)<\/strong>/g)].map(([, bold]) => plain(bold)),
        [html === en ? "directly" : "直接"],
      );
    }
    const entryLinks = entries.map((entry) =>
      [...entry.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(([, tag, content]) => {
        const { href, target, rel } = attributes(tag);
        return [content.replace(/<!--.*?-->|<[^>]+>/g, ""), href, target, rel];
      }),
    );
    assert.deepEqual(entryLinks[0], [
      ["ICSE 2027", "https://conf.researchr.org/track/icse-2027/icse-2027-research-track", "_blank", "noreferrer"],
    ]);
    assert.deepEqual(entryLinks[1], [
      ["ASE", "https://conf.researchr.org/track/ase-2027/ase-2027-research-track", "_blank", "noreferrer"],
      ["ISSTA", "https://conf.researchr.org/track/issta-2027/issta-2027-research-papers", "_blank", "noreferrer"],
      ["USENIX Sec(AE)", "https://www.usenix.org/conference/usenixsecurity27/call-for-artifacts", "_blank", "noreferrer"],
      ["NDSS (Poster)", "https://www.ndss-symposium.org/ndss2027/submissions/call-for-posters/", "_blank", "noreferrer"],
      ["USENIX WOOT", "https://www.usenix.org/conference/woot27", "_blank", "noreferrer"],
      ["AAAI AgenticSE", "https://agenticse-aaai.github.io/", "_blank", "noreferrer"],
    ]);
    const conferenceLinks = [
      ["RSTCON 2026", "https://rstcon.org/2026"],
      ["ICSE 2027", "https://conf.researchr.org/track/icse-2027/icse-2027-research-track"],
      ["ACM CCS 2026", "https://www.sigsac.org/ccs/CCS2026/index.html"],
      ["USENIX Security 2026", "https://www.usenix.org/conference/usenixsecurity26"],
      [pldiLabel, "https://pldi26.sigplan.org/track/pldi-2026-src"],
    ];
    for (const [index, [conferenceLabel, url]] of conferenceLinks.entries()) {
      assert.deepEqual(
        entryLinks[index + 2].filter(([linkLabel]) => linkLabel === conferenceLabel),
        [[conferenceLabel, url, "_blank", "noreferrer"]],
      );
    }
    assert.match(news, /<div[^>]*hidden=""/);
    assert.match(news, /aria-expanded="false"/);
    assert.ok(news.includes(label));
  }
});

test("exports separate canonical URLs and bilingual search metadata", () => {
  assert.equal(links(zh).find((link) => link.rel === "canonical")?.href, "https://ryan-hub-bit.github.io/zh/");
  assert.match(zh, /<title>刘坤\u2003\|\u2003欢迎！<\/title>/);
  for (const html of [en, zh]) {
    assert.ok(links(html).some((link) => link.hrefLang === "zh-CN" && link.href === "https://ryan-hub-bit.github.io/zh/"));
    assert.ok(links(html).some((link) => link.hrefLang === "en" && link.href === "https://ryan-hub-bit.github.io/"));
  }
});
