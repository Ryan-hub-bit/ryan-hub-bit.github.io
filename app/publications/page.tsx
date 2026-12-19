import type { Metadata } from "next";
import PublicationsContent from "../publications-content";

export const metadata: Metadata = {
  title: "Publications | Kun Liu",
  description: "Full publication list of Kun Liu, including authors, venues, conference dates, and acceptance rates.",
  alternates: {
    canonical: "/publications/",
    languages: { en: "/publications/", "zh-CN": "/zh/publications/", "x-default": "/publications/" },
  },
  openGraph: { title: "Publications | Kun Liu", url: "/publications/" },
  twitter: { title: "Publications | Kun Liu" },
};

export default function Publications() {
  return <PublicationsContent language="en" />;
}
