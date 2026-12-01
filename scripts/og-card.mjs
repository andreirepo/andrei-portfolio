/**
 * Regenerates src/assets/og-card.png — the 1200x630 social card.
 *
 *   pnpm og
 *
 * The card is a rendered page, not a hand-made image: the portrait, the fonts
 * and the copy live in the repo, and this script borrows the same faces and
 * palette as the site so the card cannot drift from it. Playwright is already
 * a dev dependency for the e2e suite.
 */
import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const fontPath = (pkg, file) => require.resolve(`@fontsource/${pkg}/files/${file}`);
const b64 = async (path) => (await readFile(path)).toString('base64');

const [fraunces, inter400, inter500, mono, portrait] = await Promise.all([
  b64(fontPath('fraunces', 'fraunces-latin-500-normal.woff2')),
  b64(fontPath('inter', 'inter-latin-400-normal.woff2')),
  b64(fontPath('inter', 'inter-latin-500-normal.woff2')),
  b64(fontPath('geist-mono', 'geist-mono-latin-400-normal.woff2')),
  b64(new URL('../src/assets/profile-480.webp', import.meta.url).pathname),
]);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @font-face { font-family: Fraunces; font-weight: 500; src: url(data:font/woff2;base64,${fraunces}) format('woff2'); }
  @font-face { font-family: Inter; font-weight: 400; src: url(data:font/woff2;base64,${inter400}) format('woff2'); }
  @font-face { font-family: Inter; font-weight: 500; src: url(data:font/woff2;base64,${inter500}) format('woff2'); }
  @font-face { font-family: Mono; font-weight: 400; src: url(data:font/woff2;base64,${mono}) format('woff2'); }

  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body {
    width: 1200px; height: 630px; padding: 72px 80px 56px;
    display: flex; flex-direction: column; justify-content: space-between;
    background:
      radial-gradient(520px 340px at 88% -8%, rgba(232, 207, 143, 0.14), transparent 70%),
      radial-gradient(420px 300px at 2% 108%, rgba(232, 207, 143, 0.07), transparent 70%),
      #14110e;
    color: #f4f1ea;
    font-family: Inter, sans-serif;
  }
  .top { flex: 1; display: flex; align-items: center; gap: 56px; }
  .portrait {
    flex: none; width: 224px; height: 224px; border-radius: 50%;
    object-fit: cover;
    outline: 2px solid rgba(232, 207, 143, 0.55); outline-offset: 6px;
    box-shadow: 0 24px 60px -30px rgba(0, 0, 0, 0.9);
  }
  .eyebrow {
    margin: 0 0 10px; font-family: Mono, monospace; font-size: 17px;
    letter-spacing: 0.22em; text-transform: uppercase; color: #e8cf8f;
    display: flex; align-items: center; gap: 10px;
  }
  .dot { width: 9px; height: 9px; border-radius: 50%; background: #7fd6a8; }
  h1 {
    margin: 0; font-family: Fraunces, serif; font-weight: 500;
    font-size: 96px; line-height: 0.95; letter-spacing: -0.025em; color: #f6f2ea;
  }
  .role { margin: 14px 0 0; font-size: 26px; line-height: 1.35; }
  .role strong { font-weight: 500; color: #f6f2ea; }
  .role span { color: #a9a39a; }
  .role .sep { color: #e8cf8f; margin: 0 10px; }
  .foot {
    display: flex; align-items: baseline; justify-content: space-between;
    padding-top: 22px; border-top: 1px solid rgba(255, 255, 255, 0.14);
    font-family: Mono, monospace; font-size: 17px; color: #8d877e;
  }
  .foot b { color: #ddd6c9; font-weight: 400; }
</style>
</head>
<body>
  <div class="top">
    <img class="portrait" src="data:image/webp;base64,${portrait}" alt="">
    <div>
      <p class="eyebrow"><span class="dot"></span>Open to senior / lead QA roles</p>
      <h1>Andrei Repo</h1>
      <p class="role"><strong>Senior QA Engineer</strong><span class="sep">·</span><span>Test automation &amp; quality engineering</span></p>
    </div>
  </div>
  <div class="foot">
    <b>andreirepo.com</b>
    <span>Remote · Spain (CET) · EU / UK / US overlap</span>
  </div>
</body>
</html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(150);

const overflow = await page.evaluate(() => {
  const role = document.querySelector('.role');
  return { roleW: Math.round(role.getBoundingClientRect().width), docW: document.documentElement.scrollWidth };
});
if (overflow.docW > 1200) throw new Error(`the card overflows: ${JSON.stringify(overflow)}`);

const png = await page.screenshot({ type: 'png' });
await writeFile(new URL('../src/assets/og-card.png', import.meta.url).pathname, png);
await browser.close();
console.log('og-card.png →', Math.round(png.length / 1024), 'KB');
