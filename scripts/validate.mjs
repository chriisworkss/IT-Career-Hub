import { createServer } from "vite";

const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, watch: null, ws: false },
  appType: "custom",
});
try {
  await server.ssrLoadModule("/scripts/content.ts");
} finally {
  await server.close();
}
