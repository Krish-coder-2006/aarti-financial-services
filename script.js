// Shared behaviour for every page; home-only features run only when their elements exist.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Nav: solid on scroll, mobile menu
  const nav = $('#nav'), menu = $('#menu'), toggle = $('#menuToggle');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), { passive: true });
  const closeMenu = () => { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', false); };
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', menu.classList.toggle('open')));
  $$('#menu a').forEach((a) => a.addEventListener('click', closeMenu));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); toggle.focus(); } });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

  // Myth / fact cards
  $$('.flip').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));

  // Glossary search (learn page)
  const gs = $('#glossSearch');
  if (gs) gs.addEventListener('input', () => {
    const q = gs.value.trim().toLowerCase();
    let shown = 0;
    $$('#glossary-list > div').forEach((d) => { const hit = d.textContent.toLowerCase().includes(q); d.hidden = !hit; shown += hit; });
    $('#glossEmpty').hidden = shown > 0;
  });

  $$('.year').forEach((y) => (y.textContent = new Date().getFullYear()));

  // ---------- Home page only ----------
  const life = $('#life'), track = $('#lifeTrack'), lifeBar = $('#lifeBar');
  if (life && track) {
    const pinned = () => !reduced && innerWidth > 980;
    const lifeScroll = () => {
      if (!pinned()) { track.style.transform = ''; return; }
      const r = life.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      track.style.transform = `translate3d(${-p * (track.scrollWidth - innerWidth + 48)}px,0,0)`;
      lifeBar.style.width = p * 100 + '%';
    };
    addEventListener('scroll', lifeScroll, { passive: true });
    addEventListener('resize', lifeScroll);
    lifeScroll();
  }

  const sip = $('#sip'), age = $('#age'), rate = $('#rate');
  if (sip && age && rate && $('#earlyVal')) {
    const sipValue = (m, years, yr) => { if (years <= 0) return 0; const r = yr / 1200, n = years * 12; return m * ((Math.pow(1 + r, n) - 1) / r) * (1 + r); };
    console.assert(Math.round(sipValue(1000, 1, 12)) === 12809, 'SIP formula check failed');
    const short = (x) => x >= 1e7 ? '₹' + (x / 1e7).toFixed(2) + ' Cr' : x >= 1e5 ? '₹' + (x / 1e5).toFixed(1) + ' L' : '₹' + Math.round(x).toLocaleString('en-IN');
    const updateWait = () => {
      const s = +sip.value, a = +age.value, rr = +rate.value;
      const early = sipValue(s, 35, rr), late = sipValue(s, 60 - a, rr);
      $('#sipOut').textContent = '₹' + s.toLocaleString('en-IN');
      $('#ageOut').textContent = a;
      $('#rateOut').textContent = rr + '%';
      $('#earlyVal').textContent = short(early);
      $('#lateVal').textContent = short(late);
      $('#lateLabel').textContent = 'Started at ' + a;
      $('#gapYears').textContent = a - 25;
      $('#gapVal').textContent = short(early - late);
      $('#earlyBar').style.height = '78%';
      $('#lateBar').style.height = Math.max(3, (late / early) * 78) + '%';
    };
    [sip, age, rate].forEach((el) => el.addEventListener('input', updateWait));
    updateWait();
  }

  const qs = $$('#questions .q');
  if (qs.length) {
    const answers = qs.map(() => null);
    const results = [
      'Answer the four questions to see where your family stands.',
      'Your family is exposed in a few important places. A short meeting can close the biggest gaps first.',
      'A start, but key gaps remain. Let\u2019s find the one that matters most for your family.',
      'Good foundation. A couple of gaps are worth fixing before life adds new chapters.',
      'Nearly there. One gap left; let\u2019s make sure it\u2019s covered.',
      'Strong protection. A yearly review keeps it that way as life changes.',
    ];
    const update = () => {
      const answered = answers.filter((a) => a !== null).length, score = answers.filter(Boolean).length;
      $('#score').textContent = score;
      const h = (score / 4) * 230, fill = $('#shieldFill');
      fill.setAttribute('y', 230 - h);
      fill.setAttribute('height', h);
      $('#result').textContent = answered < qs.length ? results[0] : results[score + 1];
      $('#checkCta').href = 'https://wa.me/919512120009?text=' + encodeURIComponent(`Hi AARTI, my family protection score on your website is ${score}/4. I'd like to book a meeting to close the gaps.`);
    };
    qs.forEach((q, i) => $$('button', q).forEach((b) => b.addEventListener('click', () => {
      answers[i] = b.classList.contains('yes');
      $$('button', q).forEach((x) => x.setAttribute('aria-pressed', x === b));
      update();
    })));
  }
})();
