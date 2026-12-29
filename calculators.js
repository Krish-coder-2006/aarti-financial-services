// Calculators: every [data-calc] block reads its [data-in] sliders and writes [data-res] results.
(() => {
  const inr = (x) => '₹' + Math.round(x).toLocaleString('en-IN');
  const short = (x) => {
    if (!isFinite(x)) return '—';
    if (x >= 1e7) return '₹' + (x / 1e7).toFixed(2) + ' Cr';
    if (x >= 1e5) return '₹' + (x / 1e5).toFixed(1) + ' L';
    return inr(x);
  };
  const mrate = (yearly) => yearly / 1200; // monthly rate, same convention as common SIP calculators

  // Future value of a SIP paid at the start of each month; also returns yearly series for charts.
  function sip(monthly, years, rate, step = 0) {
    const r = mrate(rate);
    let value = 0, invested = 0, amt = monthly;
    const series = [{ y: 0, inv: 0, val: 0 }];
    for (let m = 1; m <= years * 12; m++) {
      value = (value + amt) * (1 + r);
      invested += amt;
      if (m % 12 === 0) { series.push({ y: m / 12, inv: invested, val: value }); amt *= 1 + step / 100; }
    }
    return { value, invested, series };
  }
  const sipFactor = (years, rate) => sip(1, years, rate).value; // value of ₹1/month

  // Self-checks
  console.assert(Math.round(sip(1000, 1, 12).value) === Math.round(1000 * ((Math.pow(1 + mrate(12), 12) - 1) / mrate(12)) * (1 + mrate(12))), 'sip check');
  console.assert(sip(1000, 2, 12, 10).invested === 12000 + 13200, 'step-up check');
  console.assert(short(25000000) === '₹2.50 Cr' && short(150000) === '₹1.5 L', 'short check');

  const fmt = {
    amount: inr, cost: inr, exp: inr, emi: inr, have: inr, income: inr, loans: inr, existing: inr,
    years: (v) => v + (v == 1 ? ' year' : ' years'), months: (v) => v + ' months',
    rate: (v) => v + '%', infl: (v) => v + '%', step: (v) => v + '%', post: (v) => v + '%',
    age: (v) => v, retireAge: (v) => v, retire: (v) => v, life: (v) => v,
  };

  function chart(svg, series) {
    if (!svg || series.length < 2) return;
    const W = 600, H = 260, L = 8, R = 8, T = 14, Bm = 28;
    const max = Math.max(...series.map((s) => s.val)) || 1;
    const x = (i) => L + (i / (series.length - 1)) * (W - L - R);
    const y = (v) => T + (1 - v / max) * (H - T - Bm);
    const line = (k) => series.map((s, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(s[k]).toFixed(1)}`).join(' ');
    const area = (k) => `${line(k)} L${x(series.length - 1)},${H - Bm} L${x(0)},${H - Bm} Z`;
    const ticks = [0, Math.round((series.length - 1) / 2), series.length - 1]
      .map((i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle'}">Year ${series[i].y}</text>`).join('');
    svg.innerHTML = `
      <defs><linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E6F68" stop-opacity=".28"/><stop offset="1" stop-color="#0E6F68" stop-opacity="0"/></linearGradient></defs>
      <path d="${area('val')}" fill="url(#gv)"/>
      <path d="${line('val')}" fill="none" stroke="#0E6F68" stroke-width="3"/>
      <path d="${area('inv')}" fill="rgba(138,154,174,.22)"/>
      <path d="${line('inv')}" fill="none" stroke="#8A9AAE" stroke-width="2.5" stroke-dasharray="6 5"/>
      <line x1="${L}" x2="${W - R}" y1="${H - Bm}" y2="${H - Bm}" stroke="rgba(11,31,58,.2)"/>
      <g font-size="13" fill="#44546A">${ticks}</g>
      <g font-size="13" font-weight="600"><rect x="${W - 210}" y="6" width="12" height="12" rx="3" fill="#0E6F68"/><text x="${W - 192}" y="17" fill="#0B1F3A">Estimated value</text>
      <rect x="${W - 90}" y="6" width="12" height="12" rx="3" fill="#8A9AAE"/><text x="${W - 72}" y="17" fill="#0B1F3A">Invested</text></g>`;
  }

  const calcs = {
    sip(v) {
      const s = sip(v.amount, v.years, v.rate);
      return { invested: short(s.invested), gain: short(s.value - s.invested), total: short(s.value), _series: s.series };
    },
    stepup(v) {
      const s = sip(v.amount, v.years, v.rate, v.step), flat = sip(v.amount, v.years, v.rate);
      return { invested: short(s.invested), total: short(s.value), extra: short(s.value - flat.value), _series: s.series };
    },
    lumpsum(v) {
      const series = [];
      for (let y = 0; y <= v.years; y++) series.push({ y, inv: v.amount, val: v.amount * Math.pow(1 + v.rate / 100, y) });
      const total = series[series.length - 1].val;
      return { invested: short(v.amount), gain: short(total - v.amount), total: short(total), _series: series };
    },
    goal(v) {
      const future = v.cost * Math.pow(1 + v.infl / 100, v.years);
      const monthly = future / sipFactor(v.years, v.rate);
      const lump = future / Math.pow(1 + v.rate / 100, v.years);
      return { future: short(future), sip: inr(monthly) + '/mo', lump: short(lump), _series: sip(monthly, v.years, v.rate).series };
    },
    retire(v) {
      const years = Math.max(1, v.retireAge - v.age), months = Math.max(12, (v.life - v.retireAge) * 12);
      const expThen = v.exp * Math.pow(1 + v.infl / 100, years);
      const gi = mrate(v.infl), ri = mrate(v.post);
      let corpus = 0; // present value at retirement of a monthly expense rising with inflation, paid at month start
      for (let k = 0; k < months; k++) corpus += expThen * Math.pow((1 + gi) / (1 + ri), k);
      const monthly = corpus / sipFactor(years, v.rate);
      return { expThen: inr(expThen) + '/mo', corpus: short(corpus), sip: inr(monthly) + '/mo', _series: sip(monthly, years, v.rate).series };
    },
    emergency(v, el) {
      const target = (v.exp + v.emi) * v.months, gap = Math.max(0, target - v.have);
      const bar = el.parentElement.querySelector('[data-res-bar]');
      if (bar) bar.style.width = Math.min(100, (v.have / target) * 100) + '%';
      return { target: short(target), gap: gap ? short(gap) : 'Done ✓', monthly: gap ? inr(gap / 12) + '/mo' : '—' };
    },
    term(v) {
      const years = Math.max(0, v.retire - v.age);
      let pv = 0;
      for (let t = 0; t < years; t++) pv += v.income * 0.7 * Math.pow(1.06, t) / Math.pow(1.08, t);
      const cover = Math.max(0, Math.ceil((pv + v.loans - v.existing) / 500000) * 500000);
      return { cover: short(cover), note: `About ${(cover / v.income).toFixed(0)}× your annual income` };
    },
  };

  document.querySelectorAll('[data-calc]').forEach((el) => {
    const type = el.dataset.calc;
    const host = el.closest('.calc-panel') || el;
    const update = () => {
      const v = {};
      el.querySelectorAll('[data-in]').forEach((i) => {
        v[i.dataset.in] = +i.value;
        const o = el.querySelector(`[data-out="${i.dataset.in}"]`);
        if (o) o.textContent = (fmt[i.dataset.in] || String)(+i.value);
      });
      const r = calcs[type](v, el);
      Object.entries(r).forEach(([k, val]) => {
        if (k === '_series') return chart(host.querySelector('[data-chart]'), val);
        host.querySelectorAll(`[data-res="${k}"]`).forEach((n) => (n.textContent = val));
      });
    };
    el.querySelectorAll('[data-in]').forEach((i) => i.addEventListener('input', update));
    update();
  });

  // Tabs (calculators page): arrow keys, and #hash opens a tab
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return;
  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  const fromHash = () => { const t = tabs.find((t) => '#' + t.getAttribute('aria-controls') === location.hash); if (t) select(t); };
  addEventListener('hashchange', fromHash);
  fromHash();
})();
