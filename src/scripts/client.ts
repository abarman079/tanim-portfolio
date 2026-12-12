const toggle = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
const dialog = document.querySelector<HTMLDialogElement>('#mobile-nav')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 700px)');

if (dialog.showModal) {
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    dialog.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    document.dispatchEvent(new Event('menu-open'));
    if (!reduced.matches) {
      dialog.querySelectorAll('a').forEach((a, i) =>
        a.animate(
          [
            { transform: 'translateY(16px)', opacity: 0.4 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 360, delay: 42 * i, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
        ),
      );
    }
  });
  dialog.addEventListener('close', () => {
    toggle.setAttribute('aria-expanded', 'false');
    document.dispatchEvent(new Event('menu-close'));
    if (mobile.matches) toggle.focus({ preventScroll: true });
  });
  dialog.addEventListener('click', (e) => {
    if ((e.target as Element).closest('button,a')) dialog.close();
  });
  mobile.addEventListener('change', () => {
    if (dialog.open) dialog.close();
  });
}

const printButton = document.querySelector<HTMLButtonElement>('[data-print]');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}

const hero = document.querySelector<HTMLElement>('.hero');
if (hero) {
  const panel = hero.querySelector<HTMLElement>('.controls')!;
  const labels = [...panel.querySelectorAll<HTMLElement>('[data-label]')];
  const optic = hero.querySelector<HTMLElement>('.optic')!;
  let index = 0;
  let revision = 0;
  const originals = [
    optic.querySelector('img')!,
    ...[...hero.querySelectorAll('template')].map((t) => t.content.querySelector('img')!),
  ];
  panel.hidden = false;
  panel.querySelectorAll('button').forEach((button, i) =>
    button.addEventListener('click', async () => {
      const request = ++revision;
      const direction = i ? 1 : -1;
      index = (index + direction + labels.length) % labels.length;
      const img = document.importNode(originals[index], true);
      img.loading = 'eager';
      try {
        await img.decode();
      } catch {
        if (request === revision) index = labels.findIndex((l) => !l.hidden);
        return;
      }
      if (request !== revision) return;
      optic.replaceChildren(img);
      labels.forEach((l, n) => (l.hidden = n !== index));
      hero.dataset.art = labels[index].dataset.label;
      if (!reduced.matches)
        img.animate(
          [
            { opacity: 0.2, transform: 'scale(.91) rotate(' + direction * 9 + 'deg)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 680, easing: 'cubic-bezier(.2,1,.22,1)' },
        );
    }),
  );
}

let cleanup: (() => void) | undefined;
let active = true;
async function sync() {
  cleanup?.();
  cleanup = undefined;
  if (!active || reduced.matches) return;
  const { startMotion } = await import('./motion');
  if (active && !reduced.matches && !cleanup) cleanup = startMotion();
}
reduced.addEventListener('change', sync);
window.addEventListener('pagehide', () => {
  active = false;
  void sync();
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    active = true;
    void sync();
  }
});
void sync();
