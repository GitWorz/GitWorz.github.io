/* core.js — shared helpers and environment flags. */
export const $ = (s, c = document) => c.querySelector(s);
export const $$ = (s, c = document) => [...c.querySelectorAll(s)];
export const root = document.documentElement;

export const mq = q => window.matchMedia(q).matches;
export const reduceMotion = !root.classList.contains('motion') || mq('(prefers-reduced-motion: reduce)');
export const finePointer = mq('(hover: hover) and (pointer: fine)');
export const DPR = Math.min(window.devicePixelRatio || 1, 2);

export const gsap = window.gsap || null;
export const ScrollTrigger = window.ScrollTrigger || null;

export const lang = () => (root.getAttribute('data-l') === 'en' ? 'en' : 'fr');
export const t = (fr, en) => (lang() === 'en' ? en : fr);

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;

/* Tiny event bus (language change, lenis ready…) */
const bus = new EventTarget();
export const on = (type, fn) => bus.addEventListener(type, e => fn(e.detail));
export const emit = (type, detail) => bus.dispatchEvent(new CustomEvent(type, { detail }));

/* Run cb when the element enters/leaves the viewport. */
export const watch = (el, cb, opts = {}) => {
  const io = new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting, e)), opts);
  io.observe(el);
  return io;
};

/* Size a canvas to its CSS box at device pixel ratio. */
export const fitCanvas = cv => {
  const r = cv.getBoundingClientRect();
  cv.width = Math.max(1, Math.round(r.width * DPR));
  cv.height = Math.max(1, Math.round(r.height * DPR));
  const ctx = cv.getContext('2d');
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  return { ctx, w: r.width, h: r.height };
};

export const debounce = (fn, ms = 150) => {
  let id;
  return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); };
};

/* Shared runtime state (set by smooth.js). */
export const state = { lenis: null };
