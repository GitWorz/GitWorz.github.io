/* transition.js — page-to-page transitions with a 6-column shutter.
   Leave: columns rise (scaleY 0→1, origin bottom) and name the destination,
          then the browser navigates (internal links only).
   Arrive: boot.js flags html.is-arriving so the shutter already covers the
          page on first paint; here it lifts away (scaleY 1→0, origin top).
   Internal pages are prefetched on hover/focus so navigation is instant. */
import { $, $$, gsap, root, reduceMotion, t } from './core.js';

const KEY_LABEL = 'pb-transit-label';
const isInternalPage = a => {
  if (!a || !a.href || a.target === '_blank' || a.hasAttribute('download')) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return null;
  if (/\.(pdf|jpe?g|png|webp|svg|zip)$/i.test(url.pathname)) return null;
  if (url.pathname === location.pathname) return null; /* same page: anchors */
  if (/\/jukebox\//.test(url.pathname)) return null;
  return url;
};

export function initTransitions() {
  const shutter = $('.shutter');
  if (!shutter) return Promise.resolve();
  const cols = $$('i', shutter);
  const label = $('.shutter-label', shutter);
  const kicker = $('[data-shutter-kicker]', shutter);
  const title = $('[data-shutter-title]', shutter);

  /* ---- prefetch ---- */
  const done = new Set();
  const prefetch = a => {
    const url = isInternalPage(a);
    if (!url || done.has(url.pathname)) return;
    done.add(url.pathname);
    const l = document.createElement('link');
    l.rel = 'prefetch'; l.href = url.pathname;
    document.head.appendChild(l);
  };
  document.addEventListener('pointerover', e => prefetch(e.target.closest('a')), { passive: true });
  document.addEventListener('focusin', e => prefetch(e.target.closest('a')));

  /* ---- arrive ---- */
  let arrived = Promise.resolve();
  if (root.classList.contains('is-arriving') && gsap) {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(KEY_LABEL) || 'null'); sessionStorage.removeItem(KEY_LABEL); } catch (e) { /* ignore */ }
    if (saved) { kicker.textContent = saved.k || ''; title.textContent = saved.t || ''; gsap.set(label, { opacity: 1 }); }
    arrived = new Promise(resolve => {
      gsap.timeline({ delay: 0.05, onComplete: () => { root.classList.remove('is-arriving'); gsap.set(cols, { clearProps: 'transform' }); resolve(); } })
        .to(label, { opacity: 0, y: -10, duration: 0.35, ease: 'power2.in' })
        .fromTo(cols, { scaleY: 1 }, { scaleY: 0, transformOrigin: '50% 0%', duration: 0.75, ease: 'expo.inOut', stagger: { each: 0.055, from: 'start' } }, 0.1);
    });
  } else {
    root.classList.remove('is-arriving');
  }

  /* ---- leave ---- */
  let leaving = false;
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a');
    const url = isInternalPage(a);
    if (!url) return;
    e.preventDefault();
    if (leaving) return;
    leaving = true;
    if (reduceMotion || !gsap) { location.href = url.href; return; }

    const dest = a.dataset.transit || (a.querySelector('.row-t, .next-t') || a).innerText.trim().replace(/\s+/g, ' ');
    const k = a.dataset.transitKicker || t('Chargement', 'Loading');
    kicker.textContent = k;
    title.textContent = dest.length > 48 ? dest.slice(0, 46) + '…' : dest;
    try {
      sessionStorage.setItem('pb-transit', '1');
      sessionStorage.setItem(KEY_LABEL, JSON.stringify({ k, t: title.textContent }));
    } catch (err) { /* ignore */ }

    shutter.style.pointerEvents = 'auto';
    gsap.timeline({ onComplete: () => { location.href = url.href; } })
      .fromTo(cols, { scaleY: 0 }, { scaleY: 1, transformOrigin: '50% 100%', duration: 0.7, ease: 'expo.inOut', stagger: { each: 0.05, from: 'end' } })
      .fromTo(label, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' }, 0.45);
  });

  /* Back/forward cache: never restore a covered page. */
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    leaving = false;
    shutter.style.pointerEvents = '';
    root.classList.remove('is-arriving');
    if (gsap) { gsap.set(cols, { scaleY: 0 }); gsap.set(label, { opacity: 0 }); }
  });

  return arrived;
}
