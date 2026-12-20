import type { Metadata } from "next";
import Script from "next/script";
import { themeInitScript } from "./theme";
import "./globals.css";

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Kun Liu",
  alternateName: ["Kun Liu Academic Homepage", "刘坤"],
  url: "https://ryan-hub-bit.github.io/",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ryan-hub-bit.github.io"),
  title: "Kun Liu\u2003|\u2003Welcome!",
  applicationName: "Kun Liu",
  description: "Research, publications, news, and academic service of Kun Liu.",
  alternates: {
    canonical: "/",
    languages: { en: "/", "zh-CN": "/zh/", "x-default": "/" },
  },
  icons: {
    icon: { url: "/portrait-icon.png", type: "image/png", sizes: "96x96" },
  },
  openGraph: {
    type: "website",
    siteName: "Kun Liu",
    url: "/",
    locale: "en_US",
    alternateLocale: "zh_CN",
    title: "Kun Liu — Academic Homepage",
    description: "Research, publications, news, and academic service of Kun Liu.",
    images: [{ url: "/og.png", width: 1536, height: 1024, alt: "Kun Liu Academic Homepage" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kun Liu — Academic Homepage",
    description: "Research, publications, news, and academic service of Kun Liu.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&display=swap" />
        <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteStructuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
        <Script id="statcounter-config" strategy="afterInteractive">
          {`var sc_project=13374053;
var sc_invisible=1;
var sc_security="c5358adf";`}
        </Script>
        <Script
          id="statcounter-loader"
          src="https://www.statcounter.com/counter/counter.js"
          strategy="afterInteractive"
          async
        />
        <noscript>
          <div className="statcounter" hidden>
            <a title="Web Analytics" href="https://statcounter.com/" target="_blank" rel="noreferrer">
              <img
                className="statcounter"
                src="https://c.statcounter.com/13374053/0/c5358adf/1/"
                alt=""
                width="1"
                height="1"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </a>
          </div>
        </noscript>
      </body>
    </html>
  );
}
