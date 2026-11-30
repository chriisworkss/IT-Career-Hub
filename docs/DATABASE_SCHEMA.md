# Database schema

The IndexedDB database `it-career-hub` contains a Dexie `records` table. Its key is the record category plus its stable ID. The category and category/update indexes support filtering and newest-first reads.

Version 1 stored key, category, and updated indexes. Version 2 adds the compound category/update index without changing record data. Each stored row contains key, category, id, data, and updated. The repository validates data with the category’s Zod schema before writing, skips invalid rows on reads, and offers transactions for read-modify-write operations.

Categories cover lesson activity and bookmarks, active exam state, completed attempts, question bookmarks, review state and history, custom decks and cards, notes, lab checklists, topologies, saved SQL, interview practice and audio, job applications, résumés, checklists, goals, study sessions, clocks, and path milestones. Course progress and achievements derive from source activity. Appearance and onboarding preferences use Zustand and LocalStorage.
