(async () => {
  const $ = s => document.querySelector(s), e = NV.el;
  const me = await NV.me();
  if (!me.user || me.user.role !== 'admin') return (location.href = 'conta.html');
  $('#logout').addEventListener('click', async () => { await NV.post('api/auth.php?action=logout', {}); location.href = 'conta.html'; });
  let status = 'pending';
  document.querySelectorAll('[data-status]').forEach(b => b.addEventListener('click', () => { status = b.dataset.status; document.querySelectorAll('[data-status]').forEach(x => x.classList.toggle('on', x === b)); load(); }));

  async function act(action, id, decision, note) { await NV.post('api/admin.php?action=' + action, { id, decision, note }); load(); }

  async function load() {
    const d = await NV.get('api/admin.php?status=' + status);
    if (!d.ok) return (location.href = 'conta.html');
    const k = d.counts;
    $('#counts').textContent = `Perfis em análise: ${k.companies_pending} · Fotos em análise: ${k.photos_pending} · Mensagens por ler: ${k.requests_unread} · Total de perfis: ${k.companies_total}`;
    const cl = $('#companies'); cl.replaceChildren();
    if (!d.companies.length) cl.append(e('p', { class: 'note', text: 'Nada nesta lista.' }));
    d.companies.forEach(c => {
      const note = e('input', { placeholder: 'Nota (opcional, mostrada à empresa)', maxlength: 500 });
      cl.append(e('article', { class: 'adm' },
        e('h3', { text: c.name }), e('small', { text: `${c.unit_slug} · ${c.category || 'sem categoria'} · conta: ${c.account_email}` }),
        e('p', { text: c.description || '(sem descrição)' }),
        e('p', { class: 'note', text: [c.city, c.country, c.phone, c.public_email, c.website].filter(Boolean).join(' · ') }),
        c.details.length ? e('ul', {}, c.details.map(t => e('li', { text: t }))) : null,
        e('div', { class: 'adm-actions' }, note,
          c.status !== 'approved' ? e('button', { class: 'btn btn-gold', text: 'Aprovar', onclick: () => act('company', c.id, 'approve') }) : null,
          c.status !== 'rejected' ? e('button', { class: 'btn btn-line', text: 'Recusar', onclick: () => act('company', c.id, 'reject', note.value) }) : null,
          c.status !== 'suspended' ? e('button', { class: 'btn btn-line', text: 'Suspender', onclick: () => act('company', c.id, 'suspend', note.value) }) : null)));
    });
    const pl = $('#photos'); pl.replaceChildren();
    if (!d.photos.length) pl.append(e('p', { class: 'note', text: 'Sem fotos por aprovar.' }));
    d.photos.forEach(p => pl.append(e('figure', { class: 'ph' }, e('a', { href: p.thumb.replace('_t.jpg', '.jpg'), target: '_blank', rel: 'noopener' }, e('img', { src: p.thumb, alt: '' })),
      e('figcaption', {}, e('span', { text: p.company }), e('span', { class: 'ph-actions' },
        e('button', { type: 'button', text: 'Aprovar', onclick: () => act('photo', p.id, 'approve') }),
        e('button', { type: 'button', text: 'Recusar', onclick: () => act('photo', p.id, 'reject') }))))));
    const rl = $('#requests'); rl.replaceChildren();
    d.requests.forEach(r => rl.append(e('article', { class: 'msg' + (r.is_read === '0' || r.is_read === 0 ? ' unread' : '') },
      e('b', { text: r.name }), ' ', e('a', { href: 'mailto:' + r.email, text: r.email }),
      e('small', { text: ` · ${r.kind}${r.unit_slug ? ' · ' + r.unit_slug : ''}${r.company ? ' → ' + r.company : ''}${r.organization ? ' · ' + r.organization : ''} · ${r.created_at}` }),
      r.message ? e('p', { text: r.message }) : null, r.extra ? e('p', { class: 'note', text: r.extra }) : null,
      (r.is_read === '0' || r.is_read === 0) ? e('button', { type: 'button', class: 'mini', text: 'Marcar como lida', onclick: () => act('read', r.id, '') }) : null)));
  }
  load();
})();
