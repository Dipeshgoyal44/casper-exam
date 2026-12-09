// Renders scripts/icon.svg to PNG app icons. Run: node scripts/make-icons.mjs
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
const __dirname = path.dirname(new URL(import.meta.url).pathname);
await (async () => {
  const svg = fs.readFileSync(path.join(__dirname, "icon.svg"), "utf8");
  const b = await chromium.launch();
  const p = await b.newPage();
  const out = (f) => path.join(__dirname, "..", f);
  for (const [file, size, radius] of [
    ["public/icons/icon-192.png", 192, 0.22],
    ["public/icons/icon-512.png", 512, 0.22],
    ["public/icons/maskable-512.png", 512, 0],
    ["src/app/apple-icon.png", 180, 0],
  ]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(
      `<html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;border-radius:${radius * size}px;overflow:hidden">${svg.replace("<svg ", `<svg width="${size}" height="${size}" `)}</div></body></html>`,
    );
    await p.screenshot({ path: out(file), omitBackground: true });
  }
  await b.close();
})();
