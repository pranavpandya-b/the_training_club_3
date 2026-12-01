(() => {
  const body = document.body;
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const menu = document.querySelector('.menu');
  const toggle = document.querySelector('.menu-toggle');
  const cursor = document.querySelector('.cursor');
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header + scroll progress
  const updateScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max ? y / max : 0})`;
  };
  addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Full-screen menu
  const closeMenu = () => {
    menu.classList.remove('open');
    menu.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    body.style.overflow = '';
  };
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menu.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    body.style.overflow = open ? 'hidden' : '';
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // Reveal-on-scroll
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  const imageObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.image-reveal').forEach(el => imageObserver.observe(el));

  // Counter animation
  const counters = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const start = performance.now();
      const duration = 1200;
      const tick = now => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.round(target * eased)).padStart(target < 10 ? 2 : 1, '0');
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.65 });
  counters.forEach(el => countObserver.observe(el));

  // Desktop pointer treatment
  if (!prefersReduced && matchMedia('(pointer:fine)').matches) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    const follow = () => {
      cx += (tx - cx) * .16; cy += (ty - cy) * .16;
      cursor.style.left = `${cx}px`; cursor.style.top = `${cy}px`;
      requestAnimationFrame(follow);
    };
    follow();
    document.querySelectorAll('a,button,.zone-card,.detail,.journal-card').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });

    // Gentle magnetic buttons
    document.querySelectorAll('.magnetic-button,.circle-link').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * .18;
        const dy = (e.clientY - (r.top + r.height / 2)) * .18;
        el.style.transform = `translate(${dx}px,${dy}px)`;
      });
      el.addEventListener('pointerleave', () => el.style.transform = '');
    });
  }

  // Hero depth movement
  if (!prefersReduced) {
    const heroImg = document.querySelector('.hero-media img');
    addEventListener('scroll', () => {
      if (window.scrollY < innerHeight * 1.2) {
        heroImg.style.transform = `scale(1.04) translateY(${window.scrollY * .035}px)`;
      }
    }, { passive: true });
  }

  // Horizontal wheel feel for zone grid on wide screens.
  const zoneGrid = document.querySelector('.zone-grid');
  if (zoneGrid && innerWidth > 1000) {
    zoneGrid.addEventListener('wheel', e => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const rect = zoneGrid.getBoundingClientRect();
        if (rect.top < innerHeight && rect.bottom > 0) {
          zoneGrid.scrollLeft += e.deltaY * .15;
        }
      }
    }, { passive: true });
  }
})();
