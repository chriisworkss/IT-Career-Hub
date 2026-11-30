import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
const edgePaths = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
];
const edge = edgePaths.find((path) => existsSync(path));
const port = Number(process.env.HUB_TEST_PORT ?? 4173);
const baseURL = "http://127.0.0.1:" + port;
export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  workers: 2,
  retries: 0,
  use: {
    baseURL,
    browserName: "chromium",
    launchOptions: edge ? { executablePath: edge } : undefined,
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run preview -- --port " + port + " --strictPort",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
