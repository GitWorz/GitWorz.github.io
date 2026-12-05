/* seg.js — two-digit 7-segment counter (CD4033B board). Click to count. */
import { gsap, reduceMotion } from '../modules/core.js';

export function initSeg(svg) {
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const SEG = { a: [6, 0, 28, 0], b: [34, 4, 34, 30], c: [34, 38, 34, 64], d: [6, 68, 28, 68], e: [0, 38, 0, 64], f: [0, 4, 0, 30], g: [6, 34, 28, 34] };
  const DIG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];
  const digits = [62, 118].map(ox => {
    const m = {};
    for (const k in SEG) {
      const [x1, y1, x2, y2] = SEG[k];
      const l = document.createElementNS(NS, 'line');
      Object.entries({ x1: x1 + ox, y1: y1 + 22, x2: x2 + ox, y2: y2 + 22, 'stroke-width': 5, 'stroke-linecap': 'square', stroke: 'currentColor' }).forEach(([a, v]) => l.setAttribute(a, v));
      svg.appendChild(l);
      m[k] = l;
    }
    return m;
  });
  const show = n => [Math.floor(n / 10), n % 10].forEach((d, i) => { for (const k in SEG) digits[i][k].style.opacity = DIG[d].includes(k) ? 1 : 0.08; });
  let n = 0;
  show(0);
  const card = svg.closest('[data-counter]') || svg;
  const inc = () => { n = (n + 1) % 100; show(n); };
  card.addEventListener('click', () => { inc(); if (gsap && !reduceMotion) gsap.fromTo(svg, { scale: 0.97 }, { scale: 1, duration: 0.4, ease: 'expo.out', transformOrigin: '50% 50%' }); });
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inc(); } });
  if (!reduceMotion) setInterval(() => { if (!card.matches(':hover') && document.visibilityState === 'visible') inc(); }, 900);
}
