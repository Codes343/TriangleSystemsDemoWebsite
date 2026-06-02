/* ═══════════════════════════════════════════════════════════════
   Triangle Systems — Main JavaScript
   Animations, Interactions, Canvas
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ─── Utility ────────────────────────────────────────────────── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* ═══════════════════════════════════════════════════════════════
   PAGE LOADER
═══════════════════════════════════════════════════════════════ */
(function initLoader() {
  const loader = qs('#loader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      triggerHeroAnimations();
    }, 1600);
  });
  document.body.style.overflow = 'hidden';
})();

function triggerHeroAnimations() {
  const badge    = qs('.hero-badge');
  const subtitle = qs('.hero-subtitle');
  const cta      = qs('.hero-cta');
  const stats    = qs('.hero-stats');

  [badge, subtitle, cta, stats].forEach((el, i) => {
    if (!el) return;
    setTimeout(() => el.classList.add('animated'), i * 130 + 200);
  });

  // Wrap each hero line's text in a span for reveal
  qsa('.hero-line').forEach((line) => {
    const text = line.textContent;
    line.textContent = '';
    const inner = document.createElement('span');
    inner.className = 'hero-line-inner';
    inner.textContent = text;
    line.appendChild(inner);
  });
}

/* ═══════════════════════════════════════════════════════════════
   YEAR
═══════════════════════════════════════════════════════════════ */
const yearEl = qs('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ═══════════════════════════════════════════════════════════════
   CUSTOM CURSOR
═══════════════════════════════════════════════════════════════ */
(function initCursor() {
  const dot  = qs('.cursor-dot');
  const ring = qs('.cursor-ring');
  if (!dot || !ring) return;
  if (window.matchMedia('(hover: none)').matches) return;

  let mx = -100, my = -100, rx = -100, ry = -100;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  (function loop() {
    rx = lerp(rx, mx, 0.18);
    ry = lerp(ry, my, 0.18);
    dot.style.transform  = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();

  document.addEventListener('mouseover', e => {
    const isInteractive = e.target.closest('a, button, [tabindex="0"], .service-card, .portfolio-item, .filter-btn, details');
    dot.classList.toggle('hovering', !!isInteractive);
    ring.classList.toggle('hovering', !!isInteractive);
  });
  document.addEventListener('mouseleave', () => { dot.style.opacity = '0'; ring.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { dot.style.opacity = ''; ring.style.opacity = ''; });
})();

/* ═══════════════════════════════════════════════════════════════
   HERO CANVAS — PARTICLE FIELD
═══════════════════════════════════════════════════════════════ */
(function initCanvas() {
  const canvas = qs('#hero-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], mouse = { x: -1000, y: -1000 };
  const COUNT = 80;
  const CONNECT_DIST = 120;
  const MOUSE_RADIUS = 160;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x  = Math.random() * W;
      this.y  = init ? Math.random() * H : -20;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = Math.random() * 0.3 + 0.1;
      this.r  = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Mouse repel
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const d  = Math.sqrt(dx * dx + dy * dy);
      if (d < MOUSE_RADIUS) {
        const f = (MOUSE_RADIUS - d) / MOUSE_RADIUS;
        this.x += dx / d * f * 1.5;
        this.y += dy / d * f * 1.5;
      }

      if (this.y > H + 20 || this.x < -20 || this.x > W + 20) this.reset();
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(196, 146, 42, ${this.alpha})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: COUNT }, () => new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.sqrt(dx * dx + dy * dy);
        if (d < CONNECT_DIST) {
          const a = (1 - d / CONNECT_DIST) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(196, 146, 42, ${a})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function frame() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    requestAnimationFrame(frame);
  }

  init();
  frame();

  window.addEventListener('resize', resize);
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  document.addEventListener('mouseleave', () => { mouse.x = -1000; mouse.y = -1000; });
})();

/* ═══════════════════════════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════════════════════════ */
(function initNav() {
  const nav    = qs('#nav');
  const toggle = qs('.nav-toggle');
  const mobile = qs('#nav-mobile');
  if (!nav) return;

  // Scroll class
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // Mobile toggle
  if (toggle && mobile) {
    toggle.addEventListener('click', () => {
      const open = toggle.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
      mobile.classList.toggle('open', open);
      mobile.setAttribute('aria-hidden', !open);
    });
    // Close on link click
    qsa('a', mobile).forEach(a => {
      a.addEventListener('click', () => {
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        mobile.classList.remove('open');
        mobile.setAttribute('aria-hidden', 'true');
      });
    });
  }

  // Active link on scroll
  const sections = qsa('section[id]');
  const navLinks = qsa('.nav-link');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(l => l.classList.remove('active'));
        const link = navLinks.find(l => l.getAttribute('href') === `#${e.target.id}`);
        if (link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
  sections.forEach(s => observer.observe(s));
})();

/* ═══════════════════════════════════════════════════════════════
   SCROLL ANIMATIONS — INTERSECTION OBSERVER
═══════════════════════════════════════════════════════════════ */
(function initScrollReveal() {
  const elements = qsa('.reveal-up, .reveal-scale');
  if (!elements.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('animated');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -60px 0px', threshold: 0.1 });

  elements.forEach(el => io.observe(el));
})();

/* ═══════════════════════════════════════════════════════════════
   ANIMATED COUNTERS
═══════════════════════════════════════════════════════════════ */
(function initCounters() {
  const counters = qsa('.stat-num[data-target]');
  if (!counters.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.target;
      const duration = 1800;
      const start = performance.now();
      e.target.closest('.stat-item')?.classList.add('in-view');

      function tick(now) {
        const elapsed = now - start;
        const progress = clamp(elapsed / duration, 0, 1);
        const ease = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(ease * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => io.observe(el));
})();

/* ═══════════════════════════════════════════════════════════════
   PROCESS LINE ANIMATION
═══════════════════════════════════════════════════════════════ */
(function initProcessLine() {
  const fill = qs('.process-line-fill');
  if (!fill) return;
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { fill.classList.add('animated'); io.unobserve(e.target); }
    });
  }, { threshold: 0.2 });
  io.observe(fill.closest('.process-timeline'));
})();

/* ═══════════════════════════════════════════════════════════════
   PORTFOLIO FILTER
═══════════════════════════════════════════════════════════════ */
(function initPortfolioFilter() {
  const buttons = qsa('.filter-btn');
  const items   = qsa('.portfolio-item');
  const grid    = qs('#portfolio-grid');
  if (!buttons.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      items.forEach(item => {
        const cat = item.dataset.category;
        const show = filter === 'all' || cat === filter;

        item.style.transition = 'opacity 0.3s, transform 0.3s';
        if (show) {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          item.style.display = '';
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              item.style.opacity = '1';
              item.style.transform = 'scale(1)';
            });
          });
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.9)';
          setTimeout(() => { item.style.display = 'none'; }, 300);
        }
      });
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   TESTIMONIAL CAROUSEL
═══════════════════════════════════════════════════════════════ */
(function initTestimonials() {
  const track  = qs('#testimonial-track');
  const prev   = qs('.testimonial-prev');
  const next   = qs('.testimonial-next');
  const dots   = qsa('.testimonial-dot');
  if (!track) return;

  let current = 0;
  const cards = qsa('.testimonial-card', track);
  const total  = cards.length;

  function goTo(idx) {
    current = (idx + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => {
      d.classList.toggle('active', i === current);
      d.setAttribute('aria-selected', i === current);
    });
  }

  if (prev) prev.addEventListener('click', () => goTo(current - 1));
  if (next) next.addEventListener('click', () => goTo(current + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  // Auto-advance
  let autoTimer = setInterval(() => goTo(current + 1), 6000);
  track.parentElement?.addEventListener('mouseenter', () => clearInterval(autoTimer));
  track.parentElement?.addEventListener('mouseleave', () => {
    autoTimer = setInterval(() => goTo(current + 1), 6000);
  });

  // Touch swipe
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) goTo(current + (dx < 0 ? 1 : -1));
  });
})();

/* ═══════════════════════════════════════════════════════════════
   MAGNETIC BUTTONS
═══════════════════════════════════════════════════════════════ */
(function initMagnetic() {
  const buttons = qsa('.magnetic');
  if (window.matchMedia('(hover: none)').matches) return;

  buttons.forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const r   = btn.getBoundingClientRect();
      const cx  = r.left + r.width / 2;
      const cy  = r.top + r.height / 2;
      const dx  = (e.clientX - cx) * 0.3;
      const dy  = (e.clientY - cy) * 0.3;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
      btn.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1)';
      setTimeout(() => { btn.style.transition = ''; }, 500);
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   CONTACT FORM
═══════════════════════════════════════════════════════════════ */
(function initForm() {
  const form   = qs('#contact-form');
  const submit = qs('#submit-btn');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }

    submit.classList.add('loading');
    submit.disabled = true;

    // Simulate submission (replace with real endpoint)
    await new Promise(r => setTimeout(r, 1800));

    submit.classList.remove('loading');
    submit.disabled = false;

    // Success state
    form.innerHTML = `
      <div style="text-align:center;padding:48px 0;">
        <div style="width:64px;height:64px;border-radius:50%;background:rgba(196,146,42,0.15);border:2px solid var(--gold);display:flex;align-items:center;justify-content:center;margin:0 auto 20px;">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#C4922A" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <h3 style="font-family:var(--font-d);font-size:1.5rem;color:var(--white);margin-bottom:12px;">Message Sent!</h3>
        <p style="color:var(--text-2);font-size:0.95rem;line-height:1.7;max-width:360px;margin:0 auto;">
          Thank you for reaching out. A member of our team will get back to you within one business day.
        </p>
        <p style="color:var(--text-3);font-size:0.8rem;margin-top:16px;">Need a faster response? Call us at <a href="tel:4129379656" style="color:var(--gold);">(412) 937-9656</a></p>
      </div>
    `;
  });
})();

