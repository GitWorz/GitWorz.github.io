/* ecg.js — interactive denoising demo (synthetic signal).
   Raw trace = ECG + 50 Hz mains + baseline wander + EMI bursts.
   The switch cross-fades to the clean beat, with a signal-quality band. */
import { $, fitCanvas, watch, reduceMotion, t, on } from '../modules/core.js';

const g = (x, m, s, a) => a * Math.exp(-((x - m) ** 2) / (2 * s * s));
const beat = ph => g(ph, 0.18, 0.025, 0.12) - g(ph, 0.285, 0.009, 0.14) + g(ph, 0.31, 0.011, 1.15) - g(ph, 0.335, 0.01, 0.28) + g(ph, 0.55, 0.045, 0.3);
export const ecg = (time, bpm = 70) => { const per = 60 / bpm; return beat((time % per) / per); };

export function initEcg(scope) {
  if (!scope) return;
  const cv = $('canvas', scope);
  const sw = $('[data-denoise]', scope);
  const stateTxt = $('[data-ecg-state]', scope);
  const bpmEl = $('[data-ecg-bpm]', scope);
  let { ctx, w, h } = fitCanvas(cv);
  let clean = false, mix = 0, running = false, raf = 0;
  const t0 = performance.now();

  const label = () => {
    scope.classList.toggle('is-clean', clean);
    stateTxt.textContent = clean ? t('Signal propre', 'Clean signal') : t('Interférences EMI', 'EMI interference');
  };
  label();
  on('lang', label);
  sw.addEventListener('click', () => {
    clean = !clean;
    sw.setAttribute('aria-checked', String(clean));
    label();
    if (!running) frame(performance.now(), true);
  });

  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const burst = time => { const k = Math.floor(time / 1.7); return hash(k) > 0.45 && (time % 1.7) < 0.55 ? 1 : 0; };
  const noisy = time => {
    let v = ecg(time);
    v += 0.16 * Math.sin(2 * Math.PI * 50 * time) + 0.07 * Math.sin(2 * Math.PI * 0.33 * time) + (hash(time * 997) - 0.5) * 0.12;
    if (burst(time)) v += Math.sin(2 * Math.PI * 23 * time) * 1.6 + (hash(time * 3331) - 0.5) * 0.8;
    return Math.max(-1.1, Math.min(1.6, v));
  };

  const frame = (now, snap = false) => {
    mix = snap ? (clean ? 1 : 0) : mix + ((clean ? 1 : 0) - mix) * 0.07;
    const T = (now - t0) / 1000, span = 4.2;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(236,235,230,.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= w; x += w / 21) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (let y = 0; y <= h; y += h / 8) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();
    const base = h * 0.62, amp = h * 0.4;
    const trace = (fn, col, lw) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
      for (let px = 0; px <= w; px++) { const tt = T - span + (px / w) * span; const y = base - fn(tt) * amp; px ? ctx.lineTo(px, y) : ctx.moveTo(px, y); }
      ctx.stroke();
    };
    if (mix > 0.02) trace(noisy, `rgba(236,235,230,${(0.14 * mix).toFixed(3)})`, 1);
    trace(tt => noisy(tt) * (1 - mix) + ecg(tt) * mix, mix > 0.5 ? '#ff5a1f' : 'rgba(236,235,230,.9)', 1.6);
    for (let px = 0; px < w; px += 3) {
      const tt = T - span + (px / w) * span, b = burst(tt);
      ctx.fillStyle = mix > 0.5 ? (b ? 'rgba(255,90,31,.55)' : 'rgba(255,90,31,.9)') : (b ? 'rgba(236,235,230,.85)' : 'rgba(236,235,230,.25)');
      ctx.fillRect(px, h - 8, 2, 5);
    }
  };
  const loop = now => { if (!running) return; frame(now); raf = requestAnimationFrame(loop); };

  let bpm = 70;
  if (!reduceMotion) setInterval(() => { if (running) { bpm = 66 + Math.round(Math.random() * 8); bpmEl.textContent = bpm; } }, 2600);
  window.addEventListener('resize', () => { ({ ctx, w, h } = fitCanvas(cv)); if (!running) frame(performance.now(), true); });

  if (reduceMotion) { frame(performance.now(), true); return; }
  watch(cv, vis => { running = vis; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(loop); });
}
