# Architecture

[Astro](https://docs.astro.build/en/install-and-setup/) compiles nine content routes and a 404 to static HTML. The only browser code is the navigation, print and sculpture controls plus a dynamic motion module. There is no backend, tracking, cookie banner, database or form processor.

- `src/layouts/Page.astro` owns shared landmarks, titles, structured data and social tags. A real site origin activates absolute metadata.
- `src/data/portfolio.ts` is the typed content source. The route generator at `src/pages/work/[slug].astro` expands three topics. An optional verified evidence object enables context, purpose, role, approach, outcomes, skills, reflection and credited images. Keep draft evidence outside the codebase until cleared for release.
- Contact details require a verified email object or verified HTTPS link. Conditional achievements are shared between development and CV. Approved creative samples can be linked from Work. There is no empty Creative Lab route.
- `src/components/Portrait.astro` reads only two locally optimised WebPs during development. Production reads approved derivatives from `public/approved/` if available, otherwise it uses the mark. The private source is outside the browser bundle and public directories.
- Small stylesheets are inlined at build time. The two local WOFF2 faces include their licences. The display font is requested by CSS. Only the main variable sans is preloaded.
- `scripts/audit.mjs` scans the static build for selected private strings, source paths and forbidden formats, checks indexing and generates a sitemap when configured. It supplements manual review and cannot verify authorship or consent.

The lockfile includes the development runtime via [pnpm runtime pinning](https://pnpm.io/package_json#devenginesruntime). The renderer under `scripts/art/` is optional. A normal build uses checked-in WebPs and does not require C++ or private files.
