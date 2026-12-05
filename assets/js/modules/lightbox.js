/* lightbox.js — accessible image viewer for every [data-zoom] figure.
   Keyboard: Esc closes, ←/→ navigate. Focus returns to the opener. */
import { $, $$, gsap, lang } from './core.js';
import { stopScroll, startScroll } from './smooth.js';

export function initLightbox() {
  const lb = $('[data-lightbox]');
  const figs = $$('[data-zoom]');
  if (!lb || !figs.length) return;
  lb.hidden = false;
  const img = $('.lb-stage img', lb);
  const cap = $('[data-lb-cap]', lb);
  const count = $('[data-lb-count]', lb);
  const close = $('[data-lb-close]', lb);
  let index = -1, opener = null;

  const caption = fig => {
    const fc = fig.querySelector('figcaption') || fig.parentElement.querySelector('.cap');
    if (!fc) return fig.querySelector('img')?.alt || '';
    return fc.innerText.trim().replace(/\s*\n+\s*/g, ' — ');
  };
  const show = i => {
    index = (i + figs.length) % figs.length;
    const fig = figs[index];
    const src = fig.querySelector('img');
    img.src = src.currentSrc || src.src;
    img.alt = src.alt;
    cap.textContent = caption(fig);
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(figs.length).padStart(2, '0')}`;
    if (gsap) gsap.fromTo(img, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out', overwrite: true });
  };
  const open = fig => {
    opener = fig;
    show(figs.indexOf(fig));
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    stopScroll();
    close.focus();
  };
  const shut = () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    startScroll();
    if (opener) opener.focus({ preventScroll: true });
  };

  figs.forEach(fig => {
    fig.tabIndex = 0;
    fig.setAttribute('role', 'button');
    fig.dataset.cursor = 'Agrandir';
    fig.dataset.cursorEn = 'Zoom';
    fig.setAttribute('aria-label', (lang() === 'en' ? 'Enlarge: ' : 'Agrandir : ') + (fig.querySelector('img')?.alt || ''));
    fig.addEventListener('click', () => open(fig));
    fig.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(fig); } });
  });
  close.addEventListener('click', shut);
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-stage')) shut(); });
  window.addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') shut();
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'Tab') { e.preventDefault(); close.focus(); }
  });
}
