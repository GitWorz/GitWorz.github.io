/* magnetic.js — subtle magnetic pull on buttons (data-magnetic[, data-strength]). */
import { $$, gsap, finePointer, reduceMotion } from './core.js';

export function initMagnetic() {
  if (!finePointer || reduceMotion || !gsap) return;
  $$('[data-magnetic]').forEach(el => {
    const k = parseFloat(el.dataset.strength || '0.32');
    const inner = el.querySelector('.mag-in');
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3' });
    const ixTo = inner ? gsap.quickTo(inner, 'x', { duration: 0.7, ease: 'power3' }) : null;
    const iyTo = inner ? gsap.quickTo(inner, 'y', { duration: 0.7, ease: 'power3' }) : null;
    let box = null;
    el.addEventListener('pointerenter', () => { box = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', e => {
      if (!box) box = el.getBoundingClientRect();
      const mx = e.clientX - (box.left + box.width / 2);
      const my = e.clientY - (box.top + box.height / 2);
      xTo(mx * k); yTo(my * k);
      if (ixTo) { ixTo(mx * k * 0.45); iyTo(my * k * 0.45); }
    });
    el.addEventListener('pointerleave', () => {
      box = null;
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      if (inner) gsap.to(inner, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    });
  });
}
