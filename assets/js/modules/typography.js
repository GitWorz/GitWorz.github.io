/* typography.js — fit-to-width display titles, scroll-lit manifesto words,
   and the velocity-aware marquee. */
import { $$, gsap, ScrollTrigger, reduceMotion, state, on, debounce } from './core.js';

/* ---- [data-fit]: scale a single-line title to its container width ---- */
export function initFit() {
  const els = $$('[data-fit]');
  if (!els.length) return;
  const fit = () => els.forEach(el => {
    const line = [...el.querySelectorAll('.ln > span')].find(s => s.offsetParent !== null) || el;
    el.style.fontSize = '';
    const base = parseFloat(getComputedStyle(el).fontSize);
    const avail = el.clientWidth;
    const used = line.getBoundingClientRect().width;
    if (!used || !avail) return;
    const max = parseFloat(el.dataset.fitMax || '0') || Infinity;
    el.style.fontSize = Math.min(max, base * (avail / used) * 0.995) + 'px';
  });
  fit();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fit(); if (ScrollTrigger) ScrollTrigger.refresh(); });
  window.addEventListener('resize', debounce(fit, 120));
  on('lang', () => requestAnimationFrame(fit));
}

/* ---- [data-words]: words light up as the paragraph scrolls through ---- */
export function initWords() {
  $$('[data-words]').forEach(p => {
    const nodes = [...p.childNodes];
    p.textContent = '';
    nodes.forEach(n => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach(tok => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { p.append(tok); return; }
          const s = document.createElement('span'); s.className = 'w'; s.textContent = tok; p.append(s);
        });
      } else {
        const s = document.createElement('span'); s.className = 'w'; s.append(n); p.append(s);
      }
    });
    const words = p.querySelectorAll('.w');
    if (reduceMotion || !gsap || !ScrollTrigger) { words.forEach(w => { w.style.opacity = 1; }); return; }
    gsap.to(words, {
      opacity: 1, ease: 'none', stagger: 0.06,
      scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 48%', scrub: 0.6 }
    });
  });
}

/* ---- [data-marquee]: infinite strip, speeds up with scroll velocity ---- */
export function initMarquee() {
  $$('[data-marquee]').forEach(track => {
    track.innerHTML += track.innerHTML;
    if (reduceMotion || !gsap) return;
    const tween = gsap.to(track, { xPercent: -50, duration: 46, ease: 'none', repeat: -1 });
    if (state.lenis) {
      let boost = 1;
      state.lenis.on('scroll', ({ velocity }) => { boost = 1 + Math.min(6, Math.abs(velocity) * 0.25); });
      gsap.ticker.add(() => {
        tween.timeScale(tween.timeScale() + (boost - tween.timeScale()) * 0.08);
        boost += (1 - boost) * 0.05;
      });
    }
  });
}
