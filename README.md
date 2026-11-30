<p><img src="public/icons/logo.svg" width="64" height="64" alt=""></p>

# IT Career Hub

**Learn. Practice. Succeed.**

A browser-local IT study workspace for students, graduates, and people preparing for entry-level technology roles.

![IT Career Hub dashboard at desktop width in light mode](docs/screenshots/dashboard-light.png)

[Mobile dashboard in dark mode](docs/screenshots/dashboard-mobile-dark.png)

## What you can do

- Follow learning paths, read technical explanations, and save lesson notes and bookmarks.
- Take independent practice exams, review the reasoning behind answers, and schedule flashcard reviews.
- Work through guided labs, a deterministic troubleshooting simulator, and mock interview questions.
- Calculate IPv4 and IPv6 networks, diagram a network, and query a local sample SQLite database.
- Log study time, plan milestones, build a résumé, and track job applications privately.

## Develop locally

Use Node.js 22.12 or higher. From this repository:

```sh
npm ci
npm run dev
```

The frontend uses React, Vite, TypeScript, Tailwind, shadcn/ui dialog composition over Radix, Lucide, Motion, React Router, Zustand, Dexie, and Zod. Route modules load on demand. Mermaid, React Flow, and SQL.js stay out of the main dashboard execution path. No accounts, backend services, or API keys are required.

## Verify and build

```sh
npm run validate
npm run lint
npm run typecheck
npm test
npm run build
npm run verify:build
npm run test:browser
```

The browser suite uses installed Edge on Windows, or Playwright Chromium elsewhere. See [testing](docs/TESTING.md).

## Cloudflare Pages

Connect the IT Career Hub repository to Pages. Use production branch `main`, build command `npm run build`, and output directory `dist`. The build requires no environment variables or Pages Functions. See [deployment](docs/DEPLOYMENT.md).

## Offline and local data

After the production service worker downloads its manifest and assets, bundled learning material and tools can run offline. Source websites require internet access. See [offline behavior](docs/PWA_GUIDE.md).

Progress, notes, applications, résumés, and explicitly saved audio live in this browser’s origin storage. Export backups to move data between devices. Browser data can be erased by clearing the site’s storage. Backup files may contain personal information. See [backup and restore](docs/BACKUP_AND_RESTORE.md).

- [Content inventory](docs/CONTENT_INVENTORY.md)
- [Architecture](ARCHITECTURE.md)
- [Current status](PROGRESS.md)
- [Known limitations](docs/KNOWN_LIMITATIONS.md)
- [Roadmap](ROADMAP.md)
