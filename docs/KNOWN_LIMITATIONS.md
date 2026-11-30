# Known limitations

- The initial edition contains 100 lessons, 127 practice questions, 112 flashcards, and 40 interview questions. Those libraries are below the development targets. The inventory reports every shipped content count. [Content inventory](CONTENT_INVENTORY.md)
- The CCNA reviewer is organized around all six 200-301 v1.1 domains. Detailed objective coverage, per-platform IOS command review, full-length independent mock banks, and v2.0 coverage remain open.
- Packet Tracer labs are written exercises. No downloadable .pkt files are included. The topology workspace draws and exports a diagram. It does not emulate device behavior.
- The SQLite sample is in memory and can reset when a long-running query times out. Saved SQL queries persist independently. Advanced editor features such as inline JSON error positioning can be added separately.
- Study reminders appear inside the app. Browser and device support varies for installation, microphone capture, and print-to-PDF. The app cannot remind you when it is closed.
- The production bundle precaches about 8 MiB of uncompressed assets. The build reports some large chunks, including optional Mermaid rendering dependencies. Lighthouse scores were not measured.
- Full WCAG conformance, physical-device microphone verification, third-party source review, full Packet Tracer execution, storage quota recovery, and hosted smoke testing remain open.
