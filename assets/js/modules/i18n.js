/* i18n.js — FR / EN switch shared by every page (stored in localStorage). */
import { $$, root, emit, ScrollTrigger } from './core.js';

export function initI18n() {
  const buttons = $$('.lang button');
  const sync = l => buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.set === l)));
  sync(root.getAttribute('data-l'));

  buttons.forEach(b => b.addEventListener('click', () => {
    const l = b.dataset.set;
    if (l === root.getAttribute('data-l')) return;
    root.setAttribute('data-l', l);
    root.lang = l;
    try { localStorage.setItem('pb-lang', l); } catch (e) { /* private mode */ }
    sync(l);
    emit('lang', l);
    if (ScrollTrigger) requestAnimationFrame(() => ScrollTrigger.refresh());
  }));
}
