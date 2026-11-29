import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './style.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { sizes, fitments, wheels, stores, brands, pitstop, promises, waLink, PHONE, PHONE_HREF } from './data.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const page = document.body.dataset.page;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;
const desktop = matchMedia('(min-width: 961px)').matches;
const pad = (n, l = 2) => String(n).padStart(l, '0');
const fill = (sel, html) => $$(sel).forEach((el) => (el.innerHTML = html));

const FINISH_NAMES = ['Diamond cut', 'Gloss black', 'Hyper silver', 'Gunmetal', 'Copper'];

/* =================================================================== render */
function render() {
  // size dial (home)
  fill('[data-dial-track]', sizes.map((s) => `<span class="dial__num" data-in="${s.in}">${s.in}<small>″</small></span>`).join(''));

  // sizes grid (wheels)
  fill('[data-sizes]', sizes.map((s) => `
    <a class="size-tile" href="${s.url}" target="_blank" rel="noopener" data-fade style="--k:${(s.in - 12) / 8}">
      <span class="size-tile__ring" aria-hidden="true"></span>
      <span class="size-tile__n">${s.in}<small>″</small></span>
      <span class="mono size-tile__from">${s.from ? `From ₹${s.from}` : 'View range'}</span>
      <span class="size-tile__go" aria-hidden="true">↗</span>
    </a>`).join(''));

  // wheel wall
  fill('[data-wheel-wall]', wheels.map((w, i) => `
    <a class="wheel-card" href="${w.url}" target="_blank" rel="noopener" style="--i:${i}">
      <span class="wheel-card__size">${w.size}″</span>
      <span class="wheel-card__img"><img src="${w.img}" alt="${w.name} ${w.size} inch alloy wheel, ${w.finish.toLowerCase()}" width="640" height="640" loading="lazy" /></span>
      <span class="wheel-card__meta">
        <b>${w.name}</b>
        <span>${w.finish}${w.holes ? ` · ${w.holes}` : ''}</span>
      </span>
      <span class="mono wheel-card__go">View on store ↗</span>
    </a>`).join(''));

  // pit stop
  const icons = {
    Fitting: `<svg viewBox="0 0 120 120" class="pi pi--fit"><circle cx="60" cy="60" r="44" class="pi__tyre"/><circle cx="60" cy="60" r="24" class="pi__rim"/><g class="pi__nuts">${[0, 1, 2, 3, 4].map((i) => { const a = i * 72 - 90; return `<circle cx="${60 + Math.cos(a * Math.PI / 180) * 13}" cy="${60 + Math.sin(a * Math.PI / 180) * 13}" r="3.4"/>`; }).join('')}</g><g class="pi__wrench"><rect x="57" y="8" width="6" height="40" rx="3"/><rect x="52" y="44" width="16" height="10" rx="2"/></g></svg>`,
    Alignment: `<svg viewBox="0 0 120 120" class="pi pi--align"><path d="M18 84 A46 46 0 0 1 102 84" class="pi__gauge"/>${[-60, -30, 0, 30, 60].map((d) => `<line x1="60" y1="38" x2="60" y2="46" transform="rotate(${d} 60 84)" class="pi__tick"/>`).join('')}<line x1="60" y1="84" x2="60" y2="46" class="pi__needle"/><circle cx="60" cy="84" r="5" class="pi__hub"/><text x="60" y="108" class="pi__read">0.0°</text></svg>`,
    Balancing: `<svg viewBox="0 0 120 120" class="pi pi--bal"><g class="pi__spin"><circle cx="60" cy="56" r="40" class="pi__tyre"/><circle cx="60" cy="56" r="20" class="pi__rim"/><rect x="56" y="18" width="8" height="6" rx="1" class="pi__weight"/></g><rect x="22" y="104" width="76" height="8" rx="4" class="pi__level"/><circle cx="60" cy="108" r="3.4" class="pi__bubble"/></svg>`,
  };
  fill('[data-pitstop]', pitstop.map((s) => `
    <article class="pit-step" data-fade>
      <div class="pit-step__icon">${icons[s.name]}</div>
      <p class="mono pit-step__k">${s.k}</p>
      <h3>${s.name}</h3>
      <p>${s.text}</p>
    </article>`).join(''));

  // odometer digits
  $$('[data-odo]').forEach((el) => {
    const n = +el.dataset.odo;
    const str = el.hasAttribute('data-inr') ? n.toLocaleString('en-IN') : String(n);
    el.innerHTML = [...str].map((ch) => /\d/.test(ch)
      ? `<span class="odo__col" data-d="${ch}"><span>${[...'01234567890'].map((d) => `<i>${d}</i>`).join('')}</span></span>`
      : `<span class="odo__sep">${ch}</span>`).join('') + (el.hasAttribute('data-plus') ? '<span class="odo__plus">+</span>' : '');
    el.setAttribute('aria-label', str + (el.hasAttribute('data-plus') ? '+' : ''));
  });

  // tread marquee
  const b = brands.map((n) => `<span>${n}</span><i aria-hidden="true"></i>`).join('');
  fill('[data-brands]', b + b + b);

  // route
  fill('[data-route]', `
    <div class="route__track" aria-hidden="true"><i data-route-fill></i></div>
    ${stores.map((s, i) => `
      <article class="stop" style="--i:${i}">
        <div class="stop__pin" aria-hidden="true"><span>${pad(i + 1)}</span></div>
        <figure class="stop__photo"><img src="${s.img}" alt="Bombay Tyres store front, ${s.area}" loading="lazy" width="460" height="425" /></figure>
        <div class="stop__body">
          <p class="mono stop__station">${s.station} station ${i === 0 ? '· South' : i === stores.length - 1 ? '· North' : ''}</p>
          <h3 class="stop__name">${s.area}${s.side ? ` <span>(${s.side[0]})</span>` : ''}</h3>
          <p class="stop__addr">${s.address}</p>
          <a class="link-arrow" href="${s.map}" target="_blank" rel="noopener">Directions <span>↗</span></a>
        </div>
      </article>`).join('')}`);

  fill('[data-mini-stores]', stores.map((s) => `
    <a class="mini-store" href="${s.map}" target="_blank" rel="noopener" data-fade>
      <img src="${s.img}" alt="" loading="lazy" width="460" height="425" />
      <span class="mini-store__name">${s.area}${s.side ? ` (${s.side[0]})` : ''}</span>
      <span class="mono">Directions ↗</span>
    </a>`).join(''));

  fill('[data-promises]', promises.map((p, i) => `
    <article class="plate" data-fade>
      <p class="plate__no">${pad(i + 1)}</p>
      <h3>${p.name}</h3>
      <p>${p.text}</p>
    </article>`).join(''));

  // car picker (wheels)
  const cars = [...new Set(Object.values(fitments).flat())];
  fill('[data-car]', `
    <div class="car__chips" role="radiogroup" aria-label="Your car">
      ${cars.map((c, i) => `<button type="button" class="chip" role="radio" aria-checked="${i === 0}" data-car-name="${c}">${c}</button>`).join('')}
    </div>
    <div class="car__result" aria-live="polite" data-car-result></div>
    <p class="mono source">Based on the “Shop by car” tags on bombaytyres.com. Not on the list? Ask us on WhatsApp.</p>`);

  // quote builder
  fill('[data-quote]', `
    <fieldset class="qb__q"><legend><span class="mono">01</span> I need</legend>
      <div class="qb__opts" data-q="need">${['Alloy wheels', 'Tyres', 'Wheels + tyres', 'Car accessories'].map((o, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${o}</button>`).join('')}</div></fieldset>
    <fieldset class="qb__q"><legend><span class="mono">02</span> Size</legend>
      <div class="qb__opts" data-q="size">${['Not sure', ...sizes.map((s) => `${s.in}″`)].map((o, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${o}</button>`).join('')}</div></fieldset>
    <fieldset class="qb__q"><legend><span class="mono">03</span> My car</legend>
      <input class="qb__input" name="car" placeholder="e.g. Hyundai Creta 2023" autocomplete="off" /></fieldset>
    <fieldset class="qb__q"><legend><span class="mono">04</span> Nearest store</legend>
      <div class="qb__opts" data-q="store">${['Any', ...stores.map((s) => s.area)].map((o, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${o}</button>`).join('')}</div></fieldset>
    <div class="qb__out">
      <p class="mono label">Your message</p>
      <p class="qb__preview" data-q-preview></p>
      <div class="qb__actions">
        <a class="btn btn--red magnetic" data-q-send target="_blank" rel="noopener">Send on WhatsApp <span>↗</span></a>
        <a class="btn btn--ghost" href="${PHONE_HREF}">Call ${PHONE}</a>
      </div>
    </div>`);

  $$('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
  $$(`[data-nav="${page}"]`).forEach((a) => a.setAttribute('aria-current', 'page'));
}
render();

/* ============================================================ interactions */
function quoteBuilder() {
  $$('[data-quote]').forEach((form) => {
    const state = { need: 'Alloy wheels', size: 'Not sure', store: 'Any', car: '' };
    const preview = $('[data-q-preview]', form), send = $('[data-q-send]', form);
    const update = () => {
      const lines = [
        `Hi Bombay Tyres, I'm looking for ${state.need.toLowerCase()}${state.size !== 'Not sure' ? ` in ${state.size}` : ''}.`,
        state.car ? `My car: ${state.car}.` : '',
        state.store !== 'Any' ? `Nearest store for me: ${state.store}.` : '',
        'Please share options and prices.',
      ].filter(Boolean);
      preview.textContent = lines.join(' ');
      send.href = waLink(lines.join('\n'));
    };
    $$('[data-q]', form).forEach((group) => {
      group.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        $$('button', group).forEach((x) => x.setAttribute('aria-pressed', x === b));
        state[group.dataset.q] = b.textContent;
        gsap.fromTo(b, { scale: 0.92 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.5)' });
        update();
      });
    });
    $('input', form).addEventListener('input', (e) => { state.car = e.target.value.trim(); update(); });
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
  });
}

