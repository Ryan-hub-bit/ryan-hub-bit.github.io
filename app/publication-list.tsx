import { Code2, Database, FileText, Globe } from "lucide-react";

const linkIcons = { paper: FileText, code: Code2, data: Database };

type Project = {
  slug: string;
  name: string;
  // Completes the phrase "AI for ...".
  topic: string;
  topicZh: string;
  summary: string;
  summaryZh: string;
  links: { kind: keyof typeof linkIcons; label: string; labelZh: string; url: string }[];
};

type Publication = {
  fullListOnly?: boolean;
  venueLabel: string;
  toAppear: boolean;
  title: string;
  // Papers with a page of their own, stored in public/<slug>/.
  project?: Project;
  artifact?: { label: string };
  authors: string[];
  equalContributionAuthors?: string[];
  venue: string;
  venueLocation: string;
  venueDate: string;
  venueLocationZh: string;
  venueDateZh: string;
  acceptance?: { kind: "direct" | "overall"; cycle?: string; accepted: number; submissions: number };
};

const publications: Publication[] = [
  {
    venueLabel: "ICSE '27",
    toAppear: true,
    title:
      "Beyond Tokens: NumAnchor for Address-Grounded Numeric Operand Representation in Assembly Language Models",
    project: {
      slug: "numanchor",
      name: "NumAnchor",
      topic: "understanding machine code",
      topicZh: "机器码理解",
      summary: "Shows models what the numbers in machine code point to.",
      summaryZh: "让模型知道机器码里的数字指向哪里。",
      links: [
        { kind: "paper", label: "Paper", labelZh: "论文", url: "https://arxiv.org/abs/2610.29027" },
        { kind: "code", label: "Code", labelZh: "代码", url: "https://github.com/Ryan-hub-bit/numAnchor27" },
        { kind: "data", label: "Data", labelZh: "数据", url: "https://zenodo.org/records/19748674" },
      ],
    },
    authors: [
      "Kun Liu",
      "Keith Mitchell",
      "Xin Hu",
      "Jiangcheng Yu",
      "Chenke Luo",
      "Zhengming Ding",
      "Haotian Zhang",
      "Jiang Ming",
    ],
    venue: "Proceedings of the 49th IEEE/ACM International Conference on Software Engineering",
    // Conference dates and location: https://conf.researchr.org/track/icse-2027/icse-2027-research-track
    venueLocation: "Dublin, Ireland",
    venueDate: "April 25–May 1, 2027",
    venueLocationZh: "爱尔兰都柏林",
    venueDateZh: "2027 年 4 月 25 日至 5 月 1 日",
    acceptance: {
      // Initial direct acceptances, excluding major-revision decisions, from the owner's acceptance notice.
      kind: "direct",
      accepted: 119,
      submissions: 2375,
    },
  },
  {
    venueLabel: "ICSE '27",
    toAppear: true,
    title: "NeuCall: Cross-Reference Graph Learning for Binary-Only Indirect-Call Target Refinement",
    project: {
      slug: "neucall",
      name: "NeuCall",
      topic: "finding call targets",
      topicZh: "调用目标识别",
      summary: "Follows shared data to find which function a hidden call will run.",
      summaryZh: "顺着共享数据，找出隐藏的调用会运行哪个函数。",
      links: [
        { kind: "paper", label: "Paper", labelZh: "论文", url: "/neucall/neucall-icse27.pdf" },
        { kind: "code", label: "Code", labelZh: "代码", url: "https://zenodo.org/records/17559057" },
      ],
    },
    authors: [
      "Kun Liu",
      "Haotian Zhang",
      "Cristian Garces",
      "Chenke Luo",
      "Yu Lei",
      "Jiang Ming",
    ],
    equalContributionAuthors: ["Kun Liu", "Haotian Zhang"],
    venue: "Proceedings of the 49th IEEE/ACM International Conference on Software Engineering",
    venueLocation: "Dublin, Ireland",
    venueDate: "April 25–May 1, 2027",
    venueLocationZh: "爱尔兰都柏林",
    venueDateZh: "2027 年 4 月 25 日至 5 月 1 日",
    acceptance: {
      kind: "overall",
      // Derived from the owner's notices: 119 direct + 277 after major revision.
      accepted: 119 + 277,
      submissions: 2375,
    },
  },
  {
    venueLabel: "ICSE '27",
    toAppear: true,
    title: "Towards Faithful Parameter Analysis for Detecting Misuses of Java Cryptographic APIs",
    authors: [
      "Lige Zhan",
      "Yafei He",
      "Kun Liu",
      "Yu Nie",
      "Letian Sha",
      "Jiang Ming",
      "Guojun Peng",
      "Jianming Fu",
    ],
    venue: "Proceedings of the 49th IEEE/ACM International Conference on Software Engineering",
    venueLocation: "Dublin, Ireland",
    venueDate: "April 25–May 1, 2027",
    venueLocationZh: "爱尔兰都柏林",
    venueDateZh: "2027 年 4 月 25 日至 5 月 1 日",
    acceptance: {
      kind: "overall",
      // Derived from the owner's notices: 119 direct + 277 after major revision.
      accepted: 119 + 277,
      submissions: 2375,
    },
  },
  {
    venueLabel: "CCS '26",
    toAppear: false,
    title:
      "Long-Range Indirect Control-Flow Prediction in Stripped Binaries via Dual Virtual Hubs and Multi-Task Graph Learning",
    project: {
      slug: "icflownet",
      name: "ICFlowNet",
      topic: "program mapping",
      topicZh: "程序地图补全",
      summary: "Predicts where hidden jumps land, even across long distances.",
      summaryZh: "预测隐藏的跳转会到哪里，距离很远也可以。",
      links: [
        { kind: "paper", label: "Paper", labelZh: "论文", url: "https://arxiv.org/abs/2609.03280" },
        { kind: "code", label: "Code", labelZh: "代码", url: "https://github.com/Ryan-hub-bit/icflownet_artifact" },
      ],
    },
    artifact: {
      label: "🎀 ACM Artifact Badges: Available, Functional",
    },
    authors: [
      "Kun Liu",
      "Zhengming Ding",
      "Chenke Luo",
      "Tianyi Xu",
      "Zizhan Zheng",
      "Haotian Zhang",
      "Jiang Ming",
    ],
    venue: "Proceedings of the 33rd ACM Conference on Computer and Communications Security",
    // Conference dates and location: https://www.sigsac.org/ccs/CCS2026/
    venueLocation: "The Hague, the Netherlands",
    venueDate: "November 15–19, 2026",
    venueLocationZh: "荷兰海牙",
    venueDateZh: "2026 年 11 月 15–19 日",
    acceptance: {
      kind: "direct",
      cycle: "Cycle B",
      // Count supplied by the site owner: 107 direct acceptances + 76 with shepherding.
      accepted: 183,
      // Submission count supplied by the site owner; not independently verified.
      submissions: 2188,
    },
  },
  {
    fullListOnly: true,
    venueLabel: "APSEC '26",
    toAppear: true,
    title: "Reassessing Function-Name Recovery in Stripped Binaries: Preprocessing, Metrics, and Reproducibility",
    authors: ["Cristian Garces", "Keith Mitchell", "Kun Liu", "Chenke Luo", "Haotian Zhang", "Jiang Ming"],
    venue: "Proceedings of the 33rd Asia-Pacific Software Engineering Conference (APSEC)",
    venueLocation: "",
    venueLocationZh: "",
    venueDate: "2026",
    venueDateZh: "2026 年",
  },
];

