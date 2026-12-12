// Compare foreground colours with pixels sampled behind the actual text runs.
import { chromium } from '@playwright/test';
import sharp from 'sharp';
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
const luminance = (rgb) =>
  rgb
    .map((c) => c / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((total, c, i) => total + c * [0.2126, 0.7152, 0.0722][i], 0);
const page = await browser.newPage({
  baseURL: process.env.BASE_URL || 'http://127.0.0.1:4322',
  reducedMotion: 'reduce',
});
const small = [],
  large = [];
async function sample(selector) {
  const runs = await page.evaluate((selector) => {
    const boxes = [];
    for (const e of document.querySelectorAll(selector)) {
      const style = getComputedStyle(e);
      for (const node of e.childNodes) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const r of range.getClientRects()) {
          if (!r.width) continue;
          boxes.push({
            rect: r.toJSON(),
            el: node.textContent.trim().slice(0, 35),
            color: style.color.match(/\d+/g).slice(0, 3).map(Number),
            size: parseFloat(style.fontSize),
          });
        }
      }
    }
    return boxes;
  }, selector);
  const style = await page.addStyleTag({
    content: 'body *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}',
  });
  const { data, info } = await sharp(await page.screenshot())
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  await style.evaluate((s) => s.remove());
  for (const { rect, el, color, size } of runs) {
    const fg = luminance(color);
    let min = Infinity;
    for (let y = Math.ceil(rect.top) + 3; y < Math.min(rect.bottom - 3, info.height); y += 3) {
      for (let x = Math.ceil(rect.left) + 2; x < Math.min(rect.right - 2, info.width); x += 4) {
        if (x < 0 || y < 0) continue;
        const i = (y * info.width + x) * 3;
        const bg = luminance([...data.subarray(i, i + 3)]);
        min = Math.min(min, (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05));
      }
    }
    if (Number.isFinite(min)) (size >= 24 ? large : small).push([min, el, info.width]);
  }
}
try {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await sample(
      '.main-nav a,.contact-link,.hero h1,.hero em,.hero-intro,.signature span,.scroll-hint,.controls span,.controls small,.hero .button,.hero .text-link',
    );
    if (width === 1440) {
      await page.locator('.hero .button').hover();
      await sample('.hero .button');
      await page.locator('.contact-link').hover();
      await sample('.contact-link');
    }
    for (const form of ['perception', 'connection']) {
      await page.locator('.controls button').last().click();
      await page.locator('.hero[data-art="' + form + '"]').waitFor();
      await sample('.controls span,.controls small,.hero-intro');
    }
    for (const section of await page.locator('.piece,.closing').all()) {
      await section.evaluate((s) => s.scrollIntoView({ block: 'center' }));
      await sample(
        '.piece h2,.piece p,.piece .text-link,.piece-visual span,.closing a,.closing em,.footline a,.footline span',
      );
    }
    if (width === 1440) {
      await page.locator('.top-link').hover();
      await sample('.top-link');
    }
  }
  for (const [group, limit] of [
    [small, 4.5],
    [large, 3],
  ]) {
    console.log(group.length, 'sampled runs, minimum', group.sort((a, b) => a[0] - b[0])[0]);
    if (group[0][0] < limit) {
      console.log(group.filter(([v]) => v < limit));
      process.exitCode = 1;
    }
  }
} finally {
  await browser.close();
}
