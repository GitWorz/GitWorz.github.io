/* tile.js — parametric drainage tile (Rugbycelium), drawn like the Fusion 360
   script: 300 × 300 mm, alternating mortise & tenon edges, Ø10 holes on a
   30 mm pitch, grid or staggered pattern. Holes move with transforms only. */
import { $, $$ } from '../modules/core.js';

export function initTile(svg) {
  if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', S = 1.1, O = 45;
  const L = 'rgba(236,235,230,.86)', A = '#ff5a1f';
  const el = (n, a, p = svg) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };

  const defs = el('defs', {});
  const m = el('marker', { id: 'tile-ar', viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
  el('path', { d: 'M0,0 L10,5 L0,10 z', fill: L }, m);

  const edge = (x0, y0, dx, dy, nx, ny, sign) => {
    let d = '';
    const n = 5, seg = 300 / n, tw = 26, td = 10;
    for (let i = 0; i < n; i++) {
      const s = sign * (i % 2 ? -1 : 1), c = seg * i + seg / 2;
      const p = (u, v) => `${(O + (x0 + dx * u + nx * v) * S).toFixed(1)},${(O + (y0 + dy * u + ny * v) * S).toFixed(1)}`;
      d += ` L${p(c - tw / 2, 0)} L${p(c - tw / 2, td * s)} L${p(c + tw / 2, td * s)} L${p(c + tw / 2, 0)}`;
    }
    return d;
  };
  const E = O + 300 * S;
  const path = `M${O},${O}` + edge(0, 0, 1, 0, 0, -1, 1) + ` L${E},${O}` + edge(300, 0, 0, 1, 1, 0, -1) + ` L${E},${E}` + edge(300, 300, -1, 0, 0, 1, 1) + ` L${O},${E}` + edge(0, 300, 0, -1, -1, 0, -1) + ' Z';
  el('path', { d: path, fill: 'rgba(236,235,230,.035)', stroke: L, 'stroke-width': 1.2 });

  const holes = el('g', {});
  const pts = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const e = el('circle', { class: 'hole', cx: O + (30 + c * 30) * S, cy: O + (30 + r * 30) * S, r: 5 * S, fill: 'none', stroke: L, 'stroke-width': 1 }, holes);
    pts.push({ e, r, c });
  }
  const txt = (x, y, s, rot = false, anchor = 'middle') => {
    const t = el('text', { x, y, fill: L, 'font-size': 10.5, 'font-family': 'JetBrains Mono, monospace', 'text-anchor': anchor, transform: rot ? `rotate(-90 ${x} ${y})` : '' });
    t.textContent = s;
  };
  const dim = (x1, y1, x2, y2) => el('line', { x1, y1, x2, y2, stroke: L, 'stroke-width': 0.8, 'marker-start': 'url(#tile-ar)', 'marker-end': 'url(#tile-ar)' });
  dim(O, E + 30, E, E + 30); txt(O + 150 * S, E + 26, '300');
  dim(O - 28, O, O - 28, E); txt(O - 33, O + 150 * S, '300', true);
  dim(O + 30 * S, O - 22, O + 60 * S, O - 22); txt(O + 45 * S, O - 27, '30');
  txt(E - 2, O - 26, 'Ø10 · e = 40', false, 'end');
  el('circle', { cx: O + 30 * S, cy: O + 30 * S, r: 9 * S, fill: 'none', stroke: A, 'stroke-width': 1, 'stroke-dasharray': '2 3' });

  const count = $('[data-holes]');
  const buttons = $$('[data-pat]');
  const setPat = pat => {
    let n = 0;
    pts.forEach(({ e, r, c }) => {
      const shift = pat === 'stag' && r % 2 ? 15 : 0;
      const hide = pat === 'stag' && r % 2 && c === 8;
      e.style.transform = `translate(${shift * S}px,0)`;
      e.style.opacity = hide ? 0 : 1;
      e.style.transitionDelay = `${(r * 9 + c) * 6}ms`;
      if (!hide) n++;
    });
    if (count) count.textContent = n;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pat === pat)));
  };
  buttons.forEach(b => b.addEventListener('click', () => setPat(b.dataset.pat)));
  setPat('grid');
}
