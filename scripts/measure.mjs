import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const base = process.env.BASE_URL || 'http://127.0.0.1:4322/';
mkdirSync('qa', { recursive: true });
for (const device of ['desktop', 'mobile']) {
  const file = 'qa/lighthouse-' + device + '.json';
  execFileSync(
    process.execPath,
    [
      'node_modules/lighthouse/cli/index.js',
      base,
      '--chrome-flags=--headless=new --disable-extensions --no-first-run',
      '--quiet',
      '--output=json',
      '--output-path=' + file,
      ...(device === 'desktop' ? ['--preset=desktop'] : []),
    ],
    { stdio: 'inherit' },
  );
  const report = JSON.parse(readFileSync(file, 'utf8'));
  console.log(
    device,
    Object.fromEntries(Object.entries(report.categories).map(([name, cat]) => [name, 100 * cat.score])),
  );
  for (const key of [
    'first-contentful-paint',
    'largest-contentful-paint',
    'total-blocking-time',
    'cumulative-layout-shift',
    'speed-index',
  ]) {
    console.log(key, report.audits[key].displayValue);
  }
  console.log(
    'Audits below 90',
    Object.entries(report.audits)
      .filter(([, a]) => a.score !== null && a.score < 0.9)
      .map(([k]) => k),
  );
}
