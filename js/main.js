/* =========================================================
   ABC치과 — interactions
   1) Sticky header      2) Mobile menu        3) Active nav
   4) Scroll reveal      5) Scan mark on smile 6) Open status
   7) To-top button      8) Booking toast
   ========================================================= */
(() => {
  'use strict';
  document.documentElement.classList.remove('no-js');

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const header = $('#siteHeader');
  const gnb = $('#gnb');
  const toggle = $('#menuToggle');
  const toTop = $('#toTop');

  /* 1) Sticky header ------------------------------------ */
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    toTop.classList.toggle('is-visible', y > 700);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2) Mobile menu -------------------------------------- */
  const setMenu = (open) => {
    gnb.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.body.classList.toggle('menu-open', open);
  };
  toggle.addEventListener('click', () => setMenu(!gnb.classList.contains('is-open')));
  $$('a', gnb).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  /* 3) Active nav highlighting -------------------------- */
  const navLinks = $$('.gnb ul a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navIO.observe(s));
  }

  /* 4) Scroll reveal ------------------------------------ */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* 5) Keep the scan mark on the smile ------------------
     The hero photo uses object-fit: cover, so the smile moves as the
     viewport changes. We map the smile's position in the original image
     (1675×939) to the rendered photo. */
  const heroImg = $('#heroImg');
  const scan = $('#scanMark');
  const SMILE = { x: 1079.6, y: 462.9, w: 101.2, h: 42.8 }; // in source-image pixels
  const placeScan = () => {
    if (!heroImg || !scan || getComputedStyle(scan).display === 'none') return;
    const box = heroImg.getBoundingClientRect();
    const iw = heroImg.naturalWidth || 1675, ih = heroImg.naturalHeight || 939;
    const k = Math.max(box.width / iw, box.height / ih);
    const ox = (box.width - iw * k) / 2, oy = (box.height - ih * k) / 2;
    const w = SMILE.w * k, h = SMILE.h * k;
    scan.style.width = w + 'px';
    scan.style.height = h + 'px';
    scan.style.left = (ox + SMILE.x * k - w / 2) + 'px';
    scan.style.top = (oy + SMILE.y * k - h / 2) + 'px';
    scan.style.transform = 'rotate(3deg)';
    scan.classList.add('is-ready');
  };
  if (heroImg.complete) placeScan(); else heroImg.addEventListener('load', placeScan);
  window.addEventListener('resize', placeScan);

  /* 6) Open / closed status (Asia/Seoul) --------------- */
  const status = $('#openStatus');
  if (status) {
    const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul' }));
    const day = now.getDay(); // 0 = Sun
    const m = now.getHours() * 60 + now.getMinutes();
    const t = (h, mm) => h * 60 + mm;
    let text;
    if (day === 0) text = '오늘은 휴진입니다 · 월요일 09:30에 진료를 시작합니다';
    else {
      const close = day === 6 ? t(14, 0) : t(18, 30);
      if (m < t(9, 30)) text = '진료 전입니다 · 오늘 09:30부터 진료합니다';
      else if (m >= close) text = '오늘 진료가 종료되었습니다';
      else if (day !== 6 && m >= t(13, 0) && m < t(14, 0)) text = '지금은 점심시간입니다 · 14:00부터 진료합니다';
      else text = '지금 진료 중입니다';
    }
    status.textContent = '● ' + text;
  }

  /* 7) Year ---------------------------------------------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* 8) Booking buttons (placeholder until real links) ---- */
  const toast = $('#toast');
  let toastTimer;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 2400);
  };
  $$('[data-channel]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      // Replace href with the clinic's real Naver booking / Kakao channel URL when available.
      if (btn.getAttribute('href') !== '#contact') return;
      e.preventDefault();
      showToast(btn.dataset.channel === 'naver' ? '네이버 예약 페이지로 연결됩니다 (시안용 안내)' : '카카오톡 상담 채널로 연결됩니다 (시안용 안내)');
    });
  });
})();
