/* smooth.js — Lenis smooth scrolling synced to the GSAP ticker,
   plus in-page anchor navigation that respects the fixed header. */
import { $, $$, gsap, ScrollTrigger, reduceMotion, state } from './core.js';

const headerOffset = () => -(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr')) || 60);

export function initSmooth() {
  if (!reduceMotion && window.Lenis && gsap) {
    const lenis = new window.Lenis({ lerp: 0.095, smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.4 });
    state.lenis = lenis;
    if (ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const go = (target, immediate = false) => {
    if (state.lenis) state.lenis.scrollTo(target, { offset: target === 0 ? 0 : headerOffset(), duration: immediate ? 0 : 1.4, immediate });
    else if (target === 0) window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || url.origin !== location.origin) return;
    const id = decodeURIComponent(url.hash.slice(1));
    const target = id === 'main' && a.hasAttribute('data-top') ? 0 : (id ? document.getElementById(id) : null);
    if (target === null) return;
    e.preventDefault();
    go(target);
    history.pushState(null, '', url.hash);
    if (target !== 0) {
      const focusable = target.matches('a,button,[tabindex]') ? target : target.querySelector('h1,h2,h3');
      if (focusable) { focusable.setAttribute('tabindex', '-1'); focusable.focus({ preventScroll: true }); }
    }
  });

  /* Arriving with a hash (e.g. ../#travaux): re-align once fonts/layout settle. */
  if (location.hash.length > 1) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) window.addEventListener('load', () => setTimeout(() => go(el, true), 60), { once: true });
  }
  return { go };
}

export const stopScroll = () => state.lenis && state.lenis.stop();
export const startScroll = () => state.lenis && state.lenis.start();
export { $, $$ };
