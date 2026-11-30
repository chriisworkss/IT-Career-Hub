import { writeFileSync } from "node:fs";
import { deflateSync, crc32 } from "node:zlib";

const colors = {
  dark: [11, 17, 32],
  blue: [37, 99, 235],
  white: [255, 255, 255],
  teal: [112, 244, 220],
};
function chunk(type, bytes) {
  const data = Buffer.concat([Buffer.from(type), bytes]);
  const length = Buffer.alloc(4);
  const checksum = Buffer.alloc(4);
  length.writeUInt32BE(bytes.length);
  checksum.writeUInt32BE(crc32(data));
  return Buffer.concat([length, data, checksum]);
}

function nearLine(x, y, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = Math.max(
    0,
    Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)),
  );
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy)) <= 1.55;
}
function glyph(x, y) {
  const dots = [
    [19, 22],
    [45, 22],
    [32, 47],
  ];
  const lines = [
    [19, 39, 19, 23],
    [19, 23, 32, 31],
    [32, 31, 45, 23],
    [45, 23, 45, 39],
    [45, 39, 32, 47],
    [32, 47, 19, 39],
    [32, 31, 32, 47],
  ];
  if (dots.some(([px, py]) => Math.hypot(x - px, y - py) <= 4))
    return colors.teal;
  if (lines.some(([ax, ay, bx, by]) => nearLine(x, y, ax, ay, bx, by)))
    return colors.white;
  return colors.blue;
}
function png(file, width, height, pixel) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const stride = width * 3 + 1;
  const data = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++)
      data.set(pixel(x, y), y * stride + 1 + x * 3);
  }
  writeFileSync(
    file,
    Buffer.concat([
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk("IHDR", header),
      chunk("IDAT", deflateSync(data)),
      chunk("IEND", Buffer.alloc(0)),
    ]),
  );
}
for (const size of [192, 512])
  png("public/icons/icon-" + size + ".png", size, size, (x, y) =>
    glyph((x * 64) / size, (y * 64) / size),
  );
png("public/icons/maskable-512.png", 512, 512, (x, y) =>
  glyph(32 + (x - 256) / 5, 32 + (y - 256) / 5),
);
png("public/images/social.png", 1200, 630, (x, y) => {
  const gx = 32 + (x - 600) / 6;
  const gy = 32 + (y - 315) / 6;
  if (gx > 0 && gy > 0 && gx < 64 && gy < 64) return glyph(gx, gy);
  return x % 33 === 0 || y % 33 === 0 ? [27, 48, 89] : colors.dark;
});
