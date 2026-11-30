# Backup and restore

Open Settings, choose record categories and optional preferences, and export a JSON backup. Keep the file private, particularly if it contains applications, résumé information, notes, or audio.

Import a backup from Settings and review its category and record counts. Merge preserves existing entries except where the backup contains a matching entry with an equal or later saved time. Replace clears only the categories listed in the backup before import. Both operations use a single IndexedDB transaction for records. Imported preferences are applied after the record transaction.

The importer validates the envelope, version, category membership, record shape, and duplicate IDs and limits files to 20 MiB. For a larger workspace, export smaller category groups. Browser settings that clear site data can remove progress. Sync across devices is manual.
