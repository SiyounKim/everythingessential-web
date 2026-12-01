// Shared behaviour for every page: the nav (blur once scrolled, white
// over dark sheets, mobile menu), fade-up reveals, and on legal pages
// the table of contents marking the section you are reading.
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav */
  const nav = document.getElementById('nav');
  if (nav) {
    const darks = [...document.querySelectorAll('[data-nav-dark]')];
    let ticking = false;
    const paint = () => {
      ticking = false;
      const y = nav.offsetHeight / 2;
      nav.classList.toggle('scrolled', window.scrollY > 8);
      nav.classList.toggle('on-dark', darks.some(el => {
        const r = el.getBoundingClientRect();
        return r.top <= y && r.bottom >= y;
      }));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener('resize', paint);
    paint();

    const menuBtn = nav.querySelector('.menu-btn');
    if (menuBtn) {
      const setMenu = open => {
        nav.classList.toggle('menu-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
      };
      menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('menu-open')));
      nav.querySelectorAll('.menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
      addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
    }
  }

  /* Reveal on scroll */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* Table of contents: mark the section being read */
  const links = [...document.querySelectorAll('.toc a[href^="#"]')];
  const targets = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
  if (links.length && targets.length) {
    let raf = 0;
    const mark = () => {
      raf = 0;
      const line = (nav ? nav.offsetHeight : 0) + 120;
      let current = null;
      for (const t of targets) { if (t.getBoundingClientRect().top <= line) current = t; else break; }
      links.forEach(a => {
        const on = current && a.hash.slice(1) === current.id;
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(mark); }, { passive: true });
    mark();
  }
})();
