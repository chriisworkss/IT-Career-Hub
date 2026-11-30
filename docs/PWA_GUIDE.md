# PWA guide

The Vite production build creates a manifest and Workbox service worker. Installation precaches the app shell, routes, original content, icons, fonts, worker scripts, and SQL.js WebAssembly. The service worker handles navigation fallback for internal routes. Source links and activities using other software remain external.

Use `npm run build` and `npm run preview` to test service-worker behavior. Wait for the service worker to activate and control the current page before going offline. Development mode does not install a worker. Settings shows registration information and the update check. Browser install support varies.

Application updates use a prompt before reloading. Progress is stored independently in IndexedDB and survives asset cache updates. Browser storage policies may evict local data or cached assets, so keep a backup.
