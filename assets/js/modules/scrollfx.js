/* scrollfx.js — ScrollTrigger-driven effects:
   [data-parallax]       image drifts inside its frame (yPercent, scrubbed)
   [data-hscroll]        pinned horizontal gallery on large screens
   [data-progress-line]  line that fills as its section crosses the viewport
   .p-hero-title         project title slides away as the page scrolls */
import { $, $$, gsap, ScrollTrigger, reduceMotion } from './core.js';

export function initScrollFx() {
  if (reduceMotion || !gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  $$('[data-parallax]').forEach(img => {
    const amt = parseFloat(img.dataset.parallax || '9');
    gsap.set(img, { scale: 1 + amt / 50 });
    gsap.fromTo(img, { yPercent: -amt }, {
      yPercent: amt, ease: 'none',
      scrollTrigger: { trigger: img.closest('.media') || img, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px)', () => {
    $$('[data-hscroll]').forEach(sec => {
      const track = $('[data-hscroll-track]', sec);
      if (!track) return;
      const dist = () => Math.max(0, track.scrollWidth - sec.clientWidth);
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top top+=60', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 }
      });
      const bar = $('[data-hscroll-bar]', sec);
      if (bar) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top+=60', end: () => '+=' + dist(), scrub: true } });
    });
  });

  $$('[data-progress-line]').forEach(line => {
    const steps = $$('[data-step]', line.closest('[data-steps]') || document);
    gsap.fromTo(line, { scaleX: 0 }, {
      scaleX: 1, ease: 'none', transformOrigin: '0 50%',
      scrollTrigger: {
        trigger: line.closest('[data-steps]') || line, start: 'top 80%', end: 'top 25%', scrub: 0.5,
        onUpdate: self => steps.forEach((s, i) => s.classList.toggle('is-on', self.progress >= i / Math.max(1, steps.length - 1) - 0.001))
      }
    });
  });

  const title = $('.p-hero-title');
  if (title) {
    gsap.to(title, { yPercent: -18, opacity: 0.25, ease: 'none', scrollTrigger: { trigger: '.p-hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
}
