// Pequeno cliente da API (CSRF + sessão). Usado por conta, painel, empresa e admin.
const NV = (() => {
  let token = null;
  const me = async () => {
    const r = await fetch('api/auth.php?action=me', { credentials: 'same-origin' });
    const d = await r.json(); token = d.csrf; return d;
  };
  const req = async (url, opts = {}) => {
    if (!token) await me();
    opts.headers = { ...(opts.headers || {}), 'X-CSRF-Token': token };
    opts.credentials = 'same-origin';
    const r = await fetch(url, opts);
    let d; try { d = await r.json(); } catch { d = { ok: false, error: 'server' }; }
    d.status = r.status; return d;
  };
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'class') n.className = v; else if (k === 'text') n.textContent = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (v !== null && v !== undefined) n.setAttribute(k, v);
    }
    kids.flat(Infinity).forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };
  const ERR = {
    credentials: 'Email ou palavra-passe incorretos.', rate: 'Demasiadas tentativas. Aguarde alguns minutos.',
    email_taken: 'Já existe uma conta com este email.', weak_password: 'A palavra-passe precisa de pelo menos 10 caracteres.',
    invalid_email: 'Email inválido.', invalid_url: 'O endereço do site deve começar por http:// ou https://.',
    name: 'Indique o nome.', unit: 'Escolha uma área.', category: 'Categoria inválida.', csrf: 'Sessão expirada. Atualize a página.',
    auth: 'Inicie sessão para continuar.', too_big: 'A foto tem mais de 5 MB.', type: 'Use fotos JPG, PNG ou WebP.',
    limit: 'Atingiu o limite de fotos.', dimensions: 'Foto demasiado pequena ou demasiado grande.', upload: 'Não foi possível enviar a foto.',
    no_gd: 'O servidor não tem a extensão GD ativa.', storage: 'Não foi possível guardar a foto no servidor.', invalid: 'Verifique os campos.',
    server: 'Algo correu mal. Tente novamente.'
  };
  return {
    me, el, err: d => ERR[d && d.error] || ERR.server,
    get: u => fetch(u, { credentials: 'same-origin' }).then(r => r.json()).catch(() => ({ ok: false, error: 'server' })),
    post: (u, data) => req(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
    upload: (u, fd) => req(u, { method: 'POST', body: fd }),
    card: c => {
      const e = NV.el;
      return e('a', { class: 'co', href: 'empresa.html?id=' + c.id },
        e('div', { class: 'co-img' }, c.thumb ? e('img', { src: c.thumb, alt: '', loading: 'lazy' }) : e('span', { text: (c.name || 'N')[0] })),
        e('div', { class: 'co-body' }, e('small', { text: c.category || '' }), e('h3', { text: c.name }),
          e('p', { text: c.description || '' }), e('span', { class: 'co-meta', text: [c.city, c.country].filter(Boolean).join(', ') })));
    }
  };
})();
