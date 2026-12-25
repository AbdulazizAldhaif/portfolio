/* Bio page motion: the same choreography as the portfolio's main.js, trimmed to the
   elements this page has. Without GSAP, or with reduced motion, everything is shown. */
(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));

  // Links to the full site open it in the language they promise
  $$('[data-site-lang]').forEach((a) => a.addEventListener('click', () => {
    try { localStorage.setItem('siteLang.v2', a.dataset.siteLang); } catch (e) { /* private mode */ }
  }));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !window.gsap || !window.ScrollTrigger) {
    $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
    return;
  }

  doc.classList.add('gsap');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if (window.Lenis) {
    const lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  gsap.to('.progress-fill', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.page', start: 'top top', end: 'bottom bottom', scrub: true } });

  /* ---------- Hero entrance ---------- */
  gsap.set('.hero-fx .beam', { autoAlpha: 0 });
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.line-1', { yPercent: 110, duration: 0.9 }, 0.15)
    .from('.bio-photo', { autoAlpha: 0, scale: 0.94, duration: 1.1, ease: 'power3.out' }, 0.25)
    .from('.hero-ghost', { autoAlpha: 0, y: -34, scale: 1.05, duration: 1.2, ease: 'power3.out' }, 0.38)
    .from('.line-2', { yPercent: 110, duration: 0.9 }, 0.46)
    .to('.hero-fx .beam', { autoAlpha: 0.55, duration: 1.8, stagger: 0.22, ease: 'power1.out' }, 0.8)
    .from('.hero-lede', { autoAlpha: 0, y: 18, duration: 0.7 }, 0.9)
    .from('.hero-meta', { autoAlpha: 0, y: 18, duration: 0.6 }, 1.1)
    .from(['.hero-act', '.hero-top'], { autoAlpha: 0, y: 12, duration: 0.6, stagger: 0.12 }, 1.25)
    .add(() => {
      const sheen = document.createElement('i');
      sheen.className = 'sheen';
      sheen.setAttribute('aria-hidden', 'true');
      $('.shimmer').appendChild(sheen);
      gsap.fromTo(sheen, { xPercent: -130 }, { xPercent: 130, duration: 1.1, ease: 'power2.inOut' });
    }, 1.5);

  const beams = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
    .to('.b1', { xPercent: 10, duration: 9 }, 0)
    .to('.b2', { xPercent: -9, duration: 11 }, 0)
    .to('.b3', { xPercent: 7, duration: 10 }, 0);
  ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? beams.play() : beams.pause()) });

  /* ---------- Reveals and the perspective floor ---------- */
  const items = $$('[data-reveal]');
  gsap.set(items, { autoAlpha: 0, y: 20 });
  const show = (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, stagger: 0.09, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
  ScrollTrigger.batch(items, { start: 'top 90%', onEnter: show, onEnterBack: show });
  const passed = items.filter((el) => el.getBoundingClientRect().bottom < 0);
  if (passed.length) gsap.set(passed, { autoAlpha: 1, y: 0 });
  ScrollTrigger.create({
    trigger: '.about', start: 'top 65%', endTrigger: '.works', end: 'bottom 25%',
    onToggle: (s) => gsap.to('.room-floor', { autoAlpha: s.isActive ? 1 : 0, duration: 0.6, overwrite: 'auto' })
  });

  /* ---------- Marquee ---------- */
  const track = $('.marquee-track'), group = track.innerHTML, width = track.scrollWidth;
  track.innerHTML = group.repeat(Math.max(2, Math.ceil((window.innerWidth * 2) / width) + 1));
  const belt = gsap.to(track, { x: -width, ease: 'none', repeat: -1, duration: Math.max(8, width / 55), paused: true });
  ScrollTrigger.create({ trigger: '.marquee-band', start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? belt.play() : belt.pause()) });

  /* ---------- Pointer effects ---------- */
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  $$('[data-magnet]').forEach((btn) => {
    const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power3.out' });
    btn.addEventListener('mousemove', (ev) => {
      const r = btn.getBoundingClientRect();
      xTo((ev.clientX - (r.left + r.width / 2)) * 0.16);
      yTo((ev.clientY - (r.top + r.height / 2)) * 0.22);
    });
    btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
  });
  $$('.card').forEach((card) => {
    const fx = document.createElement('span');
    fx.className = 'card-fx';
    fx.setAttribute('aria-hidden', 'true');
    card.prepend(fx);
    const xTo = gsap.quickTo(fx, 'x', { duration: 0.2, ease: 'power2.out' });
    const yTo = gsap.quickTo(fx, 'y', { duration: 0.2, ease: 'power2.out' });
    card.addEventListener('pointermove', (ev) => {
      const r = card.getBoundingClientRect();
      xTo(ev.clientX - r.left - 110);
      yTo(ev.clientY - r.top - 110);
    });
    card.addEventListener('pointerenter', () => gsap.to(fx, { autoAlpha: 1, duration: 0.2 }));
    card.addEventListener('pointerleave', () => gsap.to(fx, { autoAlpha: 0, duration: 0.2 }));
  });
})();
