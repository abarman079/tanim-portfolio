import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const baseURL = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const out = 'qa/screens';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
const routes = [
  '/',
  '/about/',
  '/work/',
  '/work/consumer-behaviour/',
  '/work/professional-identity/',
  '/work/nike-marketing/',
  '/cv/',
  '/development/',
  '/contact/',
  '/lost/',
];
try {
  let page = await browser.newPage({ baseURL });
  page.on('pageerror', console.error);
  async function snap(name, fullPage = false) {
    const path = out + '/' + name + '.png';
    await page.screenshot({ path, fullPage });
    if (fullPage)
      await sharp(path)
        .resize({ width: name.includes('mobile') ? 265 : 580 })
        .jpeg({ quality: 86 })
        .toFile(out + '/' + name + '.jpg');
  }
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 640],
    [375, 812],
    [430, 932],
    [768, 1024],
    [1024, 768],
    [1280, 655],
    [1920, 1080],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.waitForTimeout(1450);
    await snap('hero-' + width);
    if (width === 1440 || width === 390) {
      await page.getByRole('button', { name: 'Next sculpture' }).click();
      await page.locator('[data-label="perception"]').waitFor({ state: 'visible' });
      await page.waitForTimeout(900);
      await snap('perception-' + width);
      if (width === 390) {
        await page.getByRole('button', { name: 'Menu' }).click();
        await page.waitForTimeout(700);
        await snap('menu');
      }
    }
  }
  for (const width of [1440, 390]) {
    for (const route of routes) {
      await page.close();
      page = await browser.newPage({
        baseURL,
        reducedMotion: 'reduce',
        viewport: { width, height: width === 390 ? 844 : 900 },
      });
      page.on('pageerror', console.error);
      await page.goto(route);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((img) => {
            if (img.loading === 'lazy') img.loading = 'eager';
            return img.decode();
          }),
        );
      });
      await page.waitForTimeout(300);
      await snap(
        (route.split('/').filter(Boolean).pop() || 'home') + (width === 390 ? '-mobile' : '-desktop'),
        true,
      );
    }
  }
} finally {
  await browser.close();
}
