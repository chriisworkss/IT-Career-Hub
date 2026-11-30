import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const headersFile = readFileSync(
  new URL("./public/_headers", import.meta.url),
  "utf8",
);
const previewHeaders = Object.fromEntries(
  headersFile
    .split(/\r?\n/)
    .slice(1)
    .filter((line) => line.startsWith("  "))
    .slice(0, 5)
    .map((line) => {
      const divider = line.indexOf(":");
      return [line.slice(0, divider).trim(), line.slice(divider + 1).trim()];
    }),
);

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      includeAssets: ["icons/logo.svg"],
      manifest: {
        name: "IT Career Hub",
        short_name: "IT Career Hub",
        description: "Learn. Practice. Succeed.",
        start_url: "/",
        scope: "/",
        display: "standalone",
        theme_color: "#0b1120",
        background_color: "#0b1120",
        icons: [
          { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
          {
            src: "/icons/maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        navigateFallback: "/index.html",
        globPatterns: [
          "**/*.{html,js,css,wasm,woff2,svg,png,webp,webmanifest}",
        ],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
  build: { assetsInlineLimit: 0 },
  server: {
    fs: {
      allow: [fileURLToPath(new URL(".", import.meta.url))],
      deny: [
        ".env",
        ".env.*",
        "**/.git/**",
        "**/.local/**",
        "**/backups/**",
        "**/test-results/**",
        "**/playwright-report/**",
        "**/.codex/**",
        "**/.agents/**",
        "**/.aws/**",
        "**/*.{pem,key,crt}",
      ],
    },
  },
  preview: { headers: previewHeaders },
  test: { include: ["tests/**/*.test.{ts,tsx}"] },
});
