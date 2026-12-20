import { ArrowLeft } from "lucide-react";
import PublicationList from "./publication-list";
import ThemeToggle from "./theme-toggle";
import { formatLastUpdated } from "./site-updated.mjs";

export default function PublicationsContent({ language = "en" }: { language?: "en" | "zh" }) {
  const isChinese = language === "zh";
  const lastUpdated = formatLastUpdated();
  const basePath = process.env.BASE_PATH || "";
  const home = `${basePath}${isChinese ? "/zh/" : "/"}#publications`;
  return (
    <main className="page-shell publications-page" lang={isChinese ? "zh-CN" : "en"}>
      <nav className="publications-navigation" aria-label={isChinese ? "页面导航" : "Page navigation"}>
        <a className="news-toggle" href={home}>
          <ArrowLeft aria-hidden="true" />
          {isChinese ? "返回" : "Back"}
        </a>
        <ThemeToggle language={language} />
      </nav>
      <section id="publications" aria-labelledby="publications-title">
        <h1 id="publications-title">{isChinese ? "学术论文 · 完整列表" : "Publications · Full list"}</h1>
        <PublicationList language={language} detailed />
      </section>
      <footer>
        <p><time dateTime={lastUpdated.dateTime}>{isChinese ? lastUpdated.zh : lastUpdated.en}</time></p>
      </footer>
    </main>
  );
}
