import type { Metadata } from "next";
import PublicationsContent from "../../publications-content";

export const metadata: Metadata = {
  title: "学术论文 | 刘坤",
  description: "刘坤的完整论文列表，包含作者、会议、地点、日期与接收率。",
  alternates: {
    canonical: "/zh/publications/",
    languages: { en: "/publications/", "zh-CN": "/zh/publications/", "x-default": "/publications/" },
  },
  openGraph: { title: "学术论文 | 刘坤", url: "/zh/publications/", locale: "zh_CN", alternateLocale: "en_US" },
  twitter: { title: "学术论文 | 刘坤" },
};

export default function Publications() {
  return <PublicationsContent language="zh" />;
}
