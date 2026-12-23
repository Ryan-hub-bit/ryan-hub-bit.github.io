# Content guide

The shared English and Chinese homepage content is kept in `app/home-content.tsx`. `app/page.tsx` renders the English homepage, and `app/zh/page.tsx` renders the Chinese version at `/zh/`. Keep both languages in sync when editing the biography, news, teaching, or service entries. Paper titles, author lists, and acceptance counts are shared between both versions.

The top-right language link switches between the two static pages, so the selected language remains available when the page is refreshed. Chinese content is marked with `lang="zh-CN"`; original English paper titles, author lists, and proceedings names retain `lang="en"`.

The default theme follows the visitor’s device clock: light from 07:00 to 18:59, dark otherwise. This does not use location access or the operating system’s appearance setting. The moon/sun button beside the language link overrides the automatic theme; an explicit choice is remembered locally under `kun-liu-theme`, including when changing languages. Colors are defined in `app/globals.css`; the button is in `app/theme-toggle.tsx`. Portraits and news images retain their original colors in both modes.

News images are stored in `public/news/`. Each news item's `image` contains its path, English description, and original pixel dimensions; `imageAltZh` supplies the Chinese description. Keep the inline preview small and image-only, without a separate zoom icon or visible text label. Place the thumbnail first inside `news-entry-content`, before the news sentence, while leaving the date in its separate leading column. The whole thumbnail is a button with a descriptive localized accessible label and clear hover and keyboard-focus styles. It opens a full-image dialog that fits the image to the window by default, with an actual-size toggle and a link to the original. The five newest news items are initially shown; the two older poster updates appear when More news is expanded. Images in this folder are publicly downloadable, so review screenshots for private information before adding them.

- The profile header: name, position, email and affiliation
- The introductory paragraphs: biography and research interests
- `news`: recent academic updates
- `publications`: publication entries
- `project` inside a publication: the Paper/Code links, shown under the title before any artifact badge. Its `slug` names the project page in `public/<slug>/` Optional `mediaUrl` and `awardPhoto` add the Media Coverage and 🏆 Research Award links after Project Page; the ICFlowNet award link opens the certificate photo in a small window until RSTCON lists its winners.
- The Academic Service section: poster committees, external reviews, and journal reviewing, with one list item per venue

## Portrait and CV

The portrait is stored at `public/profile.png`. The CV control in `app/home-content.tsx` opens `public/cv.pdf` in a new tab on both language pages. To update the CV, replace that PDF and rebuild/publish the site; the link does not need to change.

## GitHub Pages

Push the project to a GitHub repository, open **Settings → Pages**, and select **GitHub Actions** as the source. Every push to the `main` branch will publish the latest version.
