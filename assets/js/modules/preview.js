/* preview.js — floating project preview that follows the pointer over the
   work index, with velocity-based tilt. Transform + opacity only. */
import { $, $$, gsap, finePointer, reduceMotion, clamp } from './core.js';

export function initPreview() {
  const list = $('[data-worklist]');
  const box = $('[data-preview-box]');
  if (!list || !box || !finePointer || !gsap) return;
  const imgs = $$('.preview-in img', box);
  const tag = $('[data-preview-tag]', box);
  gsap.set(box, { xPercent: -50, yPercent: -50, scale: 0.82, opacity: 0 });
  const xTo = gsap.quickTo(box, 'x', { duration: reduceMotion ? 0 : 0.65, ease: 'power3' });
  const yTo = gsap.quickTo(box, 'y', { duration: reduceMotion ? 0 : 0.65, ease: 'power3' });
  const rTo = gsap.quickTo(box, 'rotation', { duration: 0.8, ease: 'power3' });
  let lastX = 0, visible = false;

  const setActive = i => {
    imgs.forEach((im, k) => im.classList.toggle('is-on', k === i));
    tag.textContent = String(i + 1).padStart(2, '0') + '/';
  };
  list.addEventListener('pointermove', e => {
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    xTo(e.clientX + Math.min(220, innerWidth * 0.14));
    yTo(e.clientY);
    if (!reduceMotion) rTo(clamp(dx * 0.35, -7, 7));
  });
  $$('.row', list).forEach(row => {
    row.addEventListener('pointerenter', e => {
      setActive(parseInt(row.dataset.preview, 10) || 0);
      if (!visible) {
        visible = true;
        gsap.set(box, { x: e.clientX + Math.min(220, innerWidth * 0.14), y: e.clientY });
        gsap.to(box, { opacity: 1, scale: 1, duration: 0.55, ease: 'expo.out', overwrite: 'auto' });
      }
    });
  });
  list.addEventListener('pointerleave', () => {
    visible = false;
    gsap.to(box, { opacity: 0, scale: 0.82, rotation: 0, duration: 0.45, ease: 'expo.out', overwrite: 'auto' });
  });
}
