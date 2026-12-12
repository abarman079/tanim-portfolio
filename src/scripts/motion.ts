import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger);
const easing = 'power3.out';
const reveal = 0.9;
const stagger = 0.075;

export function startMotion() {
  const events = new AbortController();
  const { signal } = events;
  const mq = gsap.matchMedia();
  mq.add('(hover:hover) and (pointer:fine)', () => {
    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.16,
      syncTouch: false,
      anchors: false,
      stopInertiaOnNavigate: true,
    });
    const frame = (seconds: number) => lenis.raf(seconds * 1000);
    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(frame);
    lenis.on('scroll', ScrollTrigger.update);
    const pause = () => lenis.stop();
    const resume = () => lenis.start();
    const reset = () => {
      if (lenis.isScrolling === 'smooth') lenis.reset();
    };
    document.addEventListener('menu-open', pause);
    document.addEventListener('menu-close', resume);
    window.addEventListener('keydown', reset);
    document.addEventListener('click', reset);
    return () => {
      document.removeEventListener('menu-open', pause);
      document.removeEventListener('menu-close', resume);
      window.removeEventListener('keydown', reset);
      document.removeEventListener('click', reset);
      gsap.ticker.remove(frame);
      lenis.destroy();
    };
  });

  const context = gsap.context(() => {
    const hero = document.querySelector<HTMLElement>('.hero');
    if (hero) {
      const form = hero.querySelector<HTMLElement>('.float')!;
      const layer = hero.querySelector<HTMLElement>('.optic')!;
      if (scrollY < 10) {
        gsap
          .timeline({ defaults: { ease: easing, duration: reveal } })
          .from(layer, { rotation: -7, scale: 0.94, duration: 1.35 })
          .from('.hero-copy .actions a', { y: 9, stagger }, 0.05);
      }
      gsap.to(form, {
        yPercent: 9,
        rotation: 10,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.55 },
      });
      if (matchMedia('(pointer:fine)').matches) {
        const rx = gsap.quickTo(form, 'rotationX', { duration: 0.85, ease: easing });
        const ry = gsap.quickTo(form, 'rotationY', { duration: 0.85, ease: easing });
        const x = gsap.quickTo(form, 'x', { duration: 0.85, ease: easing });
        hero.addEventListener(
          'pointermove',
          (e) => {
            if (e.pointerType !== 'mouse') return;
            const dx = e.clientX / innerWidth - 0.5;
            rx((0.5 - e.clientY / innerHeight) * 15);
            ry(dx * 23);
            x(dx * 26);
          },
          { signal },
        );
        hero.addEventListener(
          'pointerleave',
          () => {
            rx(0);
            ry(0);
            x(0);
          },
          { signal },
        );
      }
    }
    const perspective = document.querySelector('.perspective h2');
    if (perspective)
      gsap.from(perspective, {
        color: '#6b6762',
        y: 16,
        ease: 'none',
        scrollTrigger: { trigger: perspective, start: 'top 98%', end: 'center 60%', scrub: true },
      });
    gsap.utils.toArray<HTMLElement>('.piece').forEach((item, i) => {
      const dir = i % 2 ? -1 : 1;
      gsap.fromTo(
        item.querySelector('.parallax'),
        { rotation: -10 * dir, yPercent: -4 },
        {
          rotation: 10 * dir,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: 0.55 },
        },
      );
      gsap.from(item.querySelector('.piece-copy'), {
        x: 16 * dir,
        duration: reveal,
        ease: easing,
        scrollTrigger: { trigger: item, start: 'top 89%', once: true },
      });
    });
    for (const group of document.querySelectorAll('.skills,.ledger')) {
      gsap.from(group.querySelectorAll('.skill svg, article h3'), {
        x: -14,
        stagger,
        duration: reveal,
        ease: easing,
        scrollTrigger: { trigger: group, start: 'top 86%', once: true },
      });
    }
    const portrait = document.querySelector('.person .portrait');
    if (portrait)
      gsap.to(portrait, {
        rotation: 3,
        ease: 'none',
        scrollTrigger: { trigger: portrait, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    const closing = document.querySelector('.closing a');
    if (closing)
      gsap.from(closing, {
        x: -20,
        duration: reveal,
        ease: easing,
        scrollTrigger: { trigger: closing, start: 'top 96%', once: true },
      });
  });
  document.fonts.ready.then(() => {
    if (!signal.aborted) ScrollTrigger.refresh();
  });
  return () => {
    events.abort();
    context.revert();
    mq.revert();
  };
}
