# Architecture

The application is a frontend-only React and TypeScript SPA built with Vite. Cloudflare Pages can serve the built HTML, hashed assets, manifest, redirects, and headers. The host requires no API routes, server-side infrastructure, credentials, authentication, or paid APIs.

## Code boundaries

| Area                             | Responsibility                                                                                      |
| -------------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/app`                        | App shell, route composition, preferences, service-worker state, and deadline orchestration         |
| `src/pages` and `src/components` | Presentation, accessible dialogs, forms, charts, and routes                                         |
| `src/content`                    | Original lessons, practice items, cards, references, labs, and interview scenarios                  |
| `src/database`                   | Dexie schema, typed repository contracts, backup validation, and transactional session finalization |
| `src/algorithms`                 | Pure calculations, grading, scheduling, streaks, and sorting                                        |
| `src/workers` and `src/tools`    | Bounded regex and SQLite execution and the topology workspace                                       |

React Router resolves internal paths and lazily loads feature pages. Vite also emits separate Mermaid, React Flow, and SQL worker bundles. Zustand stores lightweight preferences. Dexie persists per-origin personal records with compound indexing and per-category Zod validation. Course and achievement totals derive from actual activity. The command palette builds a Fuse index in the browser and optionally includes personal records.

## Persistence and timing

Repository calls are asynchronous and consumers use live queries. Study and exam deadlines are absolute timestamps and remain accurate through a reload. Session finalization writes history and removes the active record in a single IndexedDB transaction. The application performs overdue finalization when it is running or reopened.

## Offline and privacy

A Workbox service worker precaches the bundled site and education assets and supplies SPA fallback on direct navigation. Personal records use browser storage independently from the asset cache. SQLite and regular expressions run in workers with execution limits. The Markdown renderer skips raw HTML and suppresses externally loaded images. Hosted security headers restrict resource origins. Privileged backend integration remains a future, opt-in capability.

- [Database schema](docs/DATABASE_SCHEMA.md)
- [Offline guide](docs/PWA_GUIDE.md)
- [Future integration](docs/FUTURE_BACKEND_INTEGRATION.md)
