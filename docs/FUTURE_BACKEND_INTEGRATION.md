# Future backend integration

The current app runs on static hosting and keeps personal data on the device. Do not require a sign-in or an online service to use its existing workflows.

A later opt-in integration could implement the existing asynchronous repository contracts behind a synchronization layer. Supabase Auth could identify the user, and PostgreSQL tables could store explicitly synchronized records. Row Level Security policies should restrict every row to the authenticated owner and be tested with multiple users. Private storage could hold recordings only after separate opt-in.

Define conflict resolution, stable record IDs, synchronization cursors, deletion tombstones, and behavior for offline writes before introducing synchronization. Never treat client timestamps alone as authoritative for multi-device identity or authorization. Preserve local exports and consent for selected categories. An optional AI feature would require explicit disclosure and permission for each data flow, along with a usable local alternative.