function carPicker() {
  const root = $('[data-car]'); if (!root) return;
  const out = $('[data-car-result]', root);
  const show = (car) => {
    const fits = Object.entries(fitments).filter(([, list]) => list.includes(car)).map(([k]) => +k);
    const sz = car.includes('Thar') ? [18] : [15, 16, 17];
    const all = [...new Set([...fits, ...sz])].sort();
    out.innerHTML = `
      <p class="car__name">${car}</p>
      <p class="car__line">Designs tagged for your car come in</p>
      <div class="car__sizes">${all.map((s) => { const z = sizes.find((x) => x.in === s); return `<a class="car__size" href="${z.url}" target="_blank" rel="noopener">${s}″<small>${z.from ? `from ₹${z.from}` : 'view'}</small></a>`; }).join('')}</div>
      <a class="link-arrow" href="${waLink(`Hi Bombay Tyres, which alloy wheels fit my ${car}?`)}" target="_blank" rel="noopener">Ask what fits your ${car} <span>↗</span></a>`;
    gsap.from($$('.car__size, .car__name, .car__line', out), { y: 20, autoAlpha: 0, stagger: 0.05, duration: 0.6, ease: 'power3.out' });
  };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-car-name]'); if (!b) return;
    $$('[data-car-name]', root).forEach((x) => x.setAttribute('aria-checked', x === b));
    show(b.dataset.carName);
  });
  show($('[data-car-name]', root).dataset.carName);
}

