# Local QA record · 13 December 2026

## Scope

Windows, headless Chrome 158.0.8127.108, Playwright 1.66.0, axe integration 4.14.1. The development site on loopback port 4321 uses a private portrait. Port 4322 serves the default production output with the monogram and private indexing policy.

- Type check on 24 files reported zero errors, warnings or hints. Astro generated nine regular pages and a 404. The output audit checked 36 files. Git ignores original references, private portrait files, QA and the two private review documents. No remote is configured.
- All 16 Playwright tests passed on development (21.8 s) and on static preview (25.9 s). The suite visits all routes including a missing address. It checks local links and fragment targets, headings, images and fonts, console and request failures, keyboard and focus, native scrolling and wheel input, next-project order, browser history, repeated navigation, mobile dialog, reduced motion, manual artwork changes, no-script mobile navigation and contact gating.
- The accessibility pass uses WCAG 2 A and AA, 2.1 AA and 2.2 AA axe tags. It covers every route and the open menu. It does not establish conformance. Desktop and narrow homepage samples include both hover and alternate sculpture states. The lowest sampled ratios were 5.94:1 for 108 small text runs and 10.23:1 for 20 large text runs.
- Verified 320, 375, 390, 430, 768, 844 landscape, 1024, 1280 short, 1440 and 1920 CSS pixel widths. Inspected the hero at all sizes and reviewed desktop and mobile route screenshots. In ignored `qa/screens/`, open `hero-1440.png`, `hero-390.png`, `menu.png`, `perception-390.png`, `static.png` and the full page PNGs. Treat the whole folder as private.
- The test intercepts the print call and separately generates an A4 PDF in Chrome print media. Page count was one. The rendered sheet was reviewed with web navigation and action buttons absent. Recheck after contact or CV edits.
- Confirmed both local servers return a disallow-all robots file, a social preview image and 404s for the unconfigured sitemap and creative route. No real contact destination, domain or live site was available for end-to-end validation.

## Lighthouse 13.8.0

The following homepage lab measurements are for the static preview. Reports stay in `qa/lighthouse-{desktop,mobile}.json`.

| Profile | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 100 | 100 | 100 | 66 | 0.3 s | 0.6 s | 0 ms | 0 |
| Mobile | 99 | 100 | 100 | 66 | 0.6 s | 2.0 s | 60 ms | 0 |

A small-device image candidate, lighter grain texture and inline CSS improved the initial simulated mobile LCP of 3.5 seconds. The SEO deduction is the intentional noindex policy. Lighthouse also flagged unused JavaScript, layout measurement, image delivery and request dependencies. The motion module loads dynamically. Interaction timing, network and device conditions will affect real results.

## Refinement and limits

Review caught tight headline spacing, a visible background seam, contrast on small text, and an image switch that tried to decode nodes belonging to inactive templates. These were corrected. A scrolling regression check exposed a race between native page-key animation and a subsequent key. The integration now resets only active smooth scrolling. The test waits for the native page movement to end. The keyboard sequence passed five consecutive static runs. One development repetition during parallel build work was interrupted by a reload. Final suites ran separately.

Chrome lab results cannot establish real-user INP, sustained frame rates, assistive technology behaviour, Safari/Firefox rendering, physical-device gestures or production hosting behaviour. The portrait is a development-only derivative. The static build does not exercise that extra data. No WebGL fallback is needed because all sculptures use responsive images. No live release, platform permission or academic compliance is claimed.
