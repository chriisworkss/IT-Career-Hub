# Testing

Run `npm run validate`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`. The content validator checks structure, uniqueness, references, expected answers in choices, and supported presets.

Run `npm run test:browser` against the production preview after building. The suite uses installed Microsoft Edge on Windows when available. Otherwise install Playwright Chromium with `npx playwright install chromium`. Browser storage in the tests uses disposable contexts. Review `test-results` for retained traces on failure.

The suite exercises layouts at 360, 390, 768, 1024, 1366, and 1920 pixels. It checks browser-local persistence, backup restore, exam and flashcard flows, toolkit workflows, and offline navigation. See [progress](../PROGRESS.md) for actual execution outcomes.
