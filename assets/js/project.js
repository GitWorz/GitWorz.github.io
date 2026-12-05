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
})();
