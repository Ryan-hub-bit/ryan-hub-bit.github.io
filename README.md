# Academic Homepage

A minimal, responsive academic homepage built with Next.js and configured for automatic deployment to GitHub Pages.

## Edit your information

Most content is in `app/home-content.tsx` (shared by the English and Chinese pages) and `app/publication-list.tsx`. See `CONTENT_GUIDE.md` for details.

## Local preview

This project uses [pnpm](https://pnpm.io/) (the same as the deploy workflow).

```bash
pnpm install
pnpm dev
```

To check a production build:

```bash
pnpm build
pnpm test
```

Open `http://localhost:3000`.

## Publish on GitHub Pages

1. Create a GitHub repository and push this project to its `main` branch.
2. Open the repository's **Settings → Pages**.
3. Set **Source** to **GitHub Actions**.
4. The included workflow builds and publishes the site after every push.

Both user-site repositories (`username.github.io`) and ordinary project repositories are supported.

The bilingual "Last updated" footer is generated during each production build
using the current month in `America/Chicago`. Every push to `main` rebuilds and
publishes it automatically; visitors' clocks do not affect the displayed month.
