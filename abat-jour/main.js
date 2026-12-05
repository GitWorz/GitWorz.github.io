/* Abat-jour modulaire — vanilla JS, no dependencies. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── language (shared with the portfolio) ── */
  const setLang = l => {
    root.setAttribute('data-l', l); root.lang = l;
    try { localStorage.setItem('pb-lang', l); } catch (e) {}
    $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === l));
    splitWords(); lightWords();
  };
  $$('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.set)));
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.set === (root.getAttribute('data-l') || 'fr')));

  /* ── load-in ── */
  const ready = () => requestAnimationFrame(() => setTimeout(() => document.body.classList.add('loaded'), 80));
  const heroImg = $('.hero-img img');
  if (heroImg.complete) ready(); else { heroImg.addEventListener('load', ready); setTimeout(ready, 1800); }

  /* ── reveal ── */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* ── words light up (brief) ── */
  function splitWords() {
    $$('[data-words]').forEach(p => {
      if (p.dataset.split) return; p.dataset.split = 1;
      const nodes = [...p.childNodes]; p.textContent = '';
      nodes.forEach(n => {
        if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(t => {
          if (!t) return;
          if (/^\s+$/.test(t)) p.append(t); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; p.append(s); }
        }); else { const s = document.createElement('span'); s.className = 'w'; s.append(n); p.append(s); }
      });
    });
  }
  function lightWords() {
    $$('[data-words]').forEach(p => {
      if (!p.offsetParent) return;
      const r = p.getBoundingClientRect(), vh = innerHeight;
      const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .3)));
      const ws = $$('.w', p), n = Math.round(prog * ws.length * 1.2);
      ws.forEach((w, i) => w.classList.toggle('on', reduce || i < n));
    });
  }
  splitWords();

  /* ── scroll-driven: bar, progress, process line, lights ── */
  const bar = $('#bar'), prog = $('#prog'), pline = $('#pline'), steps = $$('.steps li');
  const darkZones = $$('.hero, .play, .final, .end');
  const lights = $$('.lit'), finalSec = $('#final');
  let lastY = 0, ticking = false;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const onScroll = () => {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    bar.classList.toggle('solid', y > 40);
    bar.classList.toggle('hide', y > lastY && y > 600);
    lastY = y;
    bar.classList.toggle('dark', darkZones.some(z => { const r = z.getBoundingClientRect(); return r.top <= 31 && r.bottom >= 31; }));
    prog.style.transform = `scaleX(${clamp(y / (document.body.scrollHeight - vh))})`;

    // process line fills as the timeline crosses the viewport
    const pr = $('#process').getBoundingClientRect();
    const p = reduce ? 1 : clamp((vh * .8 - pr.top) / (vh * .55));
    pline.style.transform = `scaleX(${p})`;
    steps.forEach((li, i) => li.classList.toggle('on', p >= i / (steps.length - 1) - .001));

    // final photos switch on as they rise
    lights.forEach(f => {
      const r = f.getBoundingClientRect();
      const l = reduce ? 1 : clamp((vh - r.top) / (vh * .75));
      f.style.setProperty('--lit', l.toFixed(3));
    });
    const fr = finalSec.getBoundingClientRect();
    finalSec.style.setProperty('--lit', reduce ? 1 : clamp((vh - fr.top) / vh).toFixed(3));

    // hero parallax
    if (!reduce && y < vh * 1.2) heroImg.parentElement.style.transform = `translateY(${y * .28}px)`;
    lightWords();
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ── hero glow follows the pointer ── */
  (() => {
    const hero = $('#hero'), glow = $('#glow');
    if (reduce || matchMedia('(hover: none)').matches) return;
    let tx = innerWidth / 2, ty = innerHeight / 2, x = tx, y = ty, raf;
    const loop = () => { x += (tx - x) * .12; y += (ty - y) * .12; glow.style.left = x + 'px'; glow.style.top = y + 'px'; raf = requestAnimationFrame(loop); };
    hero.addEventListener('pointerenter', () => { cancelAnimationFrame(raf); loop(); });
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => cancelAnimationFrame(raf));
  })();

  /* ── ring playground: same rings, different shapes ── */
  (() => {
    const svg = $('#cluster'); if (!svg) return;
    const NS = 'http://www.w3.org/2000/svg', N = 24, S = 66;
    const cable = document.createElementNS(NS, 'line');
    Object.entries({ class: 'cable', x1: 0, y1: -400, x2: 0, y2: 0 }).forEach(([k, v]) => cable.setAttribute(k, v));
    svg.appendChild(cable);
    // seeded random so each shape is stable
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const rings = Array.from({ length: N }, () => {
      const g = document.createElementNS(NS, 'g');
      const u = document.createElementNS(NS, 'use');
      u.setAttribute('href', '#ring'); u.setAttribute('x', -S / 2); u.setAttribute('y', -S / 2); u.setAttribute('width', S); u.setAttribute('height', S);
      g.appendChild(u); svg.appendChild(g); return g;
    });
    const layouts = {
      sphere: i => { // fibonacci sphere, projected
        const k = i + .5, phi = Math.acos(1 - 2 * k / N), th = Math.PI * (1 + Math.sqrt(5)) * k;
        const x = Math.cos(th) * Math.sin(phi), y = Math.cos(phi), z = Math.sin(th) * Math.sin(phi);
        return { x: x * 138, y: y * 138, s: .8 + z * .35, r: th * 57, sx: .45 + Math.abs(z) * .55, z };
      },
      column: i => {
        const lvl = Math.floor(i / 4), a = (i % 4) / 4 * Math.PI * 2 + lvl * .6;
        const z = Math.sin(a);
        return { x: Math.cos(a) * 62, y: -165 + lvl * 66, s: .75 + z * .25, r: lvl * 40 + i * 25, sx: .4 + Math.abs(z) * .6, z };
      },
      wave: i => {
        const t = i / (N - 1), x = -175 + t * 350;
        const z = Math.cos(t * Math.PI * 3);
        return { x, y: Math.sin(t * Math.PI * 3) * 70 + (i % 2 ? 22 : -22), s: .72 + z * .18, r: i * 33, sx: .5 + Math.abs(z) * .5, z };
      },
      halo: i => {
        const a = i / N * Math.PI * 2, z = Math.sin(a);
        return { x: Math.cos(a) * 165, y: Math.sin(a) * 55, s: .8 + z * .3, r: a * 57 + 90, sx: .35 + Math.abs(Math.cos(a)) * .55, z };
      }
    };
    const bulb = $('.bulb');
    const apply = name => {
      seed = { sphere: 7, column: 11, wave: 23, halo: 31 }[name];
      const f = layouts[name];
      const pts = rings.map((g, i) => ({ g, i, ...f(i) }));
      pts.sort((a, b) => a.z - b.z).forEach(p => svg.appendChild(p.g)); // depth order
      pts.forEach(p => {
        const jitter = (rnd() - .5) * 30;
        p.g.style.transitionDelay = reduce ? '0s' : (p.i * .025) + 's';
        p.g.style.transform = `translate(${p.x}px,${p.y}px) rotate(${p.r + jitter}deg) scale(${p.s * p.sx},${p.s})`;
        p.g.style.opacity = (.55 + (p.z + 1) * .22).toFixed(2);
        const shade = Math.round(150 + (p.z + 1) * 40);
        p.g.firstChild.style.color = `rgb(${shade + 46},${shade + 4},${Math.round(shade * .62)})`;
      });
      cable.setAttribute('y2', name === 'column' ? -150 : name === 'halo' ? -40 : -120);
      bulb.style.width = bulb.style.height = name === 'column' ? '30%' : name === 'halo' ? '36%' : '46%';
      $$('.shapes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.shape === name));
    };
    $$('.shapes button').forEach(b => b.addEventListener('click', () => { apply(b.dataset.shape); clearInterval(auto); }));
    // start collapsed at the centre, then bloom into the sphere on first view
    rings.forEach(g => { g.style.transform = 'translate(0px,0px) scale(.1)'; g.style.opacity = 0; });
    let auto, order = ['sphere', 'column', 'wave', 'halo'], k = 0;
    new IntersectionObserver((es, ob) => {
      if (!es[0].isIntersecting) return; ob.disconnect();
      setTimeout(() => apply('sphere'), 200);
      if (!reduce) auto = setInterval(() => { k = (k + 1) % order.length; apply(order[k]); }, 4200);
    }, { threshold: .35 }).observe(svg);
    // stop auto-cycling when the visitor leaves the section
    new IntersectionObserver(es => { if (!es[0].isIntersecting) clearInterval(auto); }).observe($('#play'));
  })();

  /* ── lightbox ── */
  (() => {
    const lb = $('#lb'), li = $('img', lb), lp = $('p', lb), close = $('button', lb);
    let opener = null;
    const shut = () => { lb.classList.remove('on'); opener && opener.focus(); };
    $$('figure.ph').forEach(f => {
      f.tabIndex = 0; f.setAttribute('role', 'button');
      const open = () => {
        const im = $('img', f); li.src = im.currentSrc || im.src; li.alt = im.alt;
        const cap = $('figcaption', f);
        lp.textContent = cap ? cap.innerText.replace(/\s*\n\s*/g, ' — ') : im.alt;
        opener = f; lb.classList.add('on'); close.focus();
      };
      f.addEventListener('click', open);
      f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', e => { if (e.target !== li) shut(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('on')) shut(); });
  })();
})();
