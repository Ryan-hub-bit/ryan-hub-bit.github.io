const publications = [
  {
    venueLabel: "ICSE'27",
    toAppear: true,
    title:
      "Beyond Tokens: NumAnchor for Address-Grounded Numeric Operand Representation in Assembly Language Models",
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
    venueLabel: "ICSE'27",
    toAppear: true,
    title: "NeuCall: Cross-Reference Graph Learning for Binary-Only Indirect-Call Target Refinement",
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
    venueLabel: "ICSE'27",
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
    venueLabel: "CCS'26",
    toAppear: false,
    title:
      "Long-Range Indirect Control-Flow Prediction in Stripped Binaries via Dual Virtual Hubs and Multi-Task Graph Learning",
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
    venueLabel: "APSEC'26",
    toAppear: true,
    title: "Reassessing Function-Name Recovery in Stripped Binaries: Preprocessing, Metrics, and Reproducibility",
    url: "https://criscgarces.github.io/publication/2026-reassessing-function-name-recovery",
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
  return (
    <div className="publication-list">
      {publications.filter((publication) => detailed || !publication.fullListOnly).map((publication) => (
        <article className="publication" key={publication.title}>
          <div className="paper-details">
            <h3 lang="en">
              <span className="publication-venue-label">{publication.venueLabel}</span>
              {" "}
              {publication.url ? <a href={publication.url} target="_blank" rel="noreferrer">{publication.title}</a> : publication.title}
              {publication.artifact && (
                <>
                  {" "}
                  <span className="artifact-badge">
                    {publication.artifact.label}
                  </span>
                </>
              )}
            </h3>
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
          </div>
        </article>
      ))}
    </div>
  );
}
