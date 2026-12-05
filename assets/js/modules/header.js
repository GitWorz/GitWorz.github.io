/* header.js — auto-hiding header, scroll progress (bar + %), Paris clock,
   scroll-spy for the nav and the "G" grid overlay. */
import { $, $$, gsap, state, clamp } from './core.js';

export function initHeader() {
  const hdr = $('#hdr');
  if (!hdr) return;
  const bar = $('[data-progress]', hdr);
  const pct = $('[data-pct]', hdr);
  let last = 0;
  let shownPct = -1;

  const update = () => {
    const y = state.lenis ? state.lenis.scroll : window.scrollY;
    const max = state.lenis ? state.lenis.limit : document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? clamp(y / max) : 0;
    if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
    const n = Math.round(p * 100);
    if (pct && n !== shownPct) { pct.textContent = String(n).padStart(3, '0') + '%'; shownPct = n; }
    hdr.classList.toggle('is-solid', y > 24);
    const goingDown = y > last + 2, goingUp = y < last - 2;
    if (goingDown && y > innerHeight * 0.9) hdr.classList.add('is-hidden');
    else if (goingUp || y < innerHeight * 0.5) hdr.classList.remove('is-hidden');
    last = y;
  };
  if (state.lenis) state.lenis.on('scroll', update);
  else window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  hdr.addEventListener('focusin', () => hdr.classList.remove('is-hidden'));

  /* Paris clock */
  const clock = $('[data-clock]');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  /* Scroll-spy */
  const links = $$('[data-spy]');
  if (links.length) {
    const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      const a = map.get(e.target.id);
      if (a && e.isIntersecting) { links.forEach(l => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* Designer grid overlay */
  const overlay = $('.grid-overlay');
  if (overlay) {
    window.addEventListener('keydown', e => {
      if ((e.key === 'g' || e.key === 'G') && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea|select/i.test(e.target.tagName)) {
        overlay.classList.toggle('on');
      }
    });
  }

  /* Entrance of the bar itself */
  if (gsap && document.documentElement.classList.contains('motion')) {
    gsap.from(hdr.querySelectorAll('.grid > *'), { opacity: 0, y: -14, duration: 0.9, ease: 'expo.out', stagger: 0.07, delay: 0.15 });
  }
}
