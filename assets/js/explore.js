/* Explorations — interactive models. Vanilla JS, each block is optional. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fr = () => (document.documentElement.getAttribute('data-l') || 'fr') === 'fr';
  const fit = (cv, h) => { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth; cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return [c, w, h]; };
  const visible = (el, cb) => new IntersectionObserver(es => cb(es[0].isIntersecting)).observe(el);

  /* ───────── 18650 discharge bench (model) ───────── */
  const bat = $('#bat');
  if (bat) {
    const cv = $('canvas', bat), cur = $('#bat-i'), go = $('#bat-go');
    const out = { v: $('#bat-v'), i: $('#bat-ia'), t: $('#bat-t'), c: $('#bat-c') };
    const CAP = 2600, R_INT = .06;                        // mAh, ohm (typical cell, model values)
    let ctx, W, H, mah = 0, temp = 22, run = false, pts = [], last = 0;
    const ocv = soc => 3.0 + 1.2 * soc - .35 * Math.exp(-soc * 18) * 0 + (soc < .1 ? -.5 * (.1 - soc) * 4 : 0) - .18 * Math.sin(Math.PI * soc) * 0 + (soc > .9 ? .08 * (soc - .9) * 10 : 0) - .12 * (1 - soc) * (soc > .1 ? 1 : 0);
    const size = () => { [ctx, W, H] = fit(cv, 260); draw(); };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const L = 40, B = H - 26, T = 12, Rr = W - 12;
      ctx.strokeStyle = 'rgba(238,241,234,.12)'; ctx.fillStyle = 'rgba(238,241,234,.55)'; ctx.font = '10px "Geist Mono",monospace';
      for (let v = 3; v <= 4.2001; v += .3) { const y = B - (v - 2.8) / 1.5 * (B - T); ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(Rr, y); ctx.stroke(); ctx.fillText(v.toFixed(1) + 'V', 4, y + 3); }
      for (let m = 0; m <= 3000; m += 500) { const x = L + m / 3000 * (Rr - L); ctx.fillText(m, x - 8, H - 8); }
      ctx.strokeStyle = 'rgba(255,107,91,.6)'; ctx.setLineDash([4, 4]); const yc = B - (3.0 - 2.8) / 1.5 * (B - T); ctx.beginPath(); ctx.moveTo(L, yc); ctx.lineTo(Rr, yc); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 2; ctx.beginPath();
      pts.forEach(([m, v], k) => { const x = L + m / 3000 * (Rr - L), y = B - (v - 2.8) / 1.5 * (B - T); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); ctx.lineWidth = 1;
    };
    const setOut = (v, i) => { out.v.textContent = v.toFixed(2); out.i.textContent = i.toFixed(2); out.t.textContent = temp.toFixed(1); out.c.textContent = Math.round(mah); };
    const step = now => {
      if (!run) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const I = +cur.value / 100, hours = dt * 1800 / 3600;     // 1 s on screen = 30 min of test
      mah += I * 1000 * hours;
      const soc = Math.max(0, 1 - mah / CAP), v = ocv(soc) - I * R_INT * (1 + (1 - soc));
      temp += (I * I * R_INT * 6 - (temp - 22) * .04) * dt * 30;
      pts.push([mah, v]); setOut(v, I); draw();
      if (v <= 3.0 || soc <= 0) { run = false; go.setAttribute('aria-pressed', 'false'); label(); return; }
      requestAnimationFrame(step);
    };
    const label = () => { $('span', go).textContent = run ? (fr() ? 'Arrêter' : 'Stop') : (fr() ? 'Lancer la décharge' : 'Start discharge'); };
    go.addEventListener('click', () => {
      if (run) { run = false; } else { if (!pts.length || pts.at(-1)[1] <= 3.0) { mah = 0; temp = 22; pts = []; } run = true; last = performance.now(); requestAnimationFrame(step); }
      go.setAttribute('aria-pressed', run); label();
    });
    cur.addEventListener('input', () => { $('#bat-iv').textContent = (+cur.value / 100).toFixed(2) + ' A'; });
    $$('.lang button').forEach(b => b.addEventListener('click', () => setTimeout(label, 0)));
    addEventListener('resize', size); size(); setOut(4.2, 0); label();
  }

  /* ───────── Tug of war on a 128×64 "OLED" ───────── */
  const tug = $('#tug');
  if (tug) {
    const cv = $('canvas', tug), c = cv.getContext('2d'); cv.width = 128; cv.height = 64;
    const LIMIT = 25; let me = 0, op = 0, over = false, mode = 'cpu', cpuT = 0, lastTap = 0;
    const map = (x, a, b, c2, d) => (x - a) * (d - c2) / (b - a) + c2;
    const txt = (s, x, y, sz = 8, center = false) => { c.font = `${sz}px "Geist Mono",monospace`; const w = c.measureText(s).width; c.fillText(s, center ? (128 - w) / 2 : x, y); };
    const draw = () => {
      c.fillStyle = '#000'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#7fe8ff'; c.strokeStyle = '#7fe8ff';
      if (over) { txt(me > op ? (fr() ? 'VICTOIRE' : 'VICTORY') : (fr() ? 'DEFAITE' : 'DEFEAT'), 0, 30, 14, true); txt(fr() ? 'RESET POUR REJOUER' : 'RESET TO PLAY', 0, 48, 7, true); return; }
      const diff = me - op;
      c.fillRect(15, 30, 98, 1); c.fillRect(15, 34, 98, 1);               // rope (double line)
      c.fillRect(64, 24, 1, 16);                                         // centre mark
      c.fillRect(15, 22, 1, 20); c.fillRect(112, 22, 1, 20);              // ends
      const x = Math.round(map(diff, -LIMIT, LIMIT, 113, 15));
      c.fillRect(x - 3, 27, 7, 11);
      txt((fr() ? 'ECART ' : 'GAP ') + (diff > 0 ? '+' : '') + diff, 0, 58, 8, true);
      txt('P1 ' + me, 2, 10, 8); const s = 'P2 ' + op; c.font = '8px "Geist Mono",monospace'; c.fillText(s, 126 - c.measureText(s).width, 10);
    };
    const pull = who => { if (over) return; const now = performance.now(); if (who === 1 && now - lastTap < 50) return; if (who === 1) lastTap = now; who === 1 ? me++ : op++; if (Math.abs(me - op) >= LIMIT) over = true; draw(); };
    const reset = () => { me = 0; op = 0; over = false; draw(); };
    $('#tug-pull').addEventListener('click', () => pull(1));
    $('#tug-reset').addEventListener('click', reset);
    $$('[data-mode]', tug).forEach(b => b.addEventListener('click', () => { mode = b.dataset.mode; $$('[data-mode]', tug).forEach(o => o.setAttribute('aria-pressed', o === b)); reset(); }));
    addEventListener('keydown', e => {
      if (!tug.matches(':hover') && document.activeElement?.closest('#tug') == null && !tug.dataset.live) return;
      if (e.key === 'a' || e.key === 'A' || e.key === 'q' || e.key === 'Q') { pull(1); e.preventDefault(); }
      if (mode === 'duo' && (e.key === 'l' || e.key === 'L' || e.key === 'm' || e.key === 'M')) { pull(2); e.preventDefault(); }
      if (e.key === 'r' || e.key === 'R') reset();
    });
    visible(tug, v => { tug.dataset.live = v ? '1' : ''; });
    const loop = t => { if (mode === 'cpu' && !over && tug.dataset.live && t > cpuT) { pull(2); cpuT = t + 150 + Math.random() * 170; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop); draw();
    $$('.lang button').forEach(b => b.addEventListener('click', () => setTimeout(draw, 0)));
  }

  /* ───────── Predator–prey (2D model of the Unity simulation) ───────── */
  const eco = $('#eco');
  if (eco) {
    const cv = $('#eco-field'), gv = $('#eco-plot');
    let ctx, W, H, gctx, GW, GH, speed = 1, agents = [], grass = [], hist = [], t = 0, run = false, last = 0;
    const G = 22;                                               // grass grid cell (px)
    const cfg = {
      sheep: { speed: 34, hunger: .6, starve: 45, view: 10 * 9, fov: 120, ready: .5, cost: .3, max: 60, col: '#f4f1e8' },
      wolf: { speed: 34, hunger: .7, starve: 30, view: 14 * 9, ready: .45, cost: .25, max: 25, col: '#ff6b5b' },
    };
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = (sp, x, y, baby) => agents.push({ sp, x, y, a: rnd(0, 6.28), e: baby ? .5 : rnd(.6, 1), state: 'Wander', cool: 15, baby: !!baby, turn: rnd(5, 9), timer: 0, dead: 0 });
    const reset = () => {
      [ctx, W, H] = fit(cv, Math.min(420, Math.round(cv.clientWidth * .55)));
      [gctx, GW, GH] = fit(gv, 120);
      grass = []; for (let y = G / 2; y < H; y += G) for (let x = G / 2; x < W; x += G) grass.push({ x, y, t: 0 });
      agents = []; hist = []; t = 0;
      for (let i = 0; i < 30; i++) spawn('sheep', rnd(20, W - 20), rnd(20, H - 20));
      for (let i = 0; i < 5; i++) spawn('wolf', rnd(20, W - 20), rnd(20, H - 20));
    };
    const near = (a, list, r) => { let best = null, bd = r * r; for (const o of list) { const d = (o.x - a.x) ** 2 + (o.y - a.y) ** 2; if (d < bd) { bd = d; best = o; } } return best; };
    const angTo = (a, o) => Math.atan2(o.y - a.y, o.x - a.x);
    const inFov = (a, o, fov) => { let d = angTo(a, o) - a.a; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) <= fov / 2 * Math.PI / 180; };
    const steer = (a, target, rate, dt) => { let d = target - a.a; d = Math.atan2(Math.sin(d), Math.cos(d)); a.a += Math.max(-rate * dt, Math.min(rate * dt, d)); };
    const tick = dt => {
      t += dt;
      grass.forEach(g => { if (g.t > 0) g.t -= dt; });
      const sheep = agents.filter(a => a.sp === 'sheep' && !a.dead), wolves = agents.filter(a => a.sp === 'wolf' && !a.dead);
      for (const a of agents) {
        if (a.dead) { a.dead += dt; continue; }
        const C = cfg[a.sp]; let v = C.speed * (a.baby ? .8 : 1);
        a.e -= dt / C.starve; a.cool -= dt;
        if (a.e <= 0) { a.dead = .01; continue; }
        if (a.timer > 0) { a.timer -= dt; continue; }                       // eating / mating pause
        if (a.sp === 'sheep') {
          const w = wolves.filter(o => inFov(a, o, C.fov)); const seen = near(a, w, 12 * 9);
          if (seen) { a.state = 'Flee'; steer(a, angTo(a, seen) + Math.PI, 6.3, dt); v *= 2.5; }
          else if (a.e < C.hunger) { const g = near(a, grass.filter(g => g.t <= 0), C.view); if (g) { a.state = 'SearchFood'; steer(a, angTo(a, g), 3, dt); if (Math.hypot(g.x - a.x, g.y - a.y) < 8) { g.t = 5; a.e = Math.min(1, a.e + .35); a.state = 'Eat'; a.timer = 1.5; a.baby = false; } } else a.state = 'Wander'; }
          else a.state = 'Wander';
        } else {
          v *= 1 + (1 - a.e) * 4 * (a.e < C.hunger ? 1 : 0);                 // hungrier = faster (up to ×5)
          const prey = a.e < C.hunger ? near(a, sheep, C.view) : null;
          if (prey) { a.state = 'Hunt'; steer(a, angTo(a, prey), 3.2, dt);
            if (Math.hypot(prey.x - a.x, prey.y - a.y) < 9 && !inFov(prey, a, cfg.sheep.fov)) { prey.dead = .01; a.e = 1; a.state = 'Eat'; a.timer = 3.6; a.baby = false; } }
          else a.state = 'Wander';
        }
        // breeding
        if (a.state === 'Wander' && !a.baby && a.e > C.ready && a.cool <= 0) {
          const same = (a.sp === 'sheep' ? sheep : wolves);
          const mate = near(a, same.filter(o => o !== a && !o.baby && o.e > C.ready && o.cool <= 0), 3 * 9);
          if (mate && same.length < C.max) { a.e -= C.cost; mate.e -= C.cost; a.cool = mate.cool = 15; a.timer = mate.timer = 1; a.state = mate.state = 'Mate'; spawn(a.sp, (a.x + mate.x) / 2, (a.y + mate.y) / 2, true); continue; }
        }
        if (a.state === 'Wander') { a.turn -= dt; if (a.turn <= 0) { a.a += rnd(-1.6, 1.6); a.turn = rnd(5, 9); } a.a += rnd(-.3, .3) * dt; }
        a.x += Math.cos(a.a) * v * dt; a.y += Math.sin(a.a) * v * dt;
        if (a.x < 8 || a.x > W - 8) { a.a = Math.PI - a.a; a.x = Math.max(8, Math.min(W - 8, a.x)); }
        if (a.y < 8 || a.y > H - 8) { a.a = -a.a; a.y = Math.max(8, Math.min(H - 8, a.y)); }
      }
      agents = agents.filter(a => !a.dead || a.dead < 1.2);
      if (!hist.length || t - hist.at(-1).t > .5) { hist.push({ t, s: sheep.length, w: wolves.length, g: grass.filter(g => g.t <= 0).length }); if (hist.length > 240) hist.shift(); }
      if (!sheep.length && !wolves.length) reset();
    };
    const draw = () => {
      ctx.fillStyle = '#1c3a26'; ctx.fillRect(0, 0, W, H);
      for (const g of grass) { const k = g.t > 0 ? .25 : 1; ctx.fillStyle = `rgba(120,200,90,${.55 * k})`; ctx.beginPath(); ctx.arc(g.x, g.y, 4 * (g.t > 0 ? 1 - g.t / 5 : 1) + 1, 0, 7); ctx.fill(); }
      for (const a of agents) {
        const C = cfg[a.sp], r = (a.sp === 'wolf' ? 6 : 5) * (a.baby ? .65 : 1);
        ctx.globalAlpha = a.dead ? 1 - a.dead : 1;
        if (a.sp === 'sheep' && !a.dead && a.state === 'Flee') { ctx.fillStyle = 'rgba(255,207,74,.12)'; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.arc(a.x, a.y, 12 * 9 * .5, a.a - 1.05, a.a + 1.05); ctx.fill(); }
        ctx.fillStyle = C.col; ctx.beginPath(); ctx.ellipse(a.x, a.y, r * 1.3, r, a.a, 0, 7); ctx.fill();
        ctx.fillStyle = a.e > .5 ? '#46e68c' : a.e > .25 ? '#ffcf4a' : '#ff6b5b'; ctx.fillRect(a.x - 6, a.y - r - 6, 12 * Math.max(0, a.e), 2);
        ctx.globalAlpha = 1;
      }
      // plot
      gctx.clearRect(0, 0, GW, GH);
      const max = Math.max(10, ...hist.map(h => Math.max(h.s, h.w * 2)));
      const line = (f, col, k = 1) => { gctx.strokeStyle = col; gctx.lineWidth = 1.6; gctx.beginPath(); hist.forEach((h, i) => { const x = i / 239 * GW, y = GH - 6 - f(h) * k / max * (GH - 16); i ? gctx.lineTo(x, y) : gctx.moveTo(x, y); }); gctx.stroke(); };
      line(h => h.g, 'rgba(120,200,90,.6)', max / Math.max(1, grass.length)); line(h => h.s, '#f4f1e8'); line(h => h.w, '#ff6b5b', 2);
      const h = hist.at(-1) || { s: 0, w: 0, g: 0 };
      $('#eco-s').textContent = h.s; $('#eco-w').textContent = h.w; $('#eco-g').textContent = h.g; $('#eco-t').textContent = Math.round(t) + ' s';
      const focus = agents.find(a => a.sp === 'sheep' && !a.dead);
      $$('.fsm span', eco).forEach(s => s.classList.toggle('on', focus && s.dataset.s === focus.state));
    };
    const loop = now => { if (!run) return; const dt = Math.min(.05, (now - last) / 1000); last = now; for (let k = 0; k < speed; k++) tick(dt); draw(); requestAnimationFrame(loop); };
    $$('[data-speed]', eco).forEach(b => b.addEventListener('click', () => { speed = +b.dataset.speed; $$('[data-speed]', eco).forEach(o => o.setAttribute('aria-pressed', o === b)); }));
    $('#eco-reset').addEventListener('click', () => { reset(); draw(); });
    reset(); draw();
    visible(eco, v => { if (v && !run && !reduce) { run = true; last = performance.now(); requestAnimationFrame(loop); } else if (!v) run = false; });
    if (reduce) { for (let i = 0; i < 600; i++) tick(.05); draw(); }
    let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { reset(); draw(); }, 200); });
  }

  /* ───────── Image-in: layered filter pipeline ───────── */
  const imgin = $('#imgin');
  if (imgin) {
    const cv = $('canvas', imgin), ctx = cv.getContext('2d', { willReadFrequently: true }), pre = $('pre', imgin);
    let src = new Image(), file = 'kiosque.jpeg'; src.src = imgin.dataset.src;
    const ctl = name => $(`[data-f="${name}"]`, imgin);
    let base = null;
    const order = ['contrast', 'saturation', 'selectivecolor', 'grayscale', 'invert', 'centercirclefocus'];
    const render = () => {
      if (!base) return;
      const w = cv.width, h = cv.height, d = new ImageData(new Uint8ClampedArray(base.data), w, h), p = d.data;
      const on = n => ctl(n).checked, val = n => +$(`[data-p="${n}"]`, imgin).value;
      const cfgOut = [];
      for (const n of order) {
        if (!on(n)) continue;
        if (n === 'contrast') { const k = val('contrast') / 50; for (let i = 0; i < p.length; i += 4) for (let j = 0; j < 3; j++) p[i + j] = (p[i + j] - 128) * k + 128; cfgOut.push(`{ "name": "contrast", "params": { "intensity": ${val('contrast')} } }`); }
        if (n === 'saturation') { const k = val('saturation') / 50; for (let i = 0; i < p.length; i += 4) { const g = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2]; for (let j = 0; j < 3; j++) p[i + j] = g + (p[i + j] - g) * k; } cfgOut.push(`{ "name": "saturation", "params": { "intensity": ${val('saturation')} } }`); }
        if (n === 'selectivecolor') { for (let i = 0; i < p.length; i += 4) { const r = p[i], g = p[i + 1], b = p[i + 2], red = r > 120 && r > g * 1.45 && r > b * 1.45; if (!red) { const y = .299 * r + .587 * g + .114 * b; p[i] = p[i + 1] = p[i + 2] = y; } } cfgOut.push(`{ "name": "selectivecolor", "params": { "keep": "red" } }`); }
        if (n === 'grayscale') { for (let i = 0; i < p.length; i += 4) { const y = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2]; p[i] = p[i + 1] = p[i + 2] = y; } cfgOut.push(`{ "name": "grayscale" }`); }
        if (n === 'invert') { for (let i = 0; i < p.length; i += 4) for (let j = 0; j < 3; j++) p[i + j] = 255 - p[i + j]; cfgOut.push(`{ "name": "invert" }`); }
      }
      ctx.putImageData(d, 0, 0);
      if (on('centercirclefocus')) {
        const s = val('centercirclefocus'), r = Math.min(w, h) * s / 100 * .5;
        const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h; const t2 = tmp.getContext('2d');
        t2.filter = 'blur(6px)'; t2.drawImage(cv, 0, 0);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.arc(w / 2, h / 2, r, 0, 7, true); ctx.clip('evenodd'); ctx.drawImage(tmp, 0, 0); ctx.restore();
        cfgOut.push(`{ "name": "centercirclefocus", "params": { "focus_size": ${s} } }`);
      }
      pre.innerHTML = `{\n  <span class="k">"layers"</span>: [\n    {\n      <span class="k">"image"</span>: "Image/${file}",\n      <span class="k">"blend"</span>: "normal",\n      <span class="k">"opacity"</span>: 1.0,\n      <span class="k">"filters"</span>: [${cfgOut.length ? '\n        ' + cfgOut.join(',\n        ') + '\n      ' : ''}]\n    }\n  ],\n  <span class="k">"output"</span>: "resultat.png"\n}`;
    };
    const load = () => { src.onload = () => {
      const w = 560, h = Math.round(w * src.height / src.width); cv.width = w; cv.height = h;
      ctx.drawImage(src, 0, 0, w, h); base = ctx.getImageData(0, 0, w, h); render();
    }; };
    load();
    $$('[data-img]', imgin).forEach(b => b.addEventListener('click', () => {
      $$('[data-img]', imgin).forEach(o => o.setAttribute('aria-pressed', o === b));
      file = b.dataset.img; src = new Image(); load(); src.src = b.dataset.src;
    }));
    $$('input', imgin).forEach(i => i.addEventListener('input', render));
  }

  /* ───────── Wiki API explorer ───────── */
  const api = $('#api');
  if (api) {
    const out = $('.api-out', api);
    const tpl = id => $(`template[data-ep="${id}"]`, api);
    const show = b => { $$('.api-list button', api).forEach(o => o.setAttribute('aria-pressed', o === b)); out.innerHTML = ''; out.append(tpl(b.dataset.ep).content.cloneNode(true)); };
    $$('.api-list button', api).forEach(b => b.addEventListener('click', () => show(b)));
    show($('.api-list button', api));
  }
})();
