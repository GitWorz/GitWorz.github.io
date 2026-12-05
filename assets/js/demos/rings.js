/* rings.js — modular lampshade playground: the same 24 C-rings rearranged
   into four shapes. Rings move with CSS transforms; depth sorts the DOM. */
import { $, $$, reduceMotion, watch } from '../modules/core.js';

export function initRings(svg) {
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', N = 24, S = 66;
  const cable = document.createElementNS(NS, 'line');
  Object.entries({ class: 'cable', x1: 0, y1: -400, x2: 0, y2: -120 }).forEach(([k, v]) => cable.setAttribute(k, v));
  svg.appendChild(cable);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rings = Array.from({ length: N }, () => {
    const g = document.createElementNS(NS, 'g');
    const u = document.createElementNS(NS, 'use');
    u.setAttribute('href', '#ring');
    u.setAttribute('x', -S / 2); u.setAttribute('y', -S / 2);
    u.setAttribute('width', S); u.setAttribute('height', S);
    g.appendChild(u);
    svg.appendChild(g);
    return g;
  });
  const layouts = {
    sphere: i => {
      const k = i + 0.5, phi = Math.acos(1 - 2 * k / N), th = Math.PI * (1 + Math.sqrt(5)) * k;
      const x = Math.cos(th) * Math.sin(phi), y = Math.cos(phi), z = Math.sin(th) * Math.sin(phi);
      return { x: x * 138, y: y * 138, s: 0.8 + z * 0.35, r: th * 57, sx: 0.45 + Math.abs(z) * 0.55, z };
    },
    column: i => {
      const lvl = Math.floor(i / 4), a = (i % 4) / 4 * Math.PI * 2 + lvl * 0.6, z = Math.sin(a);
      return { x: Math.cos(a) * 62, y: -165 + lvl * 66, s: 0.75 + z * 0.25, r: lvl * 40 + i * 25, sx: 0.4 + Math.abs(z) * 0.6, z };
    },
    wave: i => {
      const tt = i / (N - 1), x = -175 + tt * 350, z = Math.cos(tt * Math.PI * 3);
      return { x, y: Math.sin(tt * Math.PI * 3) * 70 + (i % 2 ? 22 : -22), s: 0.72 + z * 0.18, r: i * 33, sx: 0.5 + Math.abs(z) * 0.5, z };
    },
    halo: i => {
      const a = i / N * Math.PI * 2, z = Math.sin(a);
      return { x: Math.cos(a) * 165, y: Math.sin(a) * 55, s: 0.8 + z * 0.3, r: a * 57 + 90, sx: 0.35 + Math.abs(Math.cos(a)) * 0.55, z };
    }
  };
  const bulb = $('[data-bulb]');
  const buttons = $$('[data-shape]');
  const apply = name => {
    seed = { sphere: 7, column: 11, wave: 23, halo: 31 }[name];
    const pts = rings.map((g, i) => ({ g, i, ...layouts[name](i) }));
    pts.sort((a, b) => a.z - b.z).forEach(p => svg.appendChild(p.g));
    pts.forEach(p => {
      const jitter = (rnd() - 0.5) * 30;
      p.g.style.transitionDelay = reduceMotion ? '0s' : `${p.i * 0.025}s`;
      p.g.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r + jitter}deg) scale(${p.s * p.sx},${p.s})`;
      p.g.style.opacity = (0.35 + (p.z + 1) * 0.32).toFixed(2);
      p.g.firstChild.style.color = p.z > 0.88 ? '#ff5a1f' : '#ecebe6';
    });
    cable.setAttribute('y2', name === 'column' ? -150 : name === 'halo' ? -40 : -120);
    if (bulb) bulb.style.transform = `translate(-50%,-50%) scale(${name === 'column' ? 0.65 : name === 'halo' ? 0.8 : 1})`;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shape === name)));
  };
  let auto = 0, k = 0;
  const order = ['sphere', 'column', 'wave', 'halo'];
  buttons.forEach(b => b.addEventListener('click', () => { clearInterval(auto); apply(b.dataset.shape); }));
  rings.forEach(g => { g.style.transform = 'translate(0px,0px) scale(.1)'; g.style.opacity = 0; });
  let started = false, picked = false;
  const cycle = () => { clearInterval(auto); if (!reduceMotion && !picked) auto = setInterval(() => { k = (k + 1) % order.length; apply(order[k]); }, 4200); };
  buttons.forEach(b => b.addEventListener('click', () => { picked = true; }));
  watch(svg, vis => {
    if (vis && !started) { started = true; setTimeout(() => apply('sphere'), 200); cycle(); }
    else if (vis) cycle();
    else clearInterval(auto);
  }, { threshold: 0.35 });
}
