/* ==========================================================================
   main.js — entry point (native ES modules, no build step).
   Shared shell first, then page-specific demos loaded on demand.
   ========================================================================== */
import { $, gsap, ScrollTrigger, root } from './modules/core.js';
import { initI18n } from './modules/i18n.js';
import { initSmooth } from './modules/smooth.js';
import { initHeader } from './modules/header.js';
import { initTransitions } from './modules/transition.js';
import { initReveal } from './modules/reveal.js';
import { initCursor } from './modules/cursor.js';
import { initMagnetic } from './modules/magnetic.js';
import { initLightbox } from './modules/lightbox.js';
import { initPreview } from './modules/preview.js';
import { initFit, initWords, initMarquee } from './modules/typography.js';
import { initScrollFx } from './modules/scrollfx.js';

if (!gsap) root.classList.remove('motion', 'is-arriving');
if (gsap && ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

initI18n();
initSmooth();
initHeader();
const arrived = initTransitions();
const arriving = root.classList.contains('is-arriving');
initFit();
initReveal({ delay: arriving ? 0.45 : 0.1 });
initWords();
initMarquee();
initScrollFx();
initCursor();
initMagnetic();
initLightbox();
initPreview();

/* Page-specific demos, only fetched when their markup exists. */
const demos = [
  ['[data-mesh]', () => import('./demos/mesh.js').then(m => m.initMesh($('[data-mesh]')))],
  ['[data-mycelium]', () => import('./demos/mycelium.js').then(m => m.initMycelium($('[data-mycelium]')))],
  ['[data-ecg]', () => import('./demos/ecg.js').then(m => m.initEcg($('[data-ecg]')))],
  ['[data-tile]', () => import('./demos/tile.js').then(m => m.initTile($('[data-tile]')))],
  ['[data-seg]', () => import('./demos/seg.js').then(m => m.initSeg($('[data-seg]')))],
  ['[data-rings]', () => import('./demos/rings.js').then(m => m.initRings($('[data-rings]')))]
];
demos.forEach(([sel, load]) => { if ($(sel)) load().catch(err => console.error(err)); });

window.__pbReady = true;
arrived.then(() => { if (ScrollTrigger) ScrollTrigger.refresh(); });
window.addEventListener('load', () => { if (ScrollTrigger) ScrollTrigger.refresh(); });

