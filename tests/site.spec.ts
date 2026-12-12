import { test as base, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { PDFDocument } from 'pdf-lib';
import { mkdir } from 'node:fs/promises';
import { contacts, projects, routes } from '../src/data/portfolio';

const test = base.extend<{ monitor: void }>({
  monitor: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error' && !msg.text().includes('404')) errors.push(msg.text());
      });
      page.on('requestfailed', (r) => {
        if (!r.failure()?.errorText.includes('ERR_ABORTED')) errors.push(r.url());
      });
      page.on('response', (r) => {
        if (r.status() >= 400 && !r.url().endsWith('/missing/')) errors.push(r.status() + ' ' + r.url());
      });
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
const sizes = [
  [320, 640],
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [844, 390],
  [1024, 768],
  [1280, 655],
  [1440, 900],
  [1920, 1080],
];
const all = [...routes, '/missing/'];

for (const route of all) {
  test(
    'direct load, assets, keyboard links, accessibility and widths ' + route,
    async ({ page, baseURL }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const response = await page.goto(route);
      expect(response?.status()).toBe(route === '/missing/' ? 404 : 200);
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /.{20,}/);
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
      const links = await page.locator('a').evaluateAll((as) =>
        as.map((a) => {
          const url = new URL(a.getAttribute('href')!, document.baseURI);
          const hash = a.getAttribute('href')?.startsWith('#');
          return { href: url.href, hash, valid: !hash || !!document.getElementById(url.hash.slice(1)) };
        }),
      );
      for (const link of links) {
        expect(link.valid, link.href).toBeTruthy();
        if (link.hash) continue;
        if (link.href.startsWith(baseURL!)) expect(routes).toContain(new URL(link.href).pathname);
        else expect(contacts.map((c) => c.url)).toContain(link.href);
      }
      const assets = await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.images].map((img) => {
            if (img.loading === 'lazy') img.loading = 'eager';
            return img.decode();
          }),
        );
        return (
          [...document.images].every((img) => img.naturalWidth > 0) &&
          document.fonts.check('500 1rem DM') &&
          [...document.fonts].every((font) => font.status !== 'error')
        );
      });
      expect(assets).toBe(true);
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect.soft(axe.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      for (const [width, height] of sizes) {
        await page.setViewportSize({ width, height });
        const overflow = await page.evaluate(() => {
          const problems: string[] = [];
          if (document.documentElement.scrollWidth > innerWidth + 1) problems.push('document');
          for (const e of document.querySelectorAll('h1,h2,h3,button,a:not(.skip),.hero-intro')) {
            const rect = e.getBoundingClientRect();
            if (
              rect.width &&
              (rect.right > innerWidth + 1 || rect.left < -1 || e.scrollWidth > e.clientWidth + 2)
            )
              problems.push(e.textContent?.trim().slice(0, 38) || e.tagName);
          }
          return problems;
        });
        expect.soft(overflow, String(width)).toEqual([]);
      }
    },
  );
}

test('keyboard skip, anchor, browser scrolling and return to top', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.locator('.scroll-hint').click();
  await expect(page.locator('#perspective')).toBeInViewport();
  await expect(page.locator('#perspective')).toBeFocused();
  await page.keyboard.press('End');
  await expect(page.locator('.top-link')).toBeInViewport();
  await page.locator('.top-link').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  // The browser animates page keys. Wait for the first native scroll to settle
  // before reversing direction so each keystroke is checked independently.
  await page.evaluate(() => {
    document.documentElement.removeAttribute('data-paged');
    const settled = () => {
      if (scrollY < innerHeight * 0.6) return;
      document.documentElement.setAttribute('data-paged', 'true');
      document.removeEventListener('scrollend', settled);
    };
    document.addEventListener('scrollend', settled);
  });
  await page.keyboard.press('PageDown');
  await expect(page.locator('html')).toHaveAttribute('data-paged', 'true');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
  await page.keyboard.press('PageUp');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.mouse.wheel(0, 470);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(420);
  await page.keyboard.press('Home');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
test('mobile keyboard menu, focus, Escape, navigation and scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('link', { name: 'Home' })).toBeFocused();
  expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true);
  const axe = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await dialog.getByRole('link', { name: 'About' }).click();
  await expect(page).toHaveURL(/about\/$/);
  await expect(dialog).toHaveCount(0);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(250);
});
test('project circuit and cross-document history', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore work' }).click();
  await page.locator('.index-list>a').first().click();
  for (const project of projects) {
    await expect(page.locator('h1')).toContainText(project.short);
    await page.locator('.next').click();
  }
  await expect(page).toHaveURL(/consumer-behaviour\/$/);
  await page.goBack();
  await expect(page).toHaveURL(/nike-marketing\/$/);
  await page.goForward();
  await expect(page).toHaveURL(/consumer-behaviour\/$/);
  await page.locator('.back').click();
  for (const url of ['/cv/', '/about/', '/work/', '/', '/contact/', '/']) {
    await page
      .locator('header a[href="' + url + '"]')
      .first()
      .click();
    await expect(page).toHaveURL(url);
    await expect(page.locator('main h1')).toBeVisible();
  }
});
test('motion preferences can change and sculpture controls wrap in both modes', async ({ page }) => {
  await page.goto('/');
  const next = page.getByRole('button', { name: 'Next sculpture' });
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await next.click();
  await expect(page.locator('.optic img')).toHaveAttribute('src', /perception/);
  await expect(page.locator('.controls p')).toContainText('Perception', { useInnerText: true });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  await next.click();
  await expect(page.locator('.optic img')).toHaveAttribute('src', /connection/);
  await next.press('Enter');
  await expect(page.locator('.optic img')).toHaveAttribute('src', /signal/);
  await page.getByRole('button', { name: 'Previous sculpture' }).click();
  await expect(page.locator('.optic img')).toHaveAttribute('src', /connection/);
  expect(await page.locator('.optic img').evaluate((el) => el.getAnimations().length)).toBe(0);
});
test('one-page CV print and contact gating', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.locator('main a[href^="mailto:"],main a[href^="https:"]')).toHaveCount(
    contacts.length,
  );
  for (const c of contacts)
    await expect(page.getByRole('link', { name: c.label })).toHaveAttribute('href', c.url);
  await page.goto('/cv/');
  await page.evaluate(() => {
    window.print = () => document.body.setAttribute('data-printed', 'yes');
  });
  await page.getByRole('button', { name: 'Print CV' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.cv-tools')).toBeHidden();
  await expect(page.locator('footer')).toBeHidden();
  await mkdir('qa', { recursive: true });
  const pdf = await page.pdf({ path: 'qa/print-check.pdf', preferCSSPageSize: true });
  expect((await PDFDocument.load(pdf)).getPageCount()).toBe(1);
});
test('no scripting mobile routes stay navigable', async ({ browser, baseURL }) => {
  const p = await browser.newPage({
    viewport: { width: 375, height: 812 },
    javaScriptEnabled: false,
    baseURL,
  });
  await p.goto('/');
  await expect(p.locator('.optic img')).toBeVisible();
  await p.locator('.main-nav a[href="/work/"]').click();
  await expect(p.locator('.index-list>a')).toHaveCount(3);
  await p.locator('.contact-link').click();
  await expect(p).toHaveURL(/contact\/$/);
  await p.close();
});
