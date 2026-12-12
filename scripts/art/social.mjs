// Static art proof composed with the same type and lighting as the homepage.
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' });
const data = async (file, mime) =>
  'data:' + mime + ';base64,' + (await readFile('public/' + file)).toString('base64');
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<style>
    @font-face{font-family:DM;src:url(${await data('fonts/dm.woff2', 'font/woff2')});font-weight:100 1000}
    @font-face{font-family:Serif;src:url(${await data('fonts/serif.woff2', 'font/woff2')});font-style:italic}
    body{background:radial-gradient(ellipse 48% 89% at 82% 56%,#832318,transparent),#111;color:#f6f3ec;margin:0;padding:68px 74px;font:520 27px DM}
    div{font:bold 38px DM;display:flex;align-items:center;gap:12px;letter-spacing:-.05em}
    h1{font:490 106px/.99 DM;letter-spacing:-.025em;margin:64px 0 58px -5px}
    em{font:italic 142px/.92 Serif}span{color:#ff6d51}
    .art{position:absolute;top:20px;right:15px;width:590px}
    </style><div><img width="48" src="${await data('mark.svg', 'image/svg+xml')}">Tanim</div>
    <h1>The human<br><em>signal<span>.</span></em></h1>Marketing portfolio
    <img class="art" src="${await data('art/signal-896.webp', 'image/webp')}">`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/preview.jpg', quality: 93 });
} finally {
  await browser.close();
}
