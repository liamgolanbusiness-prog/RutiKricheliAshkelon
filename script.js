/* ============================================================
   רותי קריכלי – interactions
   ============================================================ */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Footer year */
  const yr = $('#yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ──────────────────────────────────────────────
     Sticky nav state
     ────────────────────────────────────────────── */
  const nav = $('#nav');
  const onScroll = () => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', window.scrollY > 12);

    /* Scroll progress */
    const bar = $('.progress span');
    if (bar) {
      const h = document.documentElement;
      const scrolled = h.scrollTop / Math.max(1, (h.scrollHeight - h.clientHeight));
      bar.style.width = `${Math.min(100, scrolled * 100)}%`;
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ──────────────────────────────────────────────
     Mobile menu
     ────────────────────────────────────────────── */
  const toggle = $('.nav__toggle');
  const mobile = $('#mobile-menu');
  if (toggle && mobile) {
    const close = () => {
      toggle.setAttribute('aria-expanded', 'false');
      mobile.hidden = true;
    };
    const open = () => {
      toggle.setAttribute('aria-expanded', 'true');
      mobile.hidden = false;
    };

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      expanded ? close() : open();
    });

    mobile.addEventListener('click', e => {
      if (e.target.tagName === 'A') close();
    });

    /* Close on outside click */
    document.addEventListener('click', e => {
      if (mobile.hidden) return;
      if (!mobile.contains(e.target) && !toggle.contains(e.target)) close();
    });

    /* Close on Escape */
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !mobile.hidden) {
        close();
        toggle.focus();
      }
    });
  }

  /* ──────────────────────────────────────────────
     Reveal on scroll
     ────────────────────────────────────────────── */
  const targets = $$('[data-anim]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    targets.forEach(t => io.observe(t));
  } else {
    targets.forEach(t => t.classList.add('is-in'));
  }

  /* ──────────────────────────────────────────────
     3D Stack — pointer parallax
     ────────────────────────────────────────────── */
  const stack = $('#stack');
  if (stack && !reduceMotion && window.matchMedia('(pointer:fine)').matches) {
    const visual = stack.parentElement;
    let raf = null;
    let tx = 0, ty = 0, cx = 0, cy = 0;

    const onMove = (e) => {
      const rect = visual.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;   // 0..1
      const py = (e.clientY - rect.top) / rect.height;   // 0..1
      tx = (px - 0.5) * 14;   // deg
      ty = (py - 0.5) * -12;  // deg
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onLeave = () => {
      tx = 0; ty = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const loop = () => {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      stack.style.transform = `rotateY(${cx}deg) rotateX(${cy}deg)`;
      if (Math.abs(tx - cx) > 0.05 || Math.abs(ty - cy) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    };
    visual.addEventListener('mousemove', onMove);
    visual.addEventListener('mouseleave', onLeave);
  }

  /* ──────────────────────────────────────────────
     Parallax orbs (gentle on scroll)
     ────────────────────────────────────────────── */
  const orbs = $$('.orb');
  if (orbs.length && !reduceMotion) {
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        orbs.forEach((o, i) => {
          const speed = (i + 1) * 0.05;
          o.style.translate = `0 ${y * speed * -1}px`;
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* ──────────────────────────────────────────────
     Contact form → WhatsApp
     ────────────────────────────────────────────── */
  const form = $('.contact__form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const service = (data.get('service') || '').toString().trim();
      const msg = (data.get('message') || '').toString().trim();

      if (!name || !phone) {
        const target = !name
          ? form.querySelector('input[name="name"]')
          : form.querySelector('input[name="phone"]');
        if (target) {
          target.focus();
          target.setAttribute('aria-invalid', 'true');
        }
        return;
      }
      form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));

      const text =
`היי רותי, שמי ${name}.
מתעניינת ב: ${service}.
טלפון: ${phone}.${msg ? `\nהערה: ${msg}` : ''}`;

      const url = `https://wa.me/972504789935?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ──────────────────────────────────────────────
     Smooth-scroll offset for sticky nav (anchor links)
     ────────────────────────────────────────────── */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const navHeight = nav ? nav.offsetHeight : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 12;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

})();
