# Tanim — The human signal

Local review of a static marketing portfolio. The student still needs to make and substantiate the final branding and content decisions. No public site or remote is configured.

## Run on Windows

Use PowerShell in the project root. The local pnpm shim uses its own runtime and the lockfile pins Node 24.22.1 for project scripts. The system Node 22.17.1 is too old for this Astro release.

```powershell
pnpm.cmd install --frozen-lockfile
pnpm.cmd run dev --port 4321
```

Open [the private local review](http://127.0.0.1:4321/). The regular static build substitutes the mark for a private portrait until approved web files are present. The originals are never needed to compile the project.

```powershell
pnpm.cmd run check
pnpm.cmd run build
pnpm.cmd run preview --port 4322
```

With preview running, open [the static build](http://127.0.0.1:4322/) or run these checks in another terminal. Browser QA uses an installed Chrome.

```powershell
pnpm.cmd run test
pnpm.cmd run contrast
pnpm.cmd run measure
```

For screenshots, keep development running and run `pnpm.cmd run screens`. Set the process variable `BASE_URL` to switch test or screenshot targets. Clear it before measuring the static build. Local captures and reports are under `qa/`.

## Editing

Start in [the content file](src/data/portfolio.ts). Update the profile, then check About, the CV and Contact together. Add only verified public contact details. Insert original project evidence using the typed fields, with publication permission. Repeat the print test whenever content changes.

Read [architecture](docs/ARCHITECTURE.md), [design](docs/DESIGN_SYSTEM.md), [motion](docs/MOTION_SYSTEM.md), [QA](docs/QA_REPORT.md) and [deployment](docs/DEPLOYMENT.md). The private content audit and assessment checklist are kept locally under `docs/` and excluded from Git. Review both before any submission.
