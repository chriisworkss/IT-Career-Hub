import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const root = "dist";
const files = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((item) => item.isFile())
  .map((item) =>
    relative(root, join(item.parentPath, item.name)).replaceAll("\\", "/"),
  );
for (const required of [
  "index.html",
  "_redirects",
  "_headers",
  "manifest.webmanifest",
  "sw.js",
  "icons/logo.svg",
  "icons/logo-light.svg",
  "icons/logo-dark.svg",
  "images/social.png",
]) {
  assert.ok(files.includes(required), required + " is missing");
}
assert.equal(
  readFileSync(join(root, "_redirects"), "utf8").trim(),
  "/* /index.html 200",
);
assert.ok(
  files.every(
    (path) =>
      !/(^|\/)(\.git|\.local|backups|node_modules|test-results)(\/|$)|\.env|\.map$/.test(
        path,
      ),
  ),
  "Build exposes a private path or source map.",
);
const manifest = JSON.parse(
  readFileSync(join(root, "manifest.webmanifest"), "utf8"),
);
assert.equal(manifest.start_url, "/");
assert.equal(manifest.display, "standalone");
assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
for (const icon of manifest.icons)
  assert.ok(
    existsSync(join(root, icon.src.slice(1))),
    icon.src + " is missing",
  );
const worker = readFileSync(join(root, "sw.js"), "utf8");
for (const file of files.filter((path) =>
  /\.(html|wasm|woff2|svg|png|webmanifest)$/.test(path),
))
  assert.ok(worker.includes(file), "Missing offline asset " + file);
assert.ok(
  files.some((path) => /^assets\/sql-wasm-.+\.wasm$/.test(path)),
  "Missing hashed SQL WebAssembly.",
);
assert.ok(
  /Content-Security-Policy/i.test(readFileSync(join(root, "_headers"), "utf8")),
);
process.stdout.write(
  "Verified " +
    files.length +
    " public files, SPA routing, security headers, manifest, and offline assets.\n",
);