/* =========================================================== smooth scroll */
const lenis = reduce ? null : new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const scrollTo = (t) => (lenis ? lenis.scrollTo(t, { offset: -60, duration: 1.4 }) : $(t)?.scrollIntoView());
let velocity = 0;
const header = $('.site-header');
let lastY = 0;
const onScroll = (y, v = 0) => {
  velocity = v;
  header.classList.toggle('is-hidden', y > lastY && y > 200 && !document.body.classList.contains('menu-open'));
  header.classList.toggle('is-solid', y > 60);
  lastY = y;
};
lenis ? lenis.on('scroll', ({ scroll, velocity: v }) => onScroll(scroll, v)) : addEventListener('scroll', () => onScroll(scrollY));

/* =================================================================== split */
const splits = new Map();
const words = (el) => { if (!splits.has(el)) splits.set(el, SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'w' })); return splits.get(el).words; };
// split into words first so a word never breaks across lines
const chars = (el) => { if (!splits.has(el)) splits.set(el, SplitText.create(el, { type: 'words,chars', mask: 'chars', charsClass: 'c', wordsClass: 'cw' })); return splits.get(el).chars; };

function reveals() {
  const inStory = (el) => el.closest('.story');
  $$('[data-words]').filter((el) => !inStory(el)).forEach((el) => {
    gsap.from(words(el), { yPercent: 120, rotate: 4, duration: 1.1, ease: 'expo.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  $$('[data-fade]').filter((el) => !inStory(el)).forEach((el) => {
    gsap.from(el, { y: 30, autoAlpha: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 94%' } });
  });
  $$('[data-chars]').forEach((el) => {
    const c = chars(el);
    gsap.from(c, { yPercent: 115, skewX: -12, duration: 1.2, ease: 'expo.out', stagger: 0.03, scrollTrigger: { trigger: el, start: 'top 92%' } });
  });
  $$('[data-scrub-words]').forEach((el) => {
    const w = SplitText.create(el, { type: 'words' }).words;
    gsap.fromTo(w, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: true } });
  });
}

/* ============================================================== home story */

/* ---------------------------------------------------- 3D, with a safe fallback */
// Some devices can't create a WebGL context (old phones, locked-down laptops, some in-app
// browsers). Then we skip 3D entirely: the copy and every animation still work over a static
// background, and nothing waits on the scene.
const NO_SCENE = { state: null, setProgress() {}, setActive() {}, setFinish() {}, setStyle() {}, setSize() {}, setExplode() {}, destroy() {} };
async function safeScene(canvas, opts) {
  try {
    const mod = await import('./scene.js');
    return { scene: mod.createScene(canvas, opts), mod };
  } catch (err) {
    console.warn('3D disabled:', err?.message || err);
    document.documentElement.classList.add('no-webgl');
    canvas?.setAttribute('hidden', '');
    return { scene: NO_SCENE, mod: null };
  }
}

async function story() {
  const stage = $('#story'); if (!stage) return;
  const canvas = $('#webgl');
  const { scene, mod } = await safeScene(canvas, { mode: 'story' });

  const W = [[-1, 0.07], [0.11, 0.22], [0.25, 0.4], [0.44, 0.63], [0.67, 0.86], [0.9, 2]];
  const chapters = $$('.chapter', stage);
  const tl = gsap.timeline({ paused: true });
  tl.to({}, { duration: 1 }, 0);
  chapters.forEach((ch, i) => {
    const w = words($('[data-words]', ch)), f = $$('[data-fade]', ch);
    const [a, b] = W[i];
    if (a >= 0) {
      tl.fromTo(w, { yPercent: 120, rotate: 4 }, { yPercent: 0, rotate: 0, stagger: 0.005, duration: 0.03, ease: 'power3.out' }, a);
      tl.fromTo(f, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, stagger: 0.004, duration: 0.025 }, a + 0.012);
    }
    if (b <= 1) {
      tl.fromTo(w, { yPercent: 0 }, { yPercent: -120, stagger: 0.003, duration: 0.025, ease: 'power2.in', immediateRender: false }, b - 0.03);
      tl.fromTo(f, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -16, duration: 0.02, immediateRender: false }, b - 0.03);
    }
  });

  const sizeEl = $('.story__size'), sizeNum = $('[data-size-num]');
  const chips = $$('.finish-chips li');
  const hudSize = $('[data-hud-size]'), hudFin = $('[data-hud-finish]'), rpm = $('[data-rpm]'), tach = $('[data-tach]'), counter = $('[data-chapter]');
  const tachLen = tach.getTotalLength();
  tach.style.strokeDasharray = tachLen;
  let current = -1, introTl = null;

  ScrollTrigger.create({
    trigger: stage, start: 'top top', end: 'bottom bottom', scrub: 0.7, animation: tl,
    onUpdate(self) {
      const p = self.progress;
      scene.setProgress(p);
      if (introTl && p > 0.004) { introTl.progress(1).kill(); introTl = null; }
      let a = W.findIndex(([x, y]) => p >= x && p < y);
      if (a === -1) a = W.findIndex(([x]) => p < x) - 1;
      if (a !== current) { current = a; chapters.forEach((c, i) => c.classList.toggle('is-active', i === a)); counter.textContent = pad(Math.max(a, 0) + 1); }
    },
  });

  // HUD reads the live wheel state every frame
  gsap.ticker.add(() => {
    const st = scene.state; if (!st) return;
    const s = Math.round(st.size);
    hudSize.textContent = `${s}″`;
    const fi = Math.round(st.fin);
    hudFin.textContent = FINISH_NAMES[fi];
    chips.forEach((c, i) => c.classList.toggle('is-on', i === fi));
    const r = Math.round(Math.abs(st.spin) * 60 / (Math.PI * 2) * 10); // display rpm, exaggerated 10×
    rpm.textContent = r;
    tach.style.strokeDashoffset = tachLen * (1 - Math.min(1, Math.abs(st.spin) / 7));
    sizeNum.textContent = s;
    const sizeOn = current === 3 ? 1 : 0;
    sizeEl.style.opacity = sizeOn;
  });

  gsap.to(canvas, {
    autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: '.dial', start: 'top bottom', end: 'top 30%', scrub: true, onLeave: () => scene.setActive(false), onEnterBack: () => scene.setActive(true) },
  });

  return () => {
    const first = chapters[0];
    introTl = gsap.timeline()
      .from(words($('[data-words]', first)), { yPercent: 120, rotate: 4, duration: 1.3, ease: 'expo.out', stagger: 0.07 }, 0.1)
      .from($$('[data-fade]', first), { autoAlpha: 0, y: 24, duration: 1.1, ease: 'power3.out', stagger: 0.1 }, 0.5);
    gsap.from(canvas, { autoAlpha: 0, duration: 2, ease: 'power2.out' });
    first.classList.add('is-active');
  };
}

