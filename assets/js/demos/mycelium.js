/* mycelium.js — contact background: hyphae grow from the edges and branch,
   fading slowly; the pointer seeds new growth. */
import { fitCanvas, watch, reduceMotion, finePointer } from '../modules/core.js';

export function initMycelium(canvas) {
  if (!canvas) return;
  const host = canvas.parentElement;
  const INK = '236,235,230', TIP = '255,90,31';
  let { ctx, w, h } = fitCanvas(canvas);
  let hy = [], on = false, raf = 0, frame = 0;
  const MAX = w < 760 ? 220 : 380;

  const spawn = (x, y, a, life, gen = 0) => {
    if (hy.length < MAX) hy.push({ x, y, a, life, gen, v: 0.55 + Math.random() * 0.5, wob: (Math.random() - 0.5) * 0.02 });
  };
  const seedEdges = (n = 6) => {
    for (let i = 0; i < n; i++) {
      const side = i % 4, r = Math.random();
      const p = side === 0 ? [r * w, -2, Math.PI / 2] : side === 1 ? [w + 2, r * h, Math.PI] : side === 2 ? [r * w, h + 2, -Math.PI / 2] : [-2, r * h, 0];
      for (let k = 0; k < 3; k++) spawn(p[0], p[1], p[2] + (Math.random() - 0.5) * 1.2, 220 + Math.random() * 260);
    }
  };
  const step = () => {
    const next = [];
    ctx.lineCap = 'round';
    for (const f of hy) {
      f.a += f.wob + (Math.random() - 0.5) * 0.28;
      f.wob *= 0.995;
      const x2 = f.x + Math.cos(f.a) * f.v * 1.6, y2 = f.y + Math.sin(f.a) * f.v * 1.6;
      ctx.strokeStyle = `rgba(${INK},${(0.2 * (1 - f.gen * 0.1)).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.35, 1.3 - f.gen * 0.25);
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(x2, y2); ctx.stroke();
      f.x = x2; f.y = y2; f.life--;
      if (Math.random() < 0.018 && f.gen < 6) spawn(f.x, f.y, f.a + (Math.random() < 0.5 ? -1 : 1) * (0.4 + Math.random() * 0.7), f.life * 0.7, f.gen + 1);
      if (f.life > 0 && f.x > -20 && f.y > -20 && f.x < w + 20 && f.y < h + 20) next.push(f);
      else if (f.life <= 0) { ctx.fillStyle = `rgba(${TIP},.7)`; ctx.fillRect(f.x - 1, f.y - 1, 2, 2); }
    }
    hy = next;
  };
  const loop = () => {
    if (!on) return;
    frame++;
    step(); step();
    if (frame % 4 === 0) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.028)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'source-over';
    }
    if (hy.length < 24 && frame % 80 === 0) seedEdges();
    raf = requestAnimationFrame(loop);
  };

  seedEdges(8);
  if (reduceMotion) { for (let i = 0; i < 500; i++) step(); return; }
  watch(host, v => { on = v; cancelAnimationFrame(raf); if (v) loop(); });
  if (finePointer) {
    let last = 0;
    host.addEventListener('pointermove', e => {
      const now = performance.now();
      if (now - last < 80) return;
      last = now;
      const r = canvas.getBoundingClientRect();
      for (let k = 0; k < 2; k++) spawn(e.clientX - r.left, e.clientY - r.top, Math.random() * Math.PI * 2, 80 + Math.random() * 120);
    }, { passive: true });
  }
  let rt;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = setTimeout(() => { const ow = w; ({ ctx, w, h } = fitCanvas(canvas)); if (Math.abs(ow - w) > 40) seedEdges(); }, 200);
  });
}
