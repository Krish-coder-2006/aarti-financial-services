// Contact form: validates, then opens WhatsApp with the message pre-filled (no data is stored by the site).
(() => {
  const form = document.getElementById('meetForm');
  if (!form) return;
  const f = form.elements;
  const show = (id, bad, input) => {
    document.getElementById(id).hidden = !bad;
    input.setAttribute('aria-invalid', bad);
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = f.name.value.trim();
    const phone = f.phone.value.replace(/\D/g, '');
    const badName = !name, badPhone = !/^[6-9]\d{9}$/.test(phone);
    show('e-name', badName, f.name);
    show('e-phone', badPhone, f.phone);
    if (badName) return f.name.focus();
    if (badPhone) return f.phone.focus();
    const interests = [...form.querySelectorAll('[name=interest]:checked')].map((c) => c.value);
    const lines = [
      'Hi AARTI, I would like to book a meeting.',
      `Name: ${name}`,
      `Mobile: ${phone}`,
      f.city.value.trim() && `City: ${f.city.value.trim()}`,
      `Meet: ${f.mode.value}`,
      interests.length && `Interested in: ${interests.join(', ')}`,
      `Best time: ${f.time.value}`,
      `Language: ${f.lang.value}`,
      f.msg.value.trim() && `Note: ${f.msg.value.trim()}`,
    ].filter(Boolean);
    window.open('https://wa.me/919512120009?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });
})();
