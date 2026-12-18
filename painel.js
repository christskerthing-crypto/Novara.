(async () => {
  const $ = s => document.querySelector(s), e = NV.el;
  const me = await NV.me();
  if (!me.user) return (location.href = 'conta.html');
  if (me.user.role === 'admin') return (location.href = 'admin.html');
  const ST = { pending: ['Em análise', 'pending'], approved: ['Publicado', 'approved'], rejected: ['Recusado', 'rejected'], suspended: ['Suspenso', 'suspended'] };
  const PH = { pending: 'Em análise', approved: 'Aprovada', rejected: 'Recusada' };

  $('#logout').addEventListener('click', async () => { await NV.post('api/auth.php?action=logout', {}); location.href = 'conta.html'; });

  async function render() {
    const d = await NV.get('api/company.php');
    if (!d.ok) return (location.href = 'conta.html');
    const c = d.company;
    $('#unitName').textContent = c.unit_name;
    const s = ST[c.status];
    const b = $('#statusBadge'); b.textContent = s[0]; b.className = 'badge ' + s[1];
    $('#statusNote').textContent = c.status === 'approved' ? 'O seu perfil está publicado. Qualquer alteração volta a ficar em análise antes de reaparecer.'
      : c.status === 'rejected' ? 'O perfil foi recusado. ' + (c.review_note || '') + ' Corrija e guarde para voltar a ser analisado.'
      : c.status === 'suspended' ? 'O perfil está suspenso. ' + (c.review_note || '') : 'O perfil só fica público depois de aprovado pela equipa Novara.';
    const view = $('#viewPublic'); view.hidden = c.status !== 'approved'; view.href = 'empresa.html?id=' + c.id;

    const f = $('#profileForm'), set = (n, v) => { f.elements[n].value = v || ''; };
    ['name', 'description', 'city', 'country', 'phone', 'public_email', 'website'].forEach(n => set(n, c[n]));
    const cat = f.elements.category_id; cat.replaceChildren(e('option', { value: 0, text: 'Selecionar' }));
    d.categories.forEach(x => cat.append(e('option', { value: x.id, text: x.name_pt })));
    cat.value = c.category_id || 0;

    const box = $('#unitFields'); box.replaceChildren();
    d.fields.forEach(fd => {
      const v = (c.details && c.details[fd.key]) || '';
      let inp;
      if (fd.type === 'textarea') inp = e('textarea', { name: 'd_' + fd.key, rows: 3 });
      else if (fd.type === 'select') { inp = e('select', { name: 'd_' + fd.key }, e('option', { value: '', text: 'Selecionar' }), fd.options.map(o => e('option', { value: o, text: o }))); }
      else inp = e('input', { name: 'd_' + fd.key, type: fd.type === 'number' ? 'number' : 'text', min: 0 });
      inp.value = v;
      box.append(e('label', { class: fd.type === 'textarea' ? 'full' : '' }, e('span', { text: fd.label }), inp));
    });
    $('#unitFieldsWrap').hidden = !d.fields.length;
    window._fields = d.fields;

    const g = $('#gallery'); g.replaceChildren();
    d.photos.forEach(p => g.append(e('figure', { class: 'ph' }, e('img', { src: p.thumb, alt: p.caption || '' }),
      e('figcaption', {}, e('span', { class: 'badge ' + p.status, text: PH[p.status] + (p.is_cover ? ' · capa' : '') }),
        e('span', { class: 'ph-actions' },
          p.status === 'approved' && !p.is_cover ? e('button', { type: 'button', text: 'Capa', onclick: async () => { await NV.post('api/photos.php?action=cover', { photo_id: p.id }); render(); } }) : null,
          e('button', { type: 'button', text: 'Apagar', onclick: async () => { await NV.post('api/photos.php?action=delete', { photo_id: p.id }); render(); } }))))));
    $('#photoCount').textContent = d.photos.length + ' / ' + d.max_photos;
    const m = $('#messages'); m.replaceChildren();
    if (!d.messages.length) m.append(e('p', { class: 'note', text: 'Ainda não recebeu mensagens.' }));
    d.messages.forEach(x => m.append(e('article', { class: 'msg' }, e('b', { text: x.name }), ' ', e('a', { href: 'mailto:' + x.email, text: x.email }), e('small', { text: ' · ' + x.created_at }), e('p', { text: x.message || '' }))));
  }

  $('#profileForm').addEventListener('submit', async ev => {
    ev.preventDefault();
    const f = ev.target, msg = $('#profileMsg'); msg.className = 'form-msg';
    const body = Object.fromEntries(new FormData(f)); body.details = {};
    (window._fields || []).forEach(fd => { body.details[fd.key] = body['d_' + fd.key] || ''; });
    const d = await NV.post('api/company.php', body);
    msg.classList.add(d.ok ? 'ok' : 'err'); msg.textContent = d.ok ? 'Guardado. O perfil foi enviado para análise.' : NV.err(d);
    if (d.ok) render();
  });

  $('#photoForm').addEventListener('submit', async ev => {
    ev.preventDefault();
    const f = ev.target, msg = $('#photoMsg'); msg.className = 'form-msg';
    if (!f.elements.photo.files.length) { msg.classList.add('err'); msg.textContent = 'Escolha uma foto.'; return; }
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    const d = await NV.upload('api/photos.php?action=upload', new FormData(f));
    btn.disabled = false;
    msg.classList.add(d.ok ? 'ok' : 'err'); msg.textContent = d.ok ? 'Foto enviada. Fica visível depois de aprovada.' : NV.err(d);
    if (d.ok) { f.reset(); render(); }
  });
  render();
})();
