/* ARRÉA HOUSE — script */
(function () {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== 1. Lenis (repli natif si CDN absent) ===== */
  let lenis = null;
  if (!reducedMotion && typeof Lenis !== 'undefined') {
    lenis = new Lenis();
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  if (!lenis) document.documentElement.classList.add('no-lenis');

  /* ===== 2. Cinématique ===== */
  const cinema = document.querySelector('.cinema');
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const hint = document.querySelector('.scroll-hint');
  const N = scenes.length;                 // 7
  const FADE = 0.35;                       // le fondu occupe le dernier ~tiers de chaque bande
  let cinemaTop = 0, band = 1, current = -1, exited = false;

  function measure() {
    cinemaTop = cinema.offsetTop;
    band = window.innerHeight;             // une bande = 100vh
  }

  function sceneVideo(i) {
    return (i >= 0 && i < N) ? scenes[i].querySelector('video') : null;
  }

  function loadVideo(i) {
    if (reducedMotion) return;
    const v = sceneVideo(i);
    if (v && !v.src && v.dataset.src) { v.src = v.dataset.src; v.load(); }
  }

  function playPause(cur) {
    scenes.forEach((s, i) => {
      const v = sceneVideo(i);
      if (!v || !v.src) return;
      if (Math.abs(i - cur) <= 1) v.play().catch(() => {});
      else v.pause();
    });
  }

  function update() {
    const y = window.scrollY;
    const pos = Math.min(Math.max((y - cinemaTop) / band, 0), N - 1);
    const i = Math.min(Math.floor(pos), N - 2);   // scène sortante
    const f = pos - i;                            // 0..1 dans la bande
    const t = f < 1 - FADE ? 0 : (f - (1 - FADE)) / FADE;  // progression du fondu

    scenes.forEach((s, k) => {
      let o = 0, sc = 1;
      if (k === i) o = 1 - t;
      else if (k === i + 1) { o = t; sc = 1.04 - 0.04 * t; }
      if (reducedMotion) { o = (k === Math.round(pos)) ? 1 : 0; sc = 1; }
      s.style.opacity = o;
      const v = sceneVideo(k);
      if (v) v.style.transform = 'scale(' + sc + ')';
      const cap = s.querySelector('.scene-caption');
      if (cap) {
        let co = o;
        if (!reducedMotion) {
          if (k === i) co = 1 - Math.min(1, t / 0.7);          // la légende sort avant la vidéo
          else if (k === i + 1) co = Math.max(0, (t - 0.3) / 0.7); // et entre après
        }
        cap.style.opacity = co;
      }
    });

    const cur = Math.round(pos);
    if (cur !== current) {
      current = cur;
      loadVideo(cur); loadVideo(cur + 1);
      if (!reducedMotion) playPause(cur);
    }
    if (!exited && y >= cinemaTop + (N - 1) * band) exited = true;
    if (hint) hint.classList.toggle('is-hidden', y > 10);

    /* reprise si le navigateur a suspendu la vidéo active (onglet en arrière-plan, économie d'énergie) */
    if (!reducedMotion) {
      const av = sceneVideo(cur);
      if (av && av.src && av.paused) av.play().catch(() => {});
    }
  }

  /* reprise de lecture quand l'onglet redevient visible (Chrome suspend l'autoplay en arrière-plan) */
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !reducedMotion) playPause(current);
  });

  /* ===== 3. Auto-avance ===== */
  let idleTimer = null;

  function inCinema() {
    const y = window.scrollY;
    return y >= cinemaTop - 10 && y < cinemaTop + (N - 1) * band - 10;
  }

  function armIdle() {
    clearTimeout(idleTimer);
    if (reducedMotion || exited || !inCinema()) return;
    idleTimer = setTimeout(autoAdvance, 7000);
  }

  function autoAdvance() {
    if (reducedMotion || exited || !inCinema()) return;
    const next = Math.min(current + 1, N - 1);
    const target = cinemaTop + next * band;
    const done = () => armIdle();
    if (lenis) {
      lenis.scrollTo(target, { duration: 2.5, easing: (e) => 1 - Math.pow(1 - e, 3), onComplete: done });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
      setTimeout(done, 1500);
    }
  }

  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) =>
    window.addEventListener(ev, armIdle, { passive: true })
  );

  /* ancres pilotées par Lenis (repli : défaut navigateur) */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2) return;
      const el = document.querySelector(id);
      if (el && lenis) { e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 }); }
    });
  });

  /* ===== 4. Reveals ===== */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => revealIO.observe(el));

  /* ===== 5. Thème nav ===== */
  const head = document.querySelector('.site-head');
  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) head.classList.toggle('on-light', en.target.dataset.nav === 'light');
    });
  }, { rootMargin: '0px 0px -94% 0px', threshold: 0 });
  document.querySelectorAll('[data-nav]').forEach((s) => navIO.observe(s));

  /* ===== 6. Nav mobile ===== */
  const toggle = document.querySelector('.nav-toggle');
  const panel = document.getElementById('mobile-nav');
  const closeBtn = panel.querySelector('.nav-close');
  const inertTargets = [document.querySelector('main'), document.querySelector('.site-foot')];
  let lastFocus = null;

  function openNav() {
    lastFocus = document.activeElement;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    inertTargets.forEach((r) => r && r.setAttribute('inert', ''));
    if (lenis) lenis.stop();
    closeBtn.focus();
  }

  function closeNav() {
    panel.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    inertTargets.forEach((r) => r && r.removeAttribute('inert'));
    if (lenis) lenis.start();
    window.setTimeout(() => {
      panel.hidden = true;
      const target = (lastFocus && lastFocus !== document.body) ? lastFocus : toggle;
      target.focus();
    }, 400);
  }

  toggle.addEventListener('click', openNav);
  closeBtn.addEventListener('click', closeNav);
  panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeNav));

  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeNav(); return; }
    if (e.key !== 'Tab') return;
    const f = panel.querySelectorAll('a, button');
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
    else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  });

  /* ===== init ===== */
  measure();
  update();
  loadVideo(0);
  const v0 = sceneVideo(0);
  if (v0) v0.addEventListener('canplaythrough', () => {
    loadVideo(1);
    if (!reducedMotion) playPause(current);
  }, { once: true });
  /* double pilotage : boucle rAF (fluide, onglet visible) + événements scroll
     (fiables même onglet masqué) — dédupliqués par lastY */
  let lastY = -1;
  const syncScroll = () => {
    const y = window.scrollY;
    if (y !== lastY) { lastY = y; update(); }
  };
  (function tick() { syncScroll(); requestAnimationFrame(tick); })();
  window.addEventListener('scroll', syncScroll, { passive: true });
  document.addEventListener('scroll', syncScroll, { passive: true });
  window.addEventListener('resize', () => { measure(); lastY = -1; });
  armIdle();
})();