/* ============================================================== size dial */
function dial() {
  const sec = $('.dial'); if (!sec) return;
  const track = $('[data-dial-track]', sec), nums = $$('.dial__num', track), info = $('[data-dial-info]', sec);
  const prog = $('[data-dial-progress]', sec), ring = $('.dial__ring', sec);
  const len = 2 * Math.PI * 190;
  prog.style.strokeDasharray = len;
  let idx = -1;
  const setInfo = (i) => {
    if (i === idx) return; idx = i;
    const s = sizes[i];
    const cars = fitments[s.in];
    info.innerHTML = `
      <p class="mono label">${s.in}-inch alloys</p>
      <p class="dial__price">${s.from ? `<small>From</small> ₹${s.from}` : '<small>Ask for</small> prices'}<span class="mono">set of 4</span></p>
      ${cars ? `<p class="dial__cars"><span class="mono">Tagged for</span> ${cars.join(' · ')}</p>` : '<p class="dial__cars"><span class="mono">Fitment</span> Tell us your car and we’ll confirm.</p>'}
      <a class="btn btn--red magnetic" href="${s.url}" target="_blank" rel="noopener">Shop ${s.in}″ <span>↗</span></a>`;
    gsap.from(info.children, { y: 18, autoAlpha: 0, stagger: 0.05, duration: 0.5, ease: 'power3.out' });
    nums.forEach((n, j) => n.classList.toggle('is-on', j === i));
  };
  const place = (p) => {
    const f = p * (sizes.length - 1);
    const i = Math.round(f);
    const step = nums[0].offsetWidth;
    gsap.set(track, { x: -f * step });
    nums.forEach((n, j) => {
      const d = Math.abs(j - f);
      n.style.setProperty('--d', Math.min(d, 3));
    });
    ring.style.setProperty('--s', 0.62 + p * 0.38);
    prog.style.strokeDashoffset = len * (1 - p);
    setInfo(i);
  };
  ScrollTrigger.create({
    trigger: sec, start: 'top top', end: () => '+=' + innerHeight * 2.4, pin: $('.dial__pin', sec), scrub: 0.4,
    snap: { snapTo: 1 / (sizes.length - 1), duration: 0.4, ease: 'power2.inOut', delay: 0.05 },
    onUpdate: (self) => place(self.progress),
  });
  place(0);
}

