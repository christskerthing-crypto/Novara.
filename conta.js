(async () => {
  const $ = s => document.querySelector(s), e = NV.el;
  const me = await NV.me();
  const go = u => { location.href = u.role === 'admin' ? 'admin.html' : 'painel.html'; };
  if (me.user) return go(me.user);

  const unitSel = $('#rUnit'), catSel = $('#rCat');
  const units = (await NV.get('api/units.php')).units || [];
  units.forEach(u => unitSel.append(e('option', { value: u.slug, text: u.name })));
  async function loadCats() {
    catSel.replaceChildren(e('option', { value: '', text: 'Selecionar' }));
    if (!unitSel.value) return;
    const d = await NV.get('api/units.php?unit=' + unitSel.value);
    (d.categories || []).forEach(c => catSel.append(e('option', { value: c.id, text: c.name_pt })));
  }
  unitSel.addEventListener('change', loadCats);
  const pre = new URLSearchParams(location.search).get('unit');
  if (pre && units.some(u => u.slug === pre)) { unitSel.value = pre; loadCats(); }

  function wire(form, url, build) {
    const msg = form.querySelector('.form-msg');
    form.addEventListener('submit', async ev => {
      ev.preventDefault(); msg.className = 'form-msg'; msg.textContent = '';
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      const d = await NV.post(url, build(Object.fromEntries(new FormData(form))));
      btn.disabled = false;
      if (d.ok) return go(d.user);
      msg.classList.add('err'); msg.textContent = NV.err(d);
    });
  }
  wire($('#loginForm'), 'api/auth.php?action=login', x => x);
  wire($('#regForm'), 'api/auth.php?action=register', x => ({ ...x, category_id: x.category_id || 0 }));
})();
