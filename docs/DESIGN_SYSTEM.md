# The human signal

The proposed identity asks why people choose one brand over another. A folded, fluted loop catches attention. Separate discs read as a single object from a distance. A continuous knot represents connection. The three manual views reflect the move from noticing a message to interpreting it and forming a connection. This concept, copy, custom slanted T and colour system are recommendations for student review.

## Visual research

I compared rendered desktop, scrolled and narrow layouts in Chrome. These are studio research notes. The student must conduct and evaluate their own benchmarking for the assessment.

- [Dennis Snellenberg](https://dennissnellenberg.com/) places identity and role at different scales around a portrait. The supplied portrait here has modest resolution, so the name and role sit beside a small likeness while the sculpture carries the scale.
- [Lusion](https://lusion.co/) and [Fromanother](https://fromanother.love/) make motion part of their introduction. Their loading states were conspicuous in the desktop captures. Here the copy, navigation and art render immediately. The smaller viewport gets an independent layout.
- [Wix Studio](https://www.wix.com/studio/inspiration) shows how strong type and a controlled accent can hold varied project imagery together. [Christian Carrillo’s marketing example](https://www.wix.com/explore/websites/site/christian-carrillo) pairs a short positioning statement with selected projects. Senior credentials and metrics have no place in this student draft.
- [The Work Behind](https://www.theworkbehind.net/case-studies/portfolio-rebrand) uses a question and a clear situation to frame marketing work. Here an opening question and project context remain useful while the student gathers evidence.

## Materials and scale

Charcoal #101010 holds the studio lighting. Porcelain #F6F3EC separates reading sections. Coral #FF6D51 accents actions and the mark. Rust #AD3624 replaces coral on light backgrounds. Mint and warm grey distinguish consumer behaviour and professional identity. The supplied strategy proposed a different palette. Reconcile the final choice with the report and LinkedIn after student review.

The variable optical size of DM Sans keeps the compact navigation and oversized display related. Instrument Serif Italic introduces a warmer second voice. Both ship with OFL 1.1 licences in `public/fonts/`. Use the tokens in `base.css` for spacing, text and focus. The hero, CV and inner pages have separate style files. Narrow layouts keep role and actions ahead of the object, with full-width controls underneath.

## Original artwork

The standalone C++ renderer builds parametric meshes, computes normals and traces reflected and refracted light with absorption and studio highlights. The four 1440px masters were rendered with 2×2 subpixel sampling. To regenerate, compile `scripts/art/optics.cpp` with C++17 and OpenMP. For each index from 0 to 3 run the resulting program with arguments `INDEX 1440 2 tmp/imageINDEX.raw`, replacing INDEX in both positions. Run `node scripts/art/encode.mjs` then `node scripts/art/social.mjs` with the project runtime. The WebPs are original editorial illustrations. They do not represent coursework or client deliverables.
