import PublicationList from "./publication-list";
import ThemeToggle from "./theme-toggle";

export default function PublicationsContent({ language = "en" }: { language?: "en" | "zh" }) {
  const isChinese = language === "zh";
  const basePath = process.env.BASE_PATH || "";
  const home = `${basePath}${isChinese ? "/zh/" : "/"}#publications`;
  return (
    <main className="page-shell publications-page" lang={isChinese ? "zh-CN" : "en"}>
      <nav className="publications-navigation" aria-label={isChinese ? "页面导航" : "Page navigation"}>
        <a href={home}>{isChinese ? "← 返回主页" : "← Home"}</a>
        <div className="publications-controls">
          <a href={`${basePath}${isChinese ? "/publications/" : "/zh/publications/"}`} hrefLang={isChinese ? "en" : "zh-CN"}>{isChinese ? "English" : "中文"}</a>
          <ThemeToggle language={language} />
        </div>
      </nav>
      <section id="publications" aria-labelledby="publications-title">
        <h1 id="publications-title">{isChinese ? "学术论文 · 完整列表" : "Publications · Full list"}</h1>
        <PublicationList language={language} detailed />
      </section>
    </main>
  );
}
