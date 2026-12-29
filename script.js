/* ==========================================================
   Lonas y carpas CNG — script.js
   Un solo número de WhatsApp, un solo motor de scroll (rAF).
   Todo el contenido es visible por defecto: el JS solo lo mejora.
   ========================================================== */
const WHATSAPP = "525662771857";

(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasJs = root.classList.contains('js');
  const fine = matchMedia('(pointer:fine)').matches;
  const desk = () => matchMedia('(min-width:900px)').matches;
  const wide = () => matchMedia('(min-width:700px)').matches;
  const vh = () => window.innerHeight || 800;

  /* ---------------- WhatsApp ---------------- */
  const waUrl = (m) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;
  function setWa(a) {
    a.href = waUrl(a.dataset.wa || 'Hola, quiero cotizar mi evento.');
    a.target = '_blank';
    a.rel = 'noopener';
  }
  if (!WHATSAPP) root.classList.add('sin-wa');
  else $$('[data-wa]').forEach(setWa);

  /* ---------------- Cargador + intro ---------------- */
  const ld = $('#cargador');
  const ldNum = $('#ldNum');
  const t0 = performance.now();
  (function contar() {
    if (!ldNum) return;
    const p = clamp((performance.now() - t0) / 1600);
    ldNum.textContent = String(Math.round(p * 100)).padStart(3, '0');
    if (p < 1) requestAnimationFrame(contar);
  })();
  let listo = false;
  function intro() {
    if (listo) return; listo = true;
    root.classList.add('listo');
  }
  setTimeout(intro, 1750);
  setTimeout(() => { if (ld) ld.style.display = 'none'; intro(); }, 2500);

  /* ---------------- Menú móvil ---------------- */
  const burger = $('#burger'), menu = $('#menu'), hdr = $('#hdr');
  function toggleMenu(open) {
    const o = open ?? !menu.classList.contains('abierto');
    menu.classList.toggle('abierto', o);
    burger.classList.toggle('x', o);
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Cerrar menú' : 'Abrir menú');
    menu.setAttribute('aria-hidden', !o);
    document.body.style.overflow = o ? 'hidden' : '';
  }
  burger && burger.addEventListener('click', () => toggleMenu());
  $$('#menu a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('abierto')) toggleMenu(false); });

  /* ---------------- Revelados (IO + respaldo por geometría) ---------------- */
  const rvs = $$('.rv, .rv-m');
  $$('.bento .rv, .mosaico .rv, .conts .rv, .acc .rv').forEach((el, i) => { el.style.transitionDelay = ((i % 4) * .09) + 's'; });
  const cnts = $$('.cont');
  if (hasJs) cnts.forEach(c => { const n = $('.cn', c); if (n) n.textContent = '0'; });

  function contador(el) {
    const n = $('.cn', el); if (!n) return;
    const target = parseInt(el.dataset.n, 10) || 0;
    if (window.anime) {
      const o = { v: 0 };
      window.anime({ targets: o, v: target, round: 1, duration: 1800, easing: 'easeOutExpo', update: () => { n.textContent = o.v; } });
    } else {
      const s = performance.now();
      (function f() { const p = clamp((performance.now() - s) / 1500); n.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })();
    }
  }
  function mostrar(el) {
    if (el.classList.contains('in')) return;
    el.classList.add('in');
    if (el.classList.contains('cont')) contador(el);
    setTimeout(() => { el.style.transitionDelay = '0s'; el.classList.add('fin'); }, 1600);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mostrar(e.target); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    rvs.forEach(el => io.observe(el));
  }
  function barrer() {
    const h = vh();
    for (const el of rvs) {
      if (el.classList.contains('in')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < h * .94 && r.bottom > 0) mostrar(el);
    }
  }
  let rafB = 0;
  const pedirBarrido = () => { if (!rafB) rafB = requestAnimationFrame(() => { rafB = 0; barrer(); }); };
  addEventListener('scroll', pedirBarrido, { passive: true });
  addEventListener('resize', pedirBarrido);
  setTimeout(barrer, 2000); setTimeout(barrer, 3500);
  addEventListener('load', () => setTimeout(barrer, 300));

  /* ---------------- Manifiesto: palabras ---------------- */
  const manif = $('[data-palabras]');
  let words = [];
  if (manif && hasJs) {
    const txt = manif.textContent.trim();
    manif.setAttribute('aria-label', txt);
    manif.innerHTML = txt.split(/\s+/).map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    words = $$('.w', manif);
  }

  /* ---------------- Motor de scroll ---------------- */
  const eff = [];
  function scrub(get, apply, opt = {}) { eff.push({ get, apply, v: 0, init: false, k: opt.k || .085, always: !!opt.always, last: null }); }
  const prog = $('#prog');
  const cursor = $('#cursor');
  let cx = 0, cy = 0, tx = 0, ty = 0, cOn = false;
  if (fine && cursor) addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!cOn) { cOn = true; cx = tx; cy = ty; cursor.style.opacity = 1; } }, { passive: true });

  // 1) Palabras del manifiesto
  if (words.length) {
    scrub(() => { const r = manif.getBoundingClientRect(); return clamp((vh() * .85 - r.top) / (r.height + vh() * .25)); },
      v => {
        const n = words.length;
        words.forEach((w, i) => {
          const o = clamp((v * (n + 6) - i) / 6);
          w.style.setProperty('--o', (.18 + .82 * o).toFixed(3));
          w.classList.toggle('act', o > 0 && o < .85);
        });
      });
  }
  // 2) Qué rentamos: pantalla fijada con riel horizontal
  const pin = $('[data-pin]'), track = $('[data-track]');
  if (pin && track) {
    scrub(() => { if (!desk()) return 0; const r = pin.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh())); },
      v => {
        if (!desk()) { track.style.transform = ''; return; }
        const max = Math.max(0, track.scrollWidth - window.innerWidth);
        track.style.transform = `translate3d(${(-v * max).toFixed(1)}px,0,0)`;
      });
    // puntos del carrusel móvil
    const dots = $('[data-dots]'), cards = $$('.rcard', track);
    if (dots) {
      dots.innerHTML = cards.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
      track.addEventListener('scroll', () => {
        const w = cards[0].getBoundingClientRect().width + 18;
        const i = clamp(Math.round(track.scrollLeft / w), 0, cards.length - 1);
        $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === i));
      }, { passive: true });
    }
  }
  // 3) Eventos: tarjetas apiladas
  const evs = $$('.ev');
  evs.forEach((card, i) => {
    const next = evs[i + 1]; if (!next) return;
    scrub(() => {
      if (!desk()) return 0;
      const top = parseFloat(getComputedStyle(card).top) || 84;
      const h = card.offsetHeight || 1;
      return clamp(1 - (next.getBoundingClientRect().top - top) / h);
    }, v => card.style.setProperty('--cubre', v.toFixed(3)), { k: .12 });
  });
  // 4) Proceso: la carpa se arma con el scroll
  const procG = $('[data-proc]');
  if (procG) {
    const drs = $$('.dr', procG), fades = $$('.fade', procG), luces = $$('.luz', procG), pasos = $$('.paso', procG), bar = $('#procBar');
    drs.forEach(el => { el.style.strokeDasharray = '1 2'; });
    let idx = -1;
    scrub(() => { const r = procG.getBoundingClientRect(); return clamp((-r.top + 60) / Math.max(1, r.height - vh() * .8)); },
      (v, now) => {
        drs.forEach(el => { const a = +el.dataset.a, b = +el.dataset.b; el.style.strokeDashoffset = (1 - clamp((v - a) / (b - a))).toFixed(3); });
        fades.forEach(el => { const a = +el.dataset.a, b = +el.dataset.b; const l = clamp((v - a) / (b - a)); el.style.opacity = (el.classList.contains('rfill') ? l * .14 / .14 * .14 : l).toFixed(3); });
        const on = clamp((v - .8) / .1);
        luces.forEach((el, i) => { el.style.opacity = (on * (.65 + .35 * Math.sin(now / 280 + i * 1.3))).toFixed(3); });
        if (bar) bar.style.transform = `scaleX(${v.toFixed(3)})`;
        const k = Math.min(3, Math.floor(v * 4));
        if (k !== idx) { idx = k; pasos.forEach((p, i) => p.classList.toggle('on', i === k)); }
      }, { always: true });
  }
  // 5) Galería: la imagen se abre en grande
  const abre = $('[data-abre]');
  if (abre) {
    const marco = $('.abre-marco', abre), frs = $$('.fr', abre);
    scrub(() => { const r = abre.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - vh())); },
      p => {
        const q = clamp(p / .6);
        marco.style.setProperty('--ix', (24 * (1 - q)).toFixed(2) + '%');
        marco.style.setProperty('--iy', (20 * (1 - q)).toFixed(2) + '%');
        marco.style.setProperty('--r', (28 * (1 - q)).toFixed(1) + 'px');
        marco.style.setProperty('--zz', (1.25 - .25 * q).toFixed(3));
        [.42, .6, .75].forEach((t, i) => frs[i] && frs[i].classList.toggle('on', p > t));
      });
  }
  // 6) Mosaico con parallax
  $$('.mcol').forEach(col => {
    const sp = parseFloat(col.dataset.par) || 0;
    scrub(() => { if (!wide()) return 0; const r = col.parentElement.getBoundingClientRect(); return r.top + r.height / 2 - vh() / 2; },
      d => { col.style.transform = wide() ? `translate3d(0,${(d * sp).toFixed(1)}px,0)` : ''; }, { k: .08 });
  });
  // 7) Cobertura: texto gigante horizontal
  const cob = $('.cob'), cobT = $('[data-cob]');
  if (cob && cobT) scrub(() => { const r = cob.getBoundingClientRect(); return clamp((vh() - r.top) / (vh() + r.height)); }, v => cobT.style.setProperty('--cp', v.toFixed(3)));
  // 8) Footer: CNG se llena de oro
  const fg = $('.foot-gran'), fl = $('.lleno');
  if (fg && fl) scrub(() => { const r = fg.getBoundingClientRect(); return clamp((vh() - r.top) / (r.height + vh() * .35)); }, v => fl.style.setProperty('--f', (v * 100).toFixed(1) + '%'));

  // Cinta: velocidad ligada al scroll
  const mq = $$('[data-mq]');
  let lastY = scrollY, vel = 0, frame = 0, lastDir = 0, lastRate = 1;

  function loop(now) {
    const y = scrollY;
    const dy = y - lastY; lastY = y;
    vel += (Math.abs(dy) - vel) * .12;
    // header
    hdr.classList.toggle('fondo', y > 40);
    if (!menu.classList.contains('abierto')) {
      if (dy > 2 && y > 200) hdr.classList.add('oculto');
      else if (dy < -2 || y < 120) hdr.classList.remove('oculto');
    }
    // barra de progreso
    const dh = document.documentElement.scrollHeight - vh();
    if (prog) prog.style.transform = `scaleX(${dh > 0 ? clamp(y / dh).toFixed(4) : 0})`;
    // cursor glow
    if (cOn) { cx += (tx - cx) * .12; cy += (ty - cy) * .12; cursor.style.transform = `translate3d(${cx}px,${cy}px,0)`; }
    // efectos
    for (const o of eff) {
      const t = o.get();
      if (t == null) continue;
      if (!o.init) { o.v = t; o.init = true; }
      o.v += (t - o.v) * o.k;
      if (Math.abs(t - o.v) < (Math.abs(t) > 5 ? .3 : .0005)) o.v = t;
      if (o.always || o.v !== o.last) { o.apply(o.v, now); o.last = o.v; }
    }
    // cinta
    if (mq.length && (frame % 4 === 0)) {
      const rate = +(1 + clamp(vel * .35, 0, 6)).toFixed(1);
      if (rate !== lastRate) { lastRate = rate; mq.forEach(el => el.getAnimations().forEach(a => { a.playbackRate = rate; })); }
    }
    if (frame % 20 === 0) barrer();
    frame++;
    requestAnimationFrame(loop);
  }
  try {
    if (hasJs && !reduce) {
      root.classList.add('eng');
    } else { eff.length = 0; }
    requestAnimationFrame(loop);
  } catch (e) { root.classList.remove('eng'); }

  /* ---------------- Botón magnético ---------------- */
  if (fine && !reduce) {
    $$('.mag').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--tx', clamp((e.clientX - r.left - r.width / 2) / r.width * 16, -8, 8).toFixed(1) + 'px');
        b.style.setProperty('--ty', clamp((e.clientY - r.top - r.height / 2) / r.height * 16, -8, 8).toFixed(1) + 'px');
      });
      b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
    });
  }

  /* ---------------- Reloj, constelaciones ---------------- */
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const ticks = $('#ticks');
  if (ticks) for (let i = 0; i < 24; i++) ticks.appendChild(mk('line', { x1: 60, y1: 9, x2: 60, y2: i % 6 === 0 ? 20 : 14, 'stroke-width': i % 6 === 0 ? 2 : 1, transform: `rotate(${i * 15} 60 60)` }));
  const cobSvg = $('#cobSvg');
  if (cobSvg) {
    const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const clusters = [{ cx: 330, cy: 250, n: 10, s: 1 }, { cx: 840, cy: 240, n: 13, s: 7 }];
    const all = [];
    clusters.forEach(c => {
      const pts = [];
      for (let i = 0; i < c.n; i++) {
        const a = rnd(c.s + i) * Math.PI * 2, d = 40 + rnd(c.s + i + 40) * 170;
        pts.push({ x: c.cx + Math.cos(a) * d * 1.3, y: c.cy + Math.sin(a) * d * .85 });
      }
      pts.forEach((p, i) => {
        pts.map((q, j) => ({ j, d: Math.hypot(p.x - q.x, p.y - q.y) })).filter(o => o.j > i).sort((a, b) => a.d - b.d).slice(0, 2).forEach(o => {
          const q = pts[o.j];
          const l = mk('line', { x1: p.x.toFixed(0), y1: p.y.toFixed(0), x2: q.x.toFixed(0), y2: q.y.toFixed(0) });
          l.style.animationDelay = (-rnd(i + o.j) * 3).toFixed(2) + 's';
          cobSvg.appendChild(l);
        });
      });
      all.push(...pts);
    });
    cobSvg.appendChild(mk('line', { x1: 480, y1: 250, x2: 700, y2: 240 }));
    all.forEach((p, i) => { const c = mk('circle', { cx: p.x.toFixed(0), cy: p.y.toFixed(0), r: 3.5 }); c.style.animationDelay = (-rnd(i + 3) * 3).toFixed(2) + 's'; cobSvg.appendChild(c); });
  }

  /* ---------------- Bento: borde que sigue al cursor ---------------- */
  const bxs = $$('.bx');
  bxs.forEach(b => b.addEventListener('pointermove', e => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', (e.clientX - r.left) + 'px'); b.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
  if (!fine && !reduce && bxs.length) {
    setInterval(() => {
      const s = performance.now();
      (function f() {
        const p = clamp((performance.now() - s) / 1400);
        bxs.forEach(b => { const w = b.clientWidth; b.style.setProperty('--mx', (p * (w + 200) - 100) + 'px'); b.style.setProperty('--my', (b.clientHeight * .35) + 'px'); });
        if (p < 1) requestAnimationFrame(f); else bxs.forEach(b => { b.style.setProperty('--mx', '-50%'); b.style.setProperty('--my', '-50%'); });
      })();
    }, 5000);
  }

  /* ---------------- Acordeón ---------------- */
  $$('[data-acc] .ac').forEach(ac => {
    const b = $('button', ac);
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') === 'true';
      $$('[data-acc] .ac').forEach(o => { o.classList.remove('abierto'); $('button', o).setAttribute('aria-expanded', 'false'); });
      if (!open) { ac.classList.add('abierto'); b.setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ---------------- Selector de colores ---------------- */
  const colorSec = $('#colores');
  if (colorSec) {
    const sws = $$('.sw', colorSec), cfs = $$('.cf', colorSec), nameEl = $('#colorN'), cta = $('#colorCta');
    let cur = 0, manual = false, timer;
    function setColor(i) {
      cur = i; const s = sws[i];
      colorSec.style.setProperty('--vuelo', s.dataset.c);
      sws.forEach((x, k) => { x.classList.toggle('on', k === i); x.setAttribute('aria-checked', k === i); });
      cfs.forEach((x, k) => x.classList.toggle('on', k === i));
      nameEl.textContent = s.dataset.n;
      cta.dataset.wa = `Hola, quiero una carpa con vuelos en color ${s.dataset.n}. ¿Tienen disponibilidad para mi fecha?`;
      if (WHATSAPP) setWa(cta);
    }
    sws.forEach((s, i) => s.addEventListener('click', () => { manual = true; clearInterval(timer); setColor(i); }));
    if (!reduce) timer = setInterval(() => { if (!manual) setColor((cur + 1) % sws.length); }, 3500);
  }

  /* ---------------- Mosaico: inclinación 3D + visor ---------------- */
  const tiles = $$('.tile');
  if (fine && !reduce) tiles.forEach(t => {
    t.addEventListener('pointermove', e => {
      const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.transform = `perspective(800px) rotateX(${((.5 - py) * 12).toFixed(2)}deg) rotateY(${((px - .5) * 12).toFixed(2)}deg)`;
      t.style.setProperty('--bx', (px * 100) + '%'); t.style.setProperty('--by', (py * 100) + '%');
    });
    t.addEventListener('pointerleave', () => { t.style.transform = ''; });
  });
  const visor = $('#visor');
  if (visor) {
    const lista = tiles.slice().sort((a, b) => a.dataset.i - b.dataset.i).map(t => { const im = $('img', t); return { src: im.getAttribute('src'), alt: im.alt }; });
    [['002', 'Interior de carpa blanca con vuelos rosas y ventanas arqueadas, de noche'], ['009', 'Montaje de carpa de Lonas y carpas CNG'], ['012', 'Carpa montada para evento por CNG'], ['020', 'Montaje de carpa y mobiliario de CNG']]
      .forEach(([n, alt]) => lista.push({ src: `assets/img/${n}-foto.jpg`, alt }));
    const vImg = $('#vImg'), vCap = $('#vCap');
    let cur = 0;
    const show = (i) => { cur = (i + lista.length) % lista.length; vImg.src = lista[cur].src; vImg.alt = lista[cur].alt; vCap.textContent = `${cur + 1} / ${lista.length} · ${lista[cur].alt}`; };
    tiles.forEach(t => t.addEventListener('click', () => {
      show(+t.dataset.i);
      if (visor.showModal) visor.showModal(); else visor.setAttribute('open', '');
    }));
    $('#vX').addEventListener('click', () => visor.close ? visor.close() : visor.removeAttribute('open'));
    $('#vPrev').addEventListener('click', () => show(cur - 1));
    $('#vNext').addEventListener('click', () => show(cur + 1));
    visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    let sx = null;
    visor.addEventListener('pointerdown', e => { sx = e.clientX; });
    visor.addEventListener('pointerup', e => { if (sx == null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });
  }

  /* ---------------- Formulario → WhatsApp ---------------- */
  const form = $('#form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    if (!WHATSAPP) return;
    const nombre = $('#f-nombre').value.trim(), err = $('#f-err');
    if (!nombre) { err.hidden = false; $('#f-nombre').focus(); return; }
    err.hidden = true;
    const tipo = $('#f-tipo').value, zona = $('#f-zona').value, fecha = $('#f-fecha').value, msg = $('#f-msg').value.trim();
    const need = $$('input[name="need"]:checked', form).map(i => i.value);
    let m = `Hola, soy ${nombre}. Quiero cotizar un evento (${tipo.toLowerCase()})`;
    if (fecha) { const [y, mo, d] = fecha.split('-'); m += ` para el ${d}/${mo}/${y}`; }
    m += ` en ${zona === 'Aún no lo sé' ? 'una zona por definir' : zona}.`;
    if (need.length) m += ` Necesito: ${need.join(', ')}.`;
    if (msg) m += ` ${msg}`;
    const w = window.open(waUrl(m), '_blank', 'noopener');
    if (!w) location.href = waUrl(m);
  });

  /* ---------------- WhatsApp flotante: etiqueta ---------------- */
  const tip = $('#waTip');
  if (tip && WHATSAPP) setTimeout(() => { tip.classList.add('ver'); setTimeout(() => tip.classList.remove('ver'), 5500); }, 6000);

  /* ==========================================================
     HERO: escena canvas (bokeh, guirnaldas, carpa 3D de alambre)
     ========================================================== */
  const cv = $('#escena');
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, dpr = 1, mobile = true, visible = true, run = false, time = 0, last = 0;
    let mx = 0, my = 0, smx = 0, smy = 0;
    const bokeh = [];
    const sprite = (rgb, size = 64) => {
      const c = document.createElement('canvas'); c.width = c.height = size;
      const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.35, `rgba(${rgb},.45)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
    };
    const sGold = sprite('201,165,94'), sGlow = sprite('255,217,138');
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mobile = W < 700;
      bokeh.length = 0;
      const n = mobile ? 40 : 90;
      for (let i = 0; i < n; i++) bokeh.push({ x: Math.random() * W, y: Math.random() * H, r: 6 + Math.random() * (mobile ? 22 : 34), a: .06 + Math.random() * .29, sp: 6 + Math.random() * 18, ph: Math.random() * 6.28, fr: .3 + Math.random() * .8, sw: 10 + Math.random() * 30 });
    }
    // Carpa a dos aguas
    const V = [[-4, 0, -2.5], [4, 0, -2.5], [4, 0, 2.5], [-4, 0, 2.5], [-4, 2.2, -2.5], [4, 2.2, -2.5], [4, 2.2, 2.5], [-4, 2.2, 2.5], [-4, 3.6, 0], [4, 3.6, 0]];
    const E = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 5], [2, 6], [3, 7], [4, 5], [5, 6], [6, 7], [7, 4], [8, 9], [4, 8], [7, 8], [5, 9], [6, 9]];
    [-2, 0, 2].forEach(x => {
      const a = V.push([x, 2.2, -2.5]) - 1, b = V.push([x, 3.6, 0]) - 1, c = V.push([x, 2.2, 2.5]) - 1;
      E.push([a, b], [b, c]);
    });
    [-2, 2].forEach(x => [-2.5, 2.5].forEach(z => {
      const a = V.push([x, 0, z]) - 1, b = V.push([x, 2.2, z]) - 1; E.push([a, b]);
    }));
    const tables = [[-2.6, -1], [0, -1], [2.6, -1], [-2.6, 1], [0, 1], [2.6, 1]];
    function proj(p, ang, tilt, S, ox, oy) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      let x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1] - 1.8;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const y2 = y * ct - z * st, z2 = y * st + z * ct;
      const k = 12 / (12 + z2 + 4);
      return [ox + x * S * k, oy - y2 * S * k, k];
    }
    function frame(dt) {
      time += dt;
      smx += (mx - smx) * .05; smy += (my - smy) * .05;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      // bokeh
      for (const b of bokeh) {
        b.y -= b.sp * dt; if (b.y < -b.r * 2) { b.y = H + b.r * 2; b.x = Math.random() * W; }
        const x = b.x + Math.sin(time * b.fr + b.ph) * b.sw, al = b.a * (.65 + .35 * Math.sin(time * b.fr * 2 + b.ph));
        ctx.globalAlpha = al; const s = b.r * 2; ctx.drawImage(sGold, x - b.r, b.y - b.r, s, s);
      }
      // guirnaldas
      const nb = mobile ? 12 : 16;
      for (let g = 0; g < 3; g++) {
        const y0 = H * (.07 + g * .055), sag = H * (.05 + g * .012);
        ctx.globalAlpha = .35; ctx.strokeStyle = 'rgba(201,165,94,.6)'; ctx.lineWidth = 1; ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const t = i / 40, x = -W * .02 + t * W * 1.04, y = y0 + sag * 4 * t * (1 - t) + Math.sin(time * .8 + g) * 3; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        for (let i = 0; i < nb; i++) {
          const t = (i + .5) / nb, x = -W * .02 + t * W * 1.04, y = y0 + sag * 4 * t * (1 - t) + Math.sin(time * .8 + g) * 3 + 6 + Math.sin(time * 1.1 + i) * 1.5;
          const f = .55 + .45 * Math.sin(time * 1.7 + i + g * 2);
          ctx.globalAlpha = .5 * f; ctx.drawImage(sGlow, x - 14, y - 14, 28, 28);
          ctx.globalAlpha = .9 * f; ctx.fillStyle = '#FFD98A'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 6.283); ctx.fill();
        }
      }
      // carpa 3D
      const S = mobile ? Math.min(W * .062, 30) : Math.min(W * .05, H * .085, 86);
      const ox = mobile ? W / 2 : W * .73, oy = mobile ? H * .52 : H * .56;
      const ang = time * .12 + smx * .25, tilt = -.16 + smy * .14;
      const A = mobile ? .35 : 1;
      const P = V.map(v => proj(v, ang, tilt, S, ox, oy));
      // rejilla de piso
      ctx.lineWidth = 1;
      for (let i = -7; i <= 7; i++) {
        for (let j = -5; j < 5; j++) {
          const a = proj([i, 0, j], ang, tilt, S, ox, oy), b = proj([i, 0, j + 1], ang, tilt, S, ox, oy);
          const f = Math.max(0, 1 - Math.hypot(i, j + .5) / 8);
          ctx.globalAlpha = .22 * f * A; ctx.strokeStyle = '#C9A55E'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
      }
      for (let j = -5; j <= 5; j++) {
        for (let i = -7; i < 7; i++) {
          const a = proj([i, 0, j], ang, tilt, S, ox, oy), b = proj([i + 1, 0, j], ang, tilt, S, ox, oy);
          const f = Math.max(0, 1 - Math.hypot(i + .5, j) / 8);
          ctx.globalAlpha = .22 * f * A; ctx.strokeStyle = '#C9A55E'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        }
      }
      // mesas
      ctx.strokeStyle = 'rgba(240,213,140,.7)'; ctx.globalAlpha = .4 * A;
      tables.forEach(([x, z]) => {
        const q = [[x - .6, z - .35], [x + .6, z - .35], [x + .6, z + .35], [x - .6, z + .35]].map(([a, b]) => proj([a, .5, b], ang, tilt, S, ox, oy));
        ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke();
      });
      // aristas y vértices
      ctx.globalAlpha = A; ctx.strokeStyle = 'rgba(201,165,94,.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); E.forEach(([a, b]) => { ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); }); ctx.stroke();
      ctx.fillStyle = '#FFD98A';
      P.forEach((p, i) => { ctx.globalAlpha = A * (.6 + .4 * Math.sin(time * 2 + i)); ctx.beginPath(); ctx.arc(p[0], p[1], 2, 0, 6.283); ctx.fill(); });
      // haz de luz diagonal cada 7 s
      const ph = (time % 7) / 7, bx = -W * .3 + ph * W * 1.6;
      ctx.save(); ctx.transform(1, 0, -.35, 1, 0, 0);
      const gr = ctx.createLinearGradient(bx - 110, 0, bx + 110, 0);
      gr.addColorStop(0, 'rgba(255,217,138,0)'); gr.addColorStop(.5, 'rgba(255,217,138,.09)'); gr.addColorStop(1, 'rgba(255,217,138,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = gr; ctx.fillRect(bx - 110, 0, 220, H); ctx.restore();
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    function tick(now) {
      if (!run) return;
      const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      frame(dt);
      requestAnimationFrame(tick);
    }
    function start() { if (run || reduce || !visible || document.hidden) return; run = true; last = performance.now(); requestAnimationFrame(tick); }
    function stop() { run = false; }
    resize();
    if (reduce) { frame(.016); } else start();
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { resize(); if (reduce) frame(.016); }, 150); });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; visible ? start() : stop(); }).observe(cv.parentElement);
    addEventListener('pointermove', e => { mx = (e.clientX / window.innerWidth - .5) * 2; my = (e.clientY / window.innerHeight - .5) * 2; }, { passive: true });
  }
})();
