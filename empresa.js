(async () => {
  const $ = s => document.querySelector(s), e = NV.el;
  const id = new URLSearchParams(location.search).get('id');
  const d = id ? await NV.get('api/search.php?id=' + encodeURIComponent(id)) : { ok: false };
  if (!d.ok) { $('#profile').replaceChildren(e('p', { class: 'empty', text: 'Perfil não encontrado ou ainda não publicado.' })); $('#contactSec').hidden = true; return; }
  const c = d.company;
  document.title = c.name + ' — Novara';
  const unitPage = c.unit + '.html';
  const links = [];
  if (c.phone) links.push(e('li', {}, 'Telefone: ', c.phone));
  if (c.public_email) links.push(e('li', {}, 'Email: ', e('a', { href: 'mailto:' + c.public_email, text: c.public_email })));
  if (c.website) links.push(e('li', {}, 'Site: ', e('a', { href: c.website, rel: 'nofollow noopener noreferrer', target: '_blank', text: c.website })));
  $('#profile').replaceChildren(
    e('p', { class: 'kicker' }, e('a', { href: unitPage, text: c.unit_name }), c.category ? ' · ' + c.category : ''),
    e('h1', { text: c.name }),
    e('p', { class: 'lead', text: [c.city, c.country].filter(Boolean).join(', ') }),
    c.description ? e('p', { class: 'desc', text: c.description }) : null,
    c.details.length ? e('dl', { class: 'dl' }, c.details.map(r => [e('dt', { text: r.label }), e('dd', { text: r.value })])) : null,
    links.length ? e('ul', { class: 'contacts' }, links) : null,
    c.photos.length ? e('div', { class: 'gal' }, c.photos.map(p => e('a', { href: p.url, target: '_blank', rel: 'noopener' }, e('img', { src: p.thumb, alt: p.caption || c.name, loading: 'lazy' })))) : null);
  $('#cname').textContent = c.name;
  const form = $('#msgForm'), msg = form.querySelector('.form-msg');
  form.addEventListener('submit', async ev => {
    ev.preventDefault(); msg.className = 'form-msg';
    const body = { ...Object.fromEntries(new FormData(form)), kind: 'company_message', company_id: c.id };
    if (!body.name.trim() || !/^\S+@\S+\.\S+$/.test(body.email) || !body.message.trim()) { msg.classList.add('err'); msg.textContent = 'Preencha nome, email e mensagem.'; return; }
    const r = await fetch('api/submit.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(x => x.json()).catch(() => ({ ok: false }));
    msg.classList.add(r.ok ? 'ok' : 'err'); msg.textContent = r.ok ? 'Mensagem enviada.' : 'Não foi possível enviar. Tente mais tarde.';
    if (r.ok) form.reset();
  });
})();