/* ═══════════════════════════════════════════════════════════════
   PARALLAX HERO CONTENT
═══════════════════════════════════════════════════════════════ */
(function initParallax() {
  const hero = qs('.hero');
  if (!hero || window.matchMedia('(hover: none)').matches) return;

  const grid = qs('.hero-grid');
  window.addEventListener('scroll', () => {
    const sy = window.scrollY;
    if (sy > window.innerHeight) return;
    if (grid) grid.style.transform = `translateY(${sy * 0.3}px)`;
  }, { passive: true });
})();

/* ═══════════════════════════════════════════════════════════════
   FAQ — smooth details animation
═══════════════════════════════════════════════════════════════ */
(function initFaq() {
  qsa('.faq-item').forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        qsa('.faq-item').forEach(other => {
          if (other !== item && other.open) other.removeAttribute('open');
        });
      }
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   GSAP SCROLL ANIMATIONS (if GSAP loaded)
═══════════════════════════════════════════════════════════════ */
(function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // Service cards stagger
  gsap.from('.service-card', {
    scrollTrigger: {
      trigger: '.services-grid',
      start: 'top 80%',
    },
    y: 60, opacity: 0, duration: 0.7, stagger: 0.1,
    ease: 'power3.out',
    clearProps: 'all',
  });

  // Industry cards stagger
  gsap.from('.industry-card', {
    scrollTrigger: {
      trigger: '.industries-grid',
      start: 'top 80%',
    },
    y: 50, opacity: 0, duration: 0.6, stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'all',
  });

  // Why features stagger
  gsap.from('.why-feature', {
    scrollTrigger: {
      trigger: '.why-features',
      start: 'top 80%',
    },
    x: 30, opacity: 0, duration: 0.6, stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'all',
  });

  // Portfolio items
  gsap.from('.portfolio-item', {
    scrollTrigger: {
      trigger: '.portfolio-grid',
      start: 'top 80%',
    },
    y: 40, opacity: 0, duration: 0.6, stagger: 0.08,
    ease: 'power3.out',
    clearProps: 'all',
  });

  // Hero corner text fade in
  gsap.from('.hero-corner-text', {
    opacity: 0, y: 10, duration: 1.2, delay: 2,
    ease: 'power2.out',
  });

  // CTA band reveal
  gsap.from('.cta-band-title', {
    scrollTrigger: {
      trigger: '.cta-band',
      start: 'top 75%',
    },
    y: 40, opacity: 0, duration: 0.9, ease: 'power3.out',
  });

  // Testimonial card entrance
  gsap.from('.testimonial-card', {
    scrollTrigger: {
      trigger: '.testimonials',
      start: 'top 80%',
    },
    y: 50, opacity: 0, duration: 0.8, ease: 'power3.out',
  });

  // About graphic rings parallax
  ScrollTrigger.create({
    trigger: '.about',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      const r1 = qs('.about-graphic-ring.r1');
      const r2 = qs('.about-graphic-ring.r2');
      if (r1) r1.style.transform = `rotate(${self.progress * 360}deg)`;
      if (r2) r2.style.transform = `rotate(${-self.progress * 240}deg)`;
    }
  });

  // Scroll-triggered text for section labels
  qsa('.section-label').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      x: -20, opacity: 0, duration: 0.6, ease: 'power3.out',
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   SMOOTH SCROLL — prevent abrupt jumps on anchor click
═══════════════════════════════════════════════════════════════ */
(function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = qs(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ═══════════════════════════════════════════════════════════════
   HERO MOUSE PARALLAX
═══════════════════════════════════════════════════════════════ */
(function initHeroMouseParallax() {
  const hero = qs('.hero');
  if (!hero || window.matchMedia('(hover: none)').matches) return;
  const badge = qs('.hero-badge');
  const stats = qs('.hero-stats');

  hero.addEventListener('mousemove', e => {
    const r  = hero.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width  - 0.5; // -0.5 to 0.5
    const ny = (e.clientY - r.top)  / r.height - 0.5;

    if (badge) badge.style.transform = `translate(${nx * 10}px, ${ny * 6}px)`;
    if (stats) stats.style.transform = `translate(${nx * -8}px, ${ny * -4}px)`;
  });
  hero.addEventListener('mouseleave', () => {
    if (badge) badge.style.transform = '';
    if (stats) stats.style.transform = '';
  });
})();
