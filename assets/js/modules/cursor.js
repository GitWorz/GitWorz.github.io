/* cursor.js — discreet custom cursor (fine pointers only).
   Dot follows instantly, ring follows with inertia. Hovering a link shrinks
   the ring; elements with data-cursor="Label" show a label bubble. */
import { $, gsap, root, finePointer, reduceMotion, lang, on } from './core.js';

export function initCursor() {
  const el = $('.cursor');
  if (!el || !finePointer || reduceMotion || !gsap) return;
  root.classList.add('has-cursor');

  const dot = $('.cursor-dot', el);
  const ring = $('.cursor-ring', el);
  const label = $('[data-cursor-label]', el);
  const tag = $('.cursor-label', el);
  gsap.set([dot, ring, tag], { x: -100, y: -100 });
  gsap.set(tag, { xPercent: -50 });
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
  const dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
  const lx = gsap.quickTo(tag, 'x', { duration: 0.5, ease: 'power3' });
  const ly = gsap.quickTo(tag, 'y', { duration: 0.5, ease: 'power3' });

  let current = null;
  const textFor = t => (lang() === 'en' && t.dataset.cursorEn) ? t.dataset.cursorEn : t.dataset.cursor;

  window.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); lx(e.clientX); ly(e.clientY);
    el.classList.remove('is-hidden');
  }, { passive: true });

  document.addEventListener('pointerover', e => {
    const labelled = e.target.closest('[data-cursor]');
    const link = e.target.closest('a, button, [role="button"], [data-zoom], input, label, select');
    if (labelled) {
      current = labelled;
      label.textContent = textFor(labelled);
      el.classList.add('is-label');
      el.classList.remove('is-link');
    } else if (link) {
      current = null;
      el.classList.add('is-link');
      el.classList.remove('is-label');
    } else {
      current = null;
      el.classList.remove('is-link', 'is-label');
    }
  });
  on('lang', () => { if (current) label.textContent = textFor(current); });
  document.addEventListener('pointerleave', () => el.classList.add('is-hidden'));
  window.addEventListener('blur', () => el.classList.add('is-hidden'));
  document.addEventListener('pointerdown', () => gsap.to(ring, { scale: 0.8, duration: 0.15, yoyo: true, repeat: 1, overwrite: 'auto' }));
}
