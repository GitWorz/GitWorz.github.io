/* reveal.js — choreographed scroll reveals (transform + opacity only).
   data-reveal            → fade + rise
   data-reveal="lines"    → masked line slide (.ln > span), staggered
   data-reveal="media"    → curtain lift + image settle
   Elements entering in the same frame are staggered together.
   IntersectionObserver is used so elements hidden by the language switch
   reveal correctly once they become visible. */
import { $$, gsap, reduceMotion } from './core.js';

const DUR = 1.15;

function prepare(el) {
  const type = el.dataset.reveal || 'fade';
  if (type === 'lines') {
    gsap.set(el.querySelectorAll('.ln > span'), { yPercent: 108, y: 0 });
  } else if (type === 'media') {
    const media = el.matches('.media') ? el : el.querySelector('.media');
    if (!media) return;
    let veil = media.querySelector('.veil');
    if (!veil) { veil = document.createElement('span'); veil.className = 'veil'; veil.setAttribute('aria-hidden', 'true'); media.appendChild(veil); }
    gsap.set(veil, { scaleY: 1, transformOrigin: '50% 0%' });
    const imgs = media.querySelectorAll('img:not([data-parallax])');
    if (imgs.length) gsap.set(imgs, { scale: 1.22 });
  } else {
    gsap.set(el, { opacity: 0, y: 34 });
  }
}

function play(el, delay) {
  const type = el.dataset.reveal || 'fade';
  if (type === 'lines') {
    gsap.to(el.querySelectorAll('.ln > span'), { yPercent: 0, duration: DUR + 0.1, ease: 'expo.out', stagger: 0.085, delay });
  } else if (type === 'media') {
    const media = el.matches('.media') ? el : el.querySelector('.media');
    if (!media) return;
    gsap.to(media.querySelector('.veil'), { scaleY: 0, duration: 1.1, ease: 'expo.inOut', delay });
    const imgs = media.querySelectorAll('img:not([data-parallax])');
    if (imgs.length) gsap.to(imgs, { scale: 1, duration: 1.8, ease: 'expo.out', delay: delay + 0.1 });
  } else {
    gsap.to(el, { opacity: 1, y: 0, duration: DUR, ease: 'expo.out', delay, clearProps: 'transform' });
  }
}

export function initReveal({ delay = 0 } = {}) {
  const els = $$('[data-reveal]');
  if (!els.length) return;
  if (reduceMotion || !gsap) {
    els.forEach(el => { el.style.opacity = ''; });
    return;
  }
  els.forEach(prepare);

  const queue = [];
  let scheduled = false;
  const flush = () => {
    scheduled = false;
    queue.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    queue.splice(0).forEach((el, i) => play(el, Math.min(i, 6) * 0.085));
  };
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      queue.push(e.target);
    });
    if (queue.length && !scheduled) { scheduled = true; requestAnimationFrame(flush); }
  }, { rootMargin: '0px 0px -9% 0px', threshold: 0 });

  /* Wait for the page-entry animation before observing. */
  setTimeout(() => els.forEach(el => io.observe(el)), delay * 1000);
}
