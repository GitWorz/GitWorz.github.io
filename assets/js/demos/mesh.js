/* mesh.js — hero "load test" canvas.
   A structured mesh (like an FEM grid) is indented by a probe that follows the
   pointer; clicks fire impacts whose damped waves ripple out and fade, the way
   a shock pad dissipates energy. Strained segments are redrawn in the accent
   colour. Live readouts (position, load, deflection) mirror the probe.
   Without a mouse the probe drifts on a slow Lissajous path. */
import { $, fitCanvas, watch, reduceMotion, clamp, lerp } from '../modules/core.js';

const ACC = '255,90,31';
const INK = '236,235,230';

export function initMesh(canvas) {
  if (!canvas) return;
  const hero = canvas.parentElement;
  const ro = {
    xy: $('[data-ro="xy"]'), f: $('[data-ro="f"]'), d: $('[data-ro="d"]'), n: $('[data-ro="n"]')
  };

  let ctx, w, h, cols, rows, gap, nodes = [];
  const probe = { x: 0, y: 0, tx: 0, ty: 0, load: 0, tload: 0.55 };
  const impacts = [];
  let impactCount = 0, pointerIn = false, lastMove = -1e9, running = false, raf = 0, lastRO = 0;

  const build = () => {
    ({ ctx, w, h } = fitCanvas(canvas));
    gap = w > 1200 ? 44 : w > 700 ? 40 : 34;
    cols = Math.ceil(w / gap) + 2;
    rows = Math.ceil(h / gap) + 2;
    const ox = (w - (cols - 1) * gap) / 2, oy = (h - (rows - 1) * gap) / 2;
    nodes = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const x0 = ox + i * gap, y0 = oy + j * gap;
      nodes.push({ x0, y0, x: x0, y: y0, s: 0 });
    }
    if (!probe.x) { probe.x = probe.tx = w * 0.64; probe.y = probe.ty = h * 0.42; }
  };

  const sigma = () => Math.max(90, Math.min(w, h) * 0.17);

  const step = now => {
    /* probe target: pointer, or autonomous drift when idle */
    const idle = !pointerIn || now - lastMove > 2600;
    if (idle) {
      const k = now / 1000;
      probe.tx = w * (0.62 + 0.22 * Math.sin(k * 0.23));
      probe.ty = h * (0.46 + 0.2 * Math.sin(k * 0.31 + 1.3));
      probe.tload = 0.5;
    }
    probe.x = lerp(probe.x, probe.tx, idle ? 0.03 : 0.16);
    probe.y = lerp(probe.y, probe.ty, idle ? 0.03 : 0.16);
    probe.load = lerp(probe.load, probe.tload, 0.08);

    const sg = sigma(), s2 = 2 * sg * sg, amp = 26 * probe.load;
    for (let k = impacts.length - 1; k >= 0; k--) if ((now - impacts[k].t) > 3200) impacts.splice(k, 1);

    for (const n of nodes) {
      const dx = n.x0 - probe.x, dy = n.y0 - probe.y;
      const r = Math.hypot(dx, dy) || 1;
      /* static indentation: nodes are pushed radially, strongest at ~σ/2 */
      let u = amp * (r / sg) * Math.exp(-(r * r) / s2) * 1.6;
      /* travelling, damped impact waves */
      for (const im of impacts) {
        const a = (now - im.t) / 1000;
        const ix = n.x0 - im.x, iy = n.y0 - im.y;
        const ri = Math.hypot(ix, iy) || 1;
        const front = a * 520;
        const d = ri - front;
        const env = Math.exp(-a * 1.7) * Math.exp(-(d * d) / (2 * 70 * 70));
        const wv = 34 * env * Math.sin(d * 0.045);
        n._ix = (n._ix || 0) + (ix / ri) * wv;
        n._iy = (n._iy || 0) + (iy / ri) * wv;
      }
      const tx = n.x0 + (dx / r) * u + (n._ix || 0);
      const ty = n.y0 + (dy / r) * u + (n._iy || 0);
      n._ix = 0; n._iy = 0;
      n.x = lerp(n.x, tx, 0.22);
      n.y = lerp(n.y, ty, 0.22);
      n.s = clamp(Math.hypot(n.x - n.x0, n.y - n.y0) / 18);
    }
  };

  const draw = now => {
    ctx.clearRect(0, 0, w, h);
    /* base mesh in one path */
    ctx.lineWidth = 1;
    ctx.strokeStyle = `rgba(${INK},.075)`;
    ctx.beginPath();
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) { const n = nodes[j * cols + i]; i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y); }
    }
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) { const n = nodes[j * cols + i]; j ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y); }
    }
    ctx.stroke();

    /* strained segments, accent */
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const n = nodes[j * cols + i];
      if (n.s < 0.12) continue;
      ctx.strokeStyle = `rgba(${ACC},${(n.s * 0.75).toFixed(3)})`;
      ctx.beginPath();
      if (i < cols - 1) { const m = nodes[j * cols + i + 1]; ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); }
      if (j < rows - 1) { const m = nodes[(j + 1) * cols + i]; ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); }
      ctx.stroke();
      if (n.s > 0.4) { ctx.fillStyle = `rgba(${ACC},${n.s.toFixed(3)})`; ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3); }
    }

    /* node ticks */
    ctx.fillStyle = `rgba(${INK},.22)`;
    for (const n of nodes) if (n.s < 0.12) ctx.fillRect(n.x - 0.5, n.y - 0.5, 1, 1);

    /* probe */
    const sg = sigma();
    ctx.strokeStyle = `rgba(${ACC},.9)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(probe.x - 14, probe.y); ctx.lineTo(probe.x - 4, probe.y);
    ctx.moveTo(probe.x + 4, probe.y); ctx.lineTo(probe.x + 14, probe.y);
    ctx.moveTo(probe.x, probe.y - 14); ctx.lineTo(probe.x, probe.y - 4);
    ctx.moveTo(probe.x, probe.y + 4); ctx.lineTo(probe.x, probe.y + 14);
    ctx.stroke();
    ctx.setLineDash([2, 5]);
    ctx.strokeStyle = `rgba(${INK},.28)`;
    ctx.beginPath(); ctx.arc(probe.x, probe.y, sg * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.fillStyle = `rgba(${ACC},.95)`;
    ctx.fillText(`F ${(probe.load * 2.4 + impactBoost(now)).toFixed(2)} kN`, probe.x + 18, probe.y - 10);
    ctx.fillStyle = `rgba(${INK},.5)`;
    ctx.fillText(`${(probe.x / w).toFixed(3)} · ${(probe.y / h).toFixed(3)}`, probe.x + 18, probe.y + 4);

    /* impact rings */
    for (const im of impacts) {
      const a = (now - im.t) / 1000;
      const al = Math.max(0, 0.55 - a * 0.22);
      if (al <= 0) continue;
      ctx.strokeStyle = `rgba(${ACC},${al.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(im.x, im.y, a * 520, 0, Math.PI * 2); ctx.stroke();
    }
  };

  const impactBoost = now => impacts.reduce((s, im) => s + 3.2 * Math.exp(-((now - im.t) / 1000) * 2.2), 0);

  const readout = now => {
    if (now - lastRO < 90 || !ro.xy) return;
    lastRO = now;
    ro.xy.textContent = `${(probe.x / w).toFixed(3)} / ${(probe.y / h).toFixed(3)}`;
    ro.f.textContent = `${(probe.load * 2.4 + impactBoost(now)).toFixed(2)} kN`;
    const peak = nodes.reduce((m, n) => Math.max(m, n.s), 0);
    ro.d.textContent = `${(peak * 6.4).toFixed(2)} mm`;
    ro.n.textContent = String(impactCount).padStart(3, '0');
  };

  const loop = now => {
    if (!running) return;
    step(now);
    draw(now);
    readout(now);
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (running || reduceMotion) return; running = true; raf = requestAnimationFrame(loop); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  /* input */
  hero.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    probe.tx = e.clientX - r.left; probe.ty = e.clientY - r.top;
    probe.tload = 1; pointerIn = true; lastMove = performance.now();
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointerIn = false; });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a, button, figure')) return;
    const r = canvas.getBoundingClientRect();
    impacts.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
    if (impacts.length > 6) impacts.shift();
    impactCount++;
    if (reduceMotion) { const now = performance.now(); for (let i = 0; i < 40; i++) step(now + i * 16); draw(now); readout(now + 1000); }
  });

  build();
  window.addEventListener('resize', () => { build(); if (reduceMotion) { step(performance.now()); draw(performance.now()); } });

  if (reduceMotion) {
    probe.load = probe.tload = 0.6;
    for (let i = 0; i < 60; i++) step(0);
    draw(0); readout(1000);
    return;
  }
  watch(hero, vis => (vis && !document.hidden ? start() : stop()));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  /* a first impact so the idea reads instantly */
  setTimeout(() => { impacts.push({ x: probe.x, y: probe.y, t: performance.now() }); }, 900);
}