export default function PublicationList({ language = "en", detailed = false }: { language?: "en" | "zh"; detailed?: boolean }) {
  const t = (english: string, chinese: string) => language === "zh" ? chinese : english;
  const basePath = process.env.BASE_PATH || "";
  return (
    <div className="publication-list">
      {publications.filter((publication) => detailed || !publication.fullListOnly).map((publication) => (
        <article className="publication" key={publication.title}>
          <div className="paper-details">
            <h3 lang="en">
              <span className="publication-venue-label">{publication.venueLabel}</span>
              {" "}
              {publication.title}
              {publication.artifact && (
                <>
                  {" "}
                  <span className="artifact-badge">
                    {publication.artifact.label}
                  </span>
                </>
              )}
            </h3>
            {publication.project && (
              <p className="paper-topic">
                <strong>AI for {t(publication.project.topic, publication.project.topicZh)}</strong>
                {t(publication.project.summary, publication.project.summaryZh)}
              </p>
            )}
            {publication.authors.length > 0 && (
              <p className="authors" lang="en">
                {publication.authors.map((author, index) => (
                  <span key={author}>
                    {author === "Kun Liu" ? <strong>{author}</strong> : author}
                    {publication.equalContributionAuthors?.includes(author) && <sup>†</sup>}
                    {index < publication.authors.length - 2
                      ? ", "
                      : index === publication.authors.length - 2
                        ? ", and "
                        : ""}
                  </span>
                ))}
                {publication.equalContributionAuthors && (
                  <> <span className="author-note">{t("† Equal contribution.", "† 共同第一作者。")}</span></>
                )}
              </p>
            )}
            <p className="venue">
              {publication.toAppear ? t("To appear in ", "即将发表于 ") : t("In ", "发表于 ")}<em lang="en">{publication.venue}</em>{detailed && <>{publication.venueLocation && <>, {t(publication.venueLocation, publication.venueLocationZh)}</>}, {t(publication.venueDate, publication.venueDateZh)}</>}
              {publication.acceptance && (
                <span className="acceptance-statistics">
                  {publication.acceptance.kind === "direct"
                    ? t(" (Direct acceptance rate: ", "（直接录用率：")
                    : t(" (Acceptance rate: ", "（录用率：")}
                  <strong>
                    {(publication.acceptance.accepted / publication.acceptance.submissions * 100).toFixed(1)}%
                  </strong>
                  {"="}{publication.acceptance.accepted}/{publication.acceptance.submissions}
                  {publication.acceptance.cycle && <> ({publication.acceptance.cycle})</>}
                  {t(")", "）")}
                </span>
              )}{t(".", "。")}
            </p>
            {publication.project && (
              <p className="paper-links">
                {publication.project.links.map(({ kind, label, labelZh, url }) => {
                  const Icon = linkIcons[kind];
                  return (
                    <a key={url} href={url.startsWith("/") ? `${basePath}${url}` : url} target="_blank" rel="noreferrer">
                      <Icon aria-hidden="true" />
                      {t(label, labelZh)}
                    </a>
                  );
                })}
                <a className="project-page-link" href={`${basePath}/${publication.project.slug}/`}>
                  <Globe aria-hidden="true" />
                  {t("Project Page", "项目主页")}
                </a>
              </p>
            )}
          </div>
          {publication.project && (
            <a className="paper-figure" href={`${basePath}/${publication.project.slug}/`} tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`${basePath}/project-pages/${publication.project.slug}.webp`} alt="" width={480} height={320} loading="lazy" />
            </a>
          )}
        </article>
      ))}
    </div>
  );
}