/* ============================================================= wheel wall */
function wall() {
  $$('.wall').forEach((sec) => {
    const rail = $('.wall__rail', sec);
    const imgs = $$('.wheel-card__img img', rail);
    if (desktop) {
      gsap.to(rail, { x: () => -(rail.scrollWidth - innerWidth + 80), ease: 'none', scrollTrigger: { trigger: sec, start: 'top 70%', end: 'bottom 20%', scrub: 0.6, invalidateOnRefresh: true } });
    }
    gsap.to($('.wall__bg', sec), { xPercent: -30, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
    // wheels roll: rotation follows scroll distance, plus a little idle spin
    let rot = 0;
    gsap.ticker.add((t, dt) => {
      rot += (velocity * 0.9) + dt * 0.012;
      imgs.forEach((im, i) => (im.style.transform = `rotate(${rot * (i % 2 ? -1 : 1)}deg)`));
    });
  });
}

/* ================================================================ pit stop */
function pit() {
  $$('.pit').forEach((sec) => {
    ScrollTrigger.create({ trigger: sec, start: 'top 70%', once: true, onEnter: () => {
      sec.classList.add('is-in');
      const z = $('[data-zero]', sec), o = { v: 2999 };
      gsap.to(o, { v: 0, duration: 1.8, ease: 'power4.out', onUpdate: () => (z.textContent = Math.round(o.v).toLocaleString('en-IN')) });
    } });
    gsap.fromTo($$('.kerb', sec), { backgroundPositionX: 0 }, { backgroundPositionX: 400, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ================================================================ odometer */
function odometer() {
  $$('[data-odo]').forEach((el) => {
    const cols = $$('.odo__col', el);
    cols.forEach((c) => gsap.set($('span', c), { yPercent: 0 }));
    ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => {
      cols.forEach((c, i) => {
        const d = +c.dataset.d;
        // roll through a full turn before landing: the strip is 0..9,0 (11 cells)
        const target = -(d / 11) * 100;
        gsap.fromTo($('span', c), { yPercent: -(10 / 11) * 100 }, { yPercent: target, duration: 1.6 + i * 0.18, ease: 'power3.out', delay: 0.1 });
      });
    } });
  });
}

/* =================================================================== route */
function route() {
  $$('[data-route]').forEach((root) => {
    const fillEl = $('[data-route-fill]', root);
    const stops = $$('.stop', root);
    gsap.fromTo(fillEl, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top 60%', end: 'bottom 60%', scrub: true } });
    stops.forEach((s) => {
      ScrollTrigger.create({ trigger: s, start: 'top 62%', end: 'bottom 40%', onToggle: (self) => self.isActive && s.classList.add('is-reached') });
      gsap.from($('.stop__photo', s), { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.out', scrollTrigger: { trigger: $('.stop__photo', s), start: 'top 95%' } });
      gsap.fromTo($('.stop__photo img', s), { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1.15, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.from($$('.stop__body > *', s), { y: 30, autoAlpha: 0, stagger: 0.07, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 70%' } });
    });
  });
}

/* ========================================================== configurator */
async function configurator() {
  const canvas = $('#config'); if (!canvas) return;
  const { scene, mod } = await safeScene(canvas, { mode: 'config' });
  if (!mod) return;
  const { FINISHES, STYLES } = mod;
  const st = { fin: 0, style: 0, size: 17, ex: false };
  const name = $('[data-cfg-name]'), sizeOut = $('[data-cfg-size-out]'), sizeBig = $('[data-cfg-size]'), shop = $('[data-cfg-shop]');
  const sw = $('[data-cfg-finishes]'), styles = $('[data-cfg-styles]');
  sw.innerHTML = FINISHES.map((f, i) => `<button type="button" class="swatch" aria-pressed="${i === 0}" style="--a:${f.face};--b:${f.side}" title="${f.name}"><i></i><span>${f.name}</span></button>`).join('');
  styles.innerHTML = STYLES.map((s, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${s.name}</button>`).join('');
  const sync = () => {
    name.textContent = `${STYLES[st.style].name} · ${FINISHES[st.fin].name}`;
    sizeOut.textContent = `${st.size}″`; sizeBig.textContent = st.size;
    const z = sizes.find((s) => s.in === st.size);
    shop.href = z.url;
    shop.firstChild.textContent = `Shop ${z.in}″ wheels `;
  };
  sw.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = [...sw.children].indexOf(b); $$('button', sw).forEach((x) => x.setAttribute('aria-pressed', x === b)); st.fin = i; scene.setFinish(i); sync(); });
  styles.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = [...styles.children].indexOf(b); $$('button', styles).forEach((x) => x.setAttribute('aria-pressed', x === b)); st.style = i; scene.setStyle(i); sync(); });
  $('[data-cfg-size-in]').addEventListener('input', (e) => { st.size = sizes[+e.target.value].in; scene.setSize(st.size); sync(); });
  const exBtn = $('[data-cfg-explode]');
  exBtn.addEventListener('click', () => { st.ex = !st.ex; scene.setExplode(st.ex ? 1 : 0); exBtn.textContent = st.ex ? 'Assemble' : 'Exploded view'; exBtn.setAttribute('aria-pressed', st.ex); });
  ScrollTrigger.create({ trigger: canvas, start: 'top bottom', end: 'bottom top', onToggle: (s) => scene.setActive(s.isActive) });
  sync();
}

/* ============================================================ hero extras */
function heroes() {
  const wheel = $('.about-wheel img');
  if (wheel) gsap.to(wheel, { rotate: 360, ease: 'none', scrollTrigger: { trigger: 'body', start: 'top top', end: '+=2000', scrub: true } });
  $$('.page-hero__stripes').forEach((el) => gsap.to(el, { backgroundPositionX: 600, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top top', end: 'bottom top', scrub: true } }));
}

/* ==================================================================== menu */
function menu() {
  const btn = $('.menu-btn'), m = $('#menu');
  const links = $$('.menu__links a, .menu__side > *', m);
  const tl = gsap.timeline({ paused: true })
    .set(m, { visibility: 'visible' })
    .fromTo(m, { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', duration: 0.8, ease: 'expo.inOut' })
    .from(links, { x: -60, skewX: -10, autoAlpha: 0, stagger: 0.04, duration: 0.6, ease: 'power3.out' }, '-=0.35');
  const set = (open) => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open); m.setAttribute('aria-hidden', !open);
    $('span', btn).textContent = open ? 'Close' : 'Menu';
    open ? (tl.timeScale(1).play(), lenis?.stop()) : (tl.timeScale(1.6).reverse(), lenis?.start());
  };
  btn.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  addEventListener('keydown', (e) => e.key === 'Escape' && document.body.classList.contains('menu-open') && set(false));
}

function pointerFx() {
  if (touch || reduce) return;
  const c = $('.cursor');
  const x = gsap.quickTo(c, 'x', { duration: 0.3, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: 0.3, ease: 'power3' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); c.classList.add('is-on'); });
  document.addEventListener('pointerover', (e) => {
    c.classList.toggle('is-link', !!e.target.closest('a,button,input'));
    c.classList.toggle('is-wheel', !!e.target.closest('.wheel-card,#config'));
  });
  $$('.magnetic').forEach((el) => {
    const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1,0.4)' }), my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1,0.4)' });
    el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.3); });
    el.addEventListener('pointerleave', () => { mx(0); my(0); });
  });
  // wheel cards tilt toward the pointer
  $$('.wheel-card, .mini-store, .size-tile').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 10, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 10, duration: 0.5, ease: 'power2.out', transformPerspective: 900 });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1,0.5)' }));
  });
}

/* ========================================================== transitions */
const curtain = $('.curtain');
// drive the curtain only with xPercent; clear the pixel offset GSAP reads from the CSS transform
gsap.set(curtain, { x: 0, xPercent: -100 });
function transitions() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.hash) {
      e.preventDefault();
      if (document.body.classList.contains('menu-open')) $('.menu-btn').click();
      scrollTo(url.hash); return;
    }
    if (url.pathname === location.pathname) return;
    e.preventDefault();
    gsap.timeline({ onComplete: () => (location.href = url.href) })
      .fromTo(curtain, { xPercent: -100 }, { xPercent: 0, duration: 0.7, ease: 'expo.inOut' });
  });
  addEventListener('pageshow', (e) => e.persisted && gsap.set(curtain, { xPercent: 100 }));
}


/* ================================================================ fit text */
// Big italic headings: shrink (never grow) until the longest line sits inside the element's
// content box, leaving room for the italic overhang. Runs on load, after fonts, and on resize.
const FIT = '.giant, .footer__giant, .stop__name, .cta-band__title, .pit__title, .display, .h1, .h2, .dial__price, .car__name, .config__size, .size-tile__n, .wheel-card__size, .menu__links a, .odo__digits';
function fitText() {
  $$(FIT).forEach((el) => {
    el.style.fontSize = '';
    for (let i = 0; i < 4; i++) {
      const cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
      const box = el.getBoundingClientRect();
      const right = Math.min(box.right - parseFloat(cs.paddingRight), document.documentElement.clientWidth - 12);
      const rg = document.createRange(); rg.selectNodeContents(el);
      let R = 0; for (const rc of rg.getClientRects()) R = Math.max(R, rc.right);
      const over = R + fs * 0.1 - right;
      if (over <= 0) break;
      const width = R - box.left;
      el.style.fontSize = `${Math.max(14, fs * (width - over) / width)}px`;
    }
  });
}
let fitT; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(() => { fitText(); ScrollTrigger.refresh(); }, 150); });

/* =================================================================== boot */
async function boot() {
  // never leave a visitor on the loading screen, whatever fails below
  setTimeout(() => {
    if (document.documentElement.classList.contains('is-ready')) return;
    document.querySelector('.preloader')?.remove();
    gsap.set(curtain, { xPercent: 100 });
    lenis?.start();
    document.documentElement.classList.add('is-ready');
  }, 7000);
  fitText();
  menu(); pointerFx(); transitions(); quoteBuilder(); carPicker();
  const intro = await story();
  await configurator();
  dial(); wall(); pit(); odometer(); route(); heroes();

  const pre = $('.preloader');
  let seen = false;
  try { seen = sessionStorage.getItem('bt-seen') === '1'; sessionStorage.setItem('bt-seen', '1'); } catch {}
  lenis?.stop();
  window.scrollTo(0, 0);

  const o = { v: 0 }, tl = gsap.timeline();
  if (!seen && !reduce) {
    tl.from('.preloader__tyre', { scale: 0.5, autoAlpha: 0, duration: 0.8, ease: 'back.out(2)' })
      .to('.preloader__tyre', { rotate: 1080, duration: 2, ease: 'power2.in' }, 0.2)
      .to(o, { v: 100, duration: 1.8, ease: 'power2.in', onUpdate: () => ($('[data-count]').textContent = pad(Math.round(o.v), 3)) }, 0.3);
  } else {
    tl.set(pre, { autoAlpha: 0 }).to({}, { duration: 0.05 });
    gsap.set(curtain, { xPercent: 0 });
  }
  const fontsReady = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]);
  await Promise.all([new Promise((r) => { tl.eventCallback('onComplete', r); if (tl.progress() === 1) r(); }), fontsReady]);
  fitText();
  reveals();

  const out = gsap.timeline({ onComplete: () => { document.documentElement.classList.add('is-ready'); pre.remove(); lenis?.start(); ScrollTrigger.refresh(); if (location.hash) setTimeout(() => scrollTo(location.hash), 100); } });
  if (!seen && !reduce) {
    out.to('.preloader__inner', { x: 300, autoAlpha: 0, duration: 0.45, ease: 'power3.in' })
      .to(pre, { xPercent: 100, duration: 0.9, ease: 'expo.inOut' }, '-=0.1');
  } else {
    out.to(curtain, { xPercent: 100, duration: 0.8, ease: 'expo.inOut' });
  }
  out.add(() => intro?.(), '-=0.5');
  out.from('.site-header > *, .topbar', { y: -20, autoAlpha: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out' }, '-=0.4');
}
boot();
