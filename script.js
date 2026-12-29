// Shared behaviour. Page features run only when their elements exist.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const menu = $('#menu'), toggle = $('#menuToggle');
  const close = () => { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(menu.classList.toggle('open'))));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { close(); toggle.focus(); } });

  $$('.year').forEach((y) => (y.textContent = new Date().getFullYear()));

  // Glossary search
  const gs = $('#glossSearch');
  if (gs) gs.addEventListener('input', () => {
    const q = gs.value.trim().toLowerCase();
    let shown = 0;
    $$('#glossary-list > div').forEach((d) => { const hit = d.textContent.toLowerCase().includes(q); d.hidden = !hit; shown += hit; });
    $('#glossEmpty').hidden = shown > 0;
  });

  // Hero ledger: example plan per life stage
  const PLANS = {
    start: [['Emergency fund', 'Savings or a liquid fund', '3–6 months of expenses'], ['Your own health cover', 'Individual health policy', '₹5 lakh+ cover'], ['Start investing', 'Monthly SIP', '₹3,000 a month']],
    married: [['Cover for both of you', 'Family floater health policy', '₹10 lakh+ cover'], ['Protect your income', 'Term insurance', '10–15× yearly income'], ['Shared goals', 'One SIP per goal', 'Home, travel, savings']],
    kids: [["Child's education", 'Goal-based SIP', 'Target year 2040'], ['More life cover', 'Term insurance top-up', 'Loans plus goals'], ['Nominees updated', 'Every folio and policy', 'All accounts']],
    retire: [['Monthly income', 'SWP from your funds', 'A planned payout'], ['Health cover continues', 'Keep or upgrade the policy', 'Before 60'], ['Lower risk', 'Shift to stable funds', 'Step by step']],
  };
  const rows = $('#ledgerRows');
  if (rows) {
    const esc = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
    $$('[data-stage]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-stage]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      rows.classList.add('swap'); // slide old rows out, new rows in
      setTimeout(() => {
        rows.innerHTML = PLANS[b.dataset.stage].map(([n, h, e]) => `<tr><th scope="row" class="margin">${esc(n)}</th><td>${esc(h)}</td><td>${esc(e)}</td></tr>`).join('');
        requestAnimationFrame(() => requestAnimationFrame(() => rows.classList.remove('swap')));
      }, reduced ? 0 : 220);
    }));
  }

  // Cost of waiting
  const sip = $('#sip'), age = $('#age'), rate = $('#rate');
  if (sip && age && rate) {
    const fv = (m, years, yr) => { if (years <= 0) return 0; const r = yr / 1200, n = years * 12; return m * ((Math.pow(1 + r, n) - 1) / r) * (1 + r); };
    console.assert(Math.round(fv(1000, 1, 12)) === 12809, 'SIP formula check failed');
    const short = (x) => x >= 1e7 ? '₹' + (x / 1e7).toFixed(2) + ' Cr' : x >= 1e5 ? '₹' + (x / 1e5).toFixed(1) + ' L' : '₹' + Math.round(x).toLocaleString('en-IN');
    // Numbers roll to their new value so the change is visible
    const count = (el, to) => {
      const from = el._v ?? to; el._v = to;
      if (reduced || from === to) { el.textContent = short(to); return; }
      const t0 = performance.now();
      const step = (t) => { const k = Math.min(1, (t - t0) / 380); el.textContent = short(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const update = () => {
      const s = +sip.value, a = +age.value, r = +rate.value;
      const early = fv(s, 35, r), late = fv(s, 60 - a, r);
      $('#sipOut').textContent = '₹' + s.toLocaleString('en-IN');
      $('#ageOut').textContent = a;
      $('#rateOut').textContent = r + '%';
      count($('#earlyVal'), early);
      count($('#lateVal'), late);
      $('#lateLabel').textContent = 'Starts at ' + a;
      $('#gapYears').textContent = a - 25;
      count($('#gapVal'), early - late);
      $('#lateBar').style.width = Math.max(2, (late / early) * 100) + '%';
    };
    [sip, age, rate].forEach((el) => el.addEventListener('input', update));
    update();
  }

  // Protection checklist
  const checks = $$('#checks input');
  if (checks.length) {
    const msg = [
      'Tick the boxes that apply to you.',
      'Your family has a few important gaps. A short meeting can close the biggest ones first.',
      'A start, but key gaps remain. Let\u2019s find the one that matters most.',
      'Good foundation. One or two gaps are worth fixing.',
      'Nearly there. One gap left to close.',
      'Well protected. A yearly review keeps it that way.',
    ];
    const update = () => {
      const score = checks.filter((c) => c.checked).length;
      $('#score').textContent = score;
      $$('.meter i').forEach((m, i) => m.classList.toggle('on', i < score));
      $('#result').textContent = msg[score + 1];
    };
    checks.forEach((c) => c.addEventListener('change', update));
  }
})();
