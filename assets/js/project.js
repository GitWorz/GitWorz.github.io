/* Project pages — extras on top of main.js. Vanilla JS, no dependencies. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lang = () => document.documentElement.getAttribute('data-l') || 'fr';

  /* reading progress */
  const prog = $('#prog');
  if (prog) {
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }

  /* signal chain: light each stage in turn while visible */
  const chain = $('.chainx');
  if (chain && !reduce) {
    const items = $$('li', chain); let i = 0, t = null;
    const tick = () => { items.forEach((li, k) => li.classList.toggle('on', k === i)); i = (i + 1) % items.length; };
    new IntersectionObserver(es => {
      if (es[0].isIntersecting) { if (!t) { tick(); t = setInterval(tick, 1100); } }
      else { clearInterval(t); t = null; }
    }).observe(chain);
    items.forEach((li, k) => li.addEventListener('mouseenter', () => { clearInterval(t); t = null; i = k; tick(); }));
  }

  /* logic-noise synth: 3 square oscillators gated by a shift register (74HC14 + 74HC595 model) */
  const box = $('#synth');
  if (box) {
    const leds = $$('.leds.seq i', box), act = $$('.leds.act i', box);
    const knobs = $$('input[type=range]', box), btn = $('.play', box), lbl = $('.play-l', box);
    let ac = null, oscs = [], gates = [], master = null, timer = null, reg = 0b1011001, dataPh = 0;
    const val = k => +knobs[k].value;
    const pitch = k => 80 * Math.pow(2, val(k) / 100 * 3.2); // 80 Hz → ~735 Hz
    const draw = () => {
      leds.forEach((l, k) => l.classList.toggle('on', !!(reg >> k & 1)));
      act.forEach((l, k) => l.classList.toggle('on', k < 3 ? !!(reg >> k & 1) && !!timer : !!timer && dataPh < .5));
    };
    const step = () => {
      const rate = 2 + val(3) / 100 * 10;                 // clock: 2 → 12 Hz
      dataPh = (dataPh + 0.37 + val(3) / 400) % 1;          // data oscillator, sampled on each clock edge
      const bit = dataPh < .5 ? 1 : 0;
      reg = ((reg << 1) | bit) & 0x7f;
      const now = ac ? ac.currentTime : 0;
      gates.forEach((g, k) => g.gain.setTargetAtTime(reg >> k & 1 ? .33 : 0, now, .004));
      oscs.forEach((o, k) => o.frequency.setTargetAtTime(pitch(k), now, .01));
      draw();
      timer = setTimeout(step, 1000 / rate);
    };
    const start = () => {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      master = ac.createGain(); master.gain.value = .07;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      master.connect(lp).connect(ac.destination);
      oscs = []; gates = [];
      for (let k = 0; k < 3; k++) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = 'square'; o.frequency.value = pitch(k); g.gain.value = 0;
        o.connect(g).connect(master); o.start(); oscs.push(o); gates.push(g);
      }
      timer = 1; step();
    };
    const stop = () => {
      clearTimeout(timer); timer = null;
      if (master) { const m = master; m.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => { oscs.forEach(o => o.stop()); m.disconnect(); }, 200); }
      draw();
    };
    const label = () => { lbl.textContent = timer ? (lang() === 'fr' ? 'Arrêter' : 'Stop') : (lang() === 'fr' ? 'Écouter' : 'Listen'); };
    btn.addEventListener('click', () => { timer ? stop() : start(); btn.setAttribute('aria-pressed', !!timer); label(); });
    $$('.lang button').forEach(b => b.addEventListener('click', () => setTimeout(label, 0)));
    knobs.forEach(k => k.addEventListener('input', () => { if (!timer) { reg = ((reg << 1) | (val(3) > 50 ? 1 : 0)) & 0x7f; draw(); } }));
    draw(); label();
    addEventListener('pagehide', stop);
  }
  /* ── themed layer ── */
  const bar = $('#bar');
  if (bar && $('.t-dark-zone')) {
    const zones = $$('.t-dark-zone');
    const upd = () => { const mid = 31; if (zones.some(z => { const r = z.getBoundingClientRect(); return r.top <= mid && r.bottom >= mid; })) bar.classList.add('dark'); };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  const fx = $('#fx');
  if (fx) {
    const ctx = fx.getContext('2d'), theme = document.body.dataset.theme;
    let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), running = true, raf = 0;
    const size = () => { W = fx.clientWidth; H = fx.clientHeight; fx.width = W * dpr; fx.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', () => { size(); init && init(); });
    new IntersectionObserver(es => { running = es[0].isIntersecting; if (running && !raf) loop(); }).observe(fx);
    let init = null, frame = null, mouse = { x: -1e4, y: -1e4 };
    fx.parentElement.addEventListener('pointermove', e => { const r = fx.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });

    if (theme === 'pitch') {
      /* hyphae: branching random walks in chalk, attracted to the pointer */
      let tips = [];
      init = () => { ctx.clearRect(0, 0, W, H); tips = []; for (let i = 0; i < 7; i++) tips.push({ x: Math.random() * W, y: H * (.35 + Math.random() * .6), a: Math.random() * 6.28, l: 0 }); };
      frame = () => {
        ctx.strokeStyle = 'rgba(244,241,232,.38)'; ctx.lineWidth = .7; ctx.beginPath();
        const next = [];
        for (const t of tips) {
          for (let k = 0; k < 2; k++) {
            const dx = mouse.x - t.x, dy = mouse.y - t.y, d = Math.hypot(dx, dy);
            if (d < 260) t.a += Math.sign(Math.sin(Math.atan2(dy, dx) - t.a)) * .05;
            t.a += (Math.random() - .5) * .45;
            const nx = t.x + Math.cos(t.a) * 2.2, ny = t.y + Math.sin(t.a) * 2.2;
            ctx.moveTo(t.x, t.y); ctx.lineTo(nx, ny); t.x = nx; t.y = ny; t.l++;
          }
          if (t.x > -20 && t.x < W + 20 && t.y > -20 && t.y < H + 20 && t.l < 900) next.push(t);
          if (Math.random() < .012 && tips.length < 160) next.push({ x: t.x, y: t.y, a: t.a + (Math.random() < .5 ? -1 : 1) * (.5 + Math.random() * .6), l: t.l });
        }
        ctx.stroke(); tips = next;
        if (tips.length < 3) { ctx.fillStyle = 'rgba(16,48,30,.06)'; ctx.fillRect(0, 0, W, H); if (Math.random() < .03) tips.push({ x: Math.random() * W, y: H * (.3 + Math.random() * .7), a: Math.random() * 6.28, l: 0 }); }
      };
    } else if (theme === 'monitor') {
      /* sweeping ECG trace across the hero, with a noise burst that clears */
      let x = 0, t = 0, prevY = null, bpm = 72, beatT = 0;
      const hr = $('#hud-hr');
      const pqrst = p => { // p in [0,1) of a beat
        const g = (c, w, a) => a * Math.exp(-((p - c) ** 2) / (2 * w * w));
        return g(.18, .025, .12) - g(.36, .009, .12) + g(.39, .011, 1) - g(.42, .01, .25) + g(.62, .045, .3);
      };
      init = () => { ctx.clearRect(0, 0, W, H); x = 0; prevY = null; };
      frame = () => {
        const base = H * .42, amp = Math.min(H * .28, 220), speed = Math.max(3, W / 360);
        for (let s = 0; s < speed; s++) {
          t += 1 / 60 / speed * 1.0; beatT += 1 / 60 / speed * bpm / 60;
          if (beatT >= 1) { beatT -= 1; bpm = 70 + Math.round(Math.random() * 5); if (hr) hr.textContent = bpm; }
          const clean = mouse.x > -1e3 && Math.abs(mouse.x - x) < 120 ? 0 : 1;
          const noise = clean * (.06 * Math.sin(t * 2 * Math.PI * 50 / 6) + (Math.sin(t * .7) > .55 ? (Math.random() - .5) * .5 : 0));
          const y = base - amp * (pqrst(beatT) + noise);
          ctx.clearRect(x + 1, 0, 26, H);
          ctx.strokeStyle = clean ? 'rgba(220,235,225,.7)' : 'rgba(70,230,140,.95)'; ctx.lineWidth = 1.6;
          ctx.shadowColor = 'rgba(70,230,140,.8)'; ctx.shadowBlur = 8;
          if (prevY !== null) { ctx.beginPath(); ctx.moveTo(x - 1, prevY); ctx.lineTo(x, y); ctx.stroke(); }
          prevY = y; x += 1; if (x > W) { x = 0; prevY = null; }
        }
      };
    } else if (theme === 'pcb') {
      /* Manhattan-routed copper traces with travelling signal pulses */
      let traces = [];
      init = () => {
        traces = []; const g = 24, n = Math.round(W / 70);
        for (let i = 0; i < n; i++) {
          let px = Math.round(Math.random() * W / g) * g, py = H + 10, pts = [[px, py]];
          const steps = 4 + (Math.random() * 6 | 0);
          for (let k = 0; k < steps; k++) {
            if (k % 2 === 0) py -= g * (2 + (Math.random() * 6 | 0)); else px += g * ((Math.random() < .5 ? -1 : 1) * (1 + (Math.random() * 4 | 0)));
            if (k % 2 === 1 && Math.random() < .5) { py -= g; px += g * (Math.random() < .5 ? -1 : 1); } // 45° jog
            pts.push([px, py]);
          }
          let len = 0; for (let k = 1; k < pts.length; k++) len += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
          traces.push({ pts, len, p: Math.random(), v: .002 + Math.random() * .004 });
        }
      };
      const at = (tr, f) => { let d = f * tr.len; for (let k = 1; k < tr.pts.length; k++) { const a = tr.pts[k - 1], b = tr.pts[k], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L) return [a[0] + (b[0] - a[0]) * d / L, a[1] + (b[1] - a[1]) * d / L]; d -= L; } return tr.pts.at(-1); };
      frame = () => {
        ctx.clearRect(0, 0, W, H);
        for (const tr of traces) {
          const end = tr.pts.at(-1), near = Math.hypot(mouse.x - end[0], mouse.y - end[1]) < 160;
          ctx.strokeStyle = near ? 'rgba(232,170,92,.7)' : 'rgba(212,138,58,.32)'; ctx.lineWidth = 2; ctx.lineJoin = 'round';
          ctx.beginPath(); tr.pts.forEach(([a, b], k) => k ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke();
          ctx.fillStyle = '#0c3626'; ctx.strokeStyle = 'rgba(212,138,58,.7)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(end[0], end[1], 4.5, 0, 7); ctx.fill(); ctx.stroke();
          tr.p += tr.v * (near ? 3 : 1); if (tr.p > 1) tr.p = 0;
          const [sx, sy] = at(tr, tr.p);
          const gr = ctx.createRadialGradient(sx, sy, 0, sx, sy, 14); gr.addColorStop(0, 'rgba(255,214,150,.95)'); gr.addColorStop(1, 'rgba(255,214,150,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(sx, sy, 14, 0, 7); ctx.fill();
        }
      };
    }
    const loop = () => { raf = 0; if (!running) return; frame && frame(); raf = requestAnimationFrame(loop); };
    if (init) { init(); if (reduce) { for (let i = 0; i < 400; i++) frame(); } else loop(); }
  }

})();
