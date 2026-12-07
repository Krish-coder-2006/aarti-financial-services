const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Nav: solid on scroll, mobile menu
const nav = $('#nav'), menu = $('#menu'), toggle = $('#menuToggle');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 40), { passive: true });
toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
$$('#menu a').forEach((a) => a.addEventListener('click', () => { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', false); }));

// Reveal on scroll
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.15 });
$$('[data-reveal]').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

// Life stages: vertical scroll drives horizontal track (desktop only)
const life = $('#life'), track = $('#lifeTrack'), lifeBar = $('#lifeBar');
const pinned = () => !reduced && innerWidth > 980;
function lifeScroll() {
  if (!pinned()) { track.style.transform = ''; return; }
  const r = life.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const max = track.scrollWidth - innerWidth + 48;
  track.style.transform = `translate3d(${-p * max}px,0,0)`;
  lifeBar.style.width = p * 100 + '%';
}
addEventListener('scroll', lifeScroll, { passive: true });
addEventListener('resize', lifeScroll);
lifeScroll();

// Cost of waiting
function sipValue(monthly, years, yearlyRate) {
  if (years <= 0) return 0;
  const r = yearlyRate / 1200, n = years * 12;
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
}
console.assert(Math.round(sipValue(1000, 1, 12)) === 12809, 'SIP formula check failed');

function short(x) {
  if (x >= 1e7) return '₹' + (x / 1e7).toFixed(2) + ' Cr';
  if (x >= 1e5) return '₹' + (x / 1e5).toFixed(1) + ' L';
  return '₹' + Math.round(x).toLocaleString('en-IN');
}
console.assert(short(25228800) === '₹2.52 Cr' && short(150000) === '₹1.5 L', 'short() check failed');

const sip = $('#sip'), age = $('#age'), rate = $('#rate');
function updateWait() {
  const s = +sip.value, a = +age.value, rr = +rate.value;
  const early = sipValue(s, 60 - 25, rr), late = sipValue(s, 60 - a, rr);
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
}
[sip, age, rate].forEach((el) => el.addEventListener('input', updateWait));
updateWait();

// Protection check
const answers = [null, null, null, null];
const results = [
  'Answer the four questions to see where your family stands.',
  'Your family is exposed in a few important places. A short conversation can close the biggest gaps first.',
  'A start, but key gaps remain. Let’s find the one that matters most for your family.',
  'Good foundation. A couple of gaps are worth fixing before life adds new chapters.',
  'Nearly there. One gap left; let’s make sure it’s covered.',
  'Strong protection. A yearly review keeps it that way as life changes.'
];
$$('#questions .q').forEach((q, i) => {
  $$('button', q).forEach((b) => b.addEventListener('click', () => {
    answers[i] = b.classList.contains('yes');
    $$('button', q).forEach((x) => x.setAttribute('aria-pressed', x === b));
    updateCheck();
  }));
});
function updateCheck() {
  const answered = answers.filter((a) => a !== null).length;
  const score = answers.filter(Boolean).length;
  $('#score').textContent = score;
  const h = (score / 4) * 230;
  const fill = $('#shieldFill');
  fill.setAttribute('y', 230 - h);
  fill.setAttribute('height', h);
  $('#result').textContent = answered < 4 ? results[0] : results[score + 1];
  const msg = `Hi AARTI, I took the protection check on your website and scored ${score}/4. I'd like to discuss it.`;
  $('#checkCta').href = 'https://wa.me/919512120009?text=' + encodeURIComponent(msg);
}

// Myth / fact cards
$$('.flip').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));

$('#year').textContent = new Date().getFullYear();
