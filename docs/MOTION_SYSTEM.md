# Motion

The page is a regular document. Browser cross-document View Transitions provide a short fade and 12px entry on supporting browsers. Links, fragments and history otherwise use native navigation.

The app loads GSAP and [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) only when motion is allowed. A timeline settles the loop and actions. Mouse movement adds restrained tilt. The page scroll changes the angle of each sculpture, brings the perspective heading into stronger contrast and sequences skill icons and ledger headings. Text is available at rest. There is no autoplay, pinned reading, custom cursor or continuously rendered canvas.

The desktop wheel integration follows the [Lenis GSAP instructions](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger). One GSAP ticker passes milliseconds to Lenis, with automatic RAF disabled, lag smoothing off and a 0.16 lerp. Lenis forwards scroll events to ScrollTrigger. Key and click input cancel residual inertia. The dialog stops scrolling while open. Touch uses native scrolling. A reduced-motion preference change reverts the current animations and scrolling instance.

The default easing is power3.out. Entrances take 0.9 seconds, staggered by 75 ms. The opening sculpture takes 1.35 seconds. The manual gallery uses a short Web Animations transition after the new image decodes. A revision counter prevents out-of-order swaps. Reduced motion skips transitions. The native dialog owns focus containment and Escape behaviour.

On pagehide the motion context reverts, the ticker detaches and pointer listeners are aborted. A persisted pageshow restarts the motion module. Font readiness triggers measurement refresh. See `src/scripts/client.ts` and `motion.ts`.
