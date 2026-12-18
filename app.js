(() => {
  const T = {
    pt: {},
    en: {
      register:'Register company', kicker:'Global business ecosystem',
      title:'We connect businesses. We create possibilities.',
      lead:'NOVARA brings together companies, entrepreneurs, professionals and clients. Discover businesses, showcase your services and find new opportunities in one place.',
      explore:'Explore businesses', present:'Showcase your company',
      search:'Search', searchLabel:'Search', searchPh:'Search companies, products or services...',
      exploreTitle:'Explore the ecosystem',
      exploreSub:'A starting point to discover companies, products, services and opportunities across sectors.',
      c1:'Commerce & Marketplace', c1d:'Products, suppliers and business opportunities.',
      c2:'Technology & Digital', c2d:'Digital solutions, technology and innovation.',
      c3:'Real Estate', c3d:'Properties, land and related services.',
      c4:'Mobility & Logistics', c4d:'Transport, mobility and distribution solutions.',
      c5:'Consulting & Services', c5d:'Business support and specialised services.',
      c6:'Media & Advertising', c6d:'Visibility, communication and brand promotion.',
      featTitle:'Featured businesses',
      featSub:'This area will be filled with real companies and offers as the first participants join.',
      p1t:'Your company could be here', p1d:'Showcase your company to NOVARA visitors. Demo profiles do not represent participating companies.',
      p2t:'Publish your services', p2d:"Let's test the demand for services and quote requests.",
      p3t:'Find new opportunities', p3d:'Discover potential clients, suppliers and partners. Let’s build opportunities together.',
      invTitle:"Let's build opportunities together.",
      invText:'NOVARA is starting its validation phase. We are looking for companies, professionals and partners interested in testing the platform and helping shape it.',
      join:'I want to take part',
      formTitle:'Showcase your company.',
      formSub:'We are collecting expressions of interest for the pilot phase. Fill in the form to join the first NOVARA community.',
      fContact:'Full name', fCompany:'Company / project name', fPhone:'Phone / WhatsApp',
      fArea:'Field of activity', fSelect:'Select', fCity:'City and country',
      fMsg:'What would you like to showcase on NOVARA?',
      fNote:'Demo prototype. Do not enter confidential information.',
      fSend:'Send expression of interest', footNote:'Early prototype for validation.',
      okSent:'Thank you. Your interest has been received.',
      errForm:'Please fill in your name, company and a valid email.',
      errServer:'Something went wrong. Please try again.',
      none:'No businesses listed yet. Be one of the first to join the pilot.',
      searching:'Searching…'
    }
  };
  const PT_MSG = {
    okSent:'Obrigado. Recebemos a sua manifestação de interesse.',
    errForm:'Preencha o nome, a empresa e um email válido.',
    errServer:'Algo correu mal. Tente novamente.',
    none:'Ainda não há negócios listados. Seja um dos primeiros a aderir à fase-piloto.',
    searching:'A pesquisar…'
  };

  let lang = localStorage.getItem('novara_lang') || 'pt';
  const $ = (s, r = document) => r.querySelector(s);
  const msg = k => (lang === 'en' ? T.en[k] : PT_MSG[k]);

  // Guarda o texto original em PT
  document.querySelectorAll('[data-i18n]').forEach(el => T.pt[el.dataset.i18n] = el.textContent);
  document.querySelectorAll('[data-i18n-ph]').forEach(el => T.pt[el.dataset.i18nPh] = el.placeholder);

  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = T[lang][el.dataset.i18n] ?? T.pt[el.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      el.placeholder = T[lang][el.dataset.i18nPh] ?? T.pt[el.dataset.i18nPh];
    });
    const lb = $('#langBtn'); if (lb) lb.textContent = lang === 'pt' ? 'EN' : 'PT';
  }
  $('#langBtn')?.addEventListener('click', () => {
    lang = lang === 'pt' ? 'en' : 'pt';
    localStorage.setItem('novara_lang', lang);
    applyLang();
  });
  applyLang();

  // Pesquisa
  const results = $('#results');
  const card = c => `<a class="co" href="empresa.html?id=${c.id}"><div class="co-img">${c.thumb
      ? `<img src="${esc(c.thumb)}" alt="" loading="lazy">` : `<span>${esc((c.name || 'N')[0])}</span>`}</div>
      <div class="co-body"><small>${esc(c.category || '')}</small><h3>${esc(c.name)}</h3><p>${esc(c.description || '')}</p>
      <span class="co-meta">${esc([c.city, c.country].filter(Boolean).join(', '))}</span></div></a>`;
  async function search(q = '', category = '') {
    if (!results) return;
    results.innerHTML = `<p class="empty">${msg('searching')}</p>`;
    try {
      const p = new URLSearchParams({ q, category, lang, unit: 'business' });
      const r = await fetch('api/search.php?' + p);
      const d = await r.json();
      if (!d.ok) throw 0;
      results.innerHTML = d.results.length ? d.results.map(card).join('') : `<p class="empty">${msg('none')}</p>`;
    } catch { results.innerHTML = `<p class="empty">${msg('errServer')}</p>`; }
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  $('#searchForm')?.addEventListener('submit', e => {
    e.preventDefault();
    document.querySelectorAll('.cat.on').forEach(c => c.classList.remove('on'));
    search($('#q').value.trim());
  });
  document.querySelectorAll('.cat').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.cat.on').forEach(c => c.classList.remove('on'));
    btn.classList.add('on');
    search('', btn.dataset.cat);
    $('#searchForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));

  // Unidades e programas: janela de detalhes
  const dlg = $('#unitDialog');
  if (dlg) (() => {
  let current = null;
  function openUnit(li) {
    const d = li.dataset;
    current = d.slug;
    $('#udIco').textContent = d.ico;
    $('#udName').textContent = d.name;
    const st = $('#udStatus'); st.textContent = d.status; st.className = 'pill ' + d.cls;
    $('#udDesc').textContent = d.desc;
    const items = JSON.parse(d.items || '[]');
    $('#udList').innerHTML = items.map(i => `<li>${esc(i)}</li>`).join('');
    $('#udListWrap').hidden = !items.length;
    const biz = d.slug === 'business';
    $('#udNote').textContent = biz
      ? 'Já pode pesquisar negócios e categorias nesta primeira área.'
      : 'Esta área ainda não está operacional. A disponibilidade será identificada com transparência.';
    $('#udCta').textContent = biz ? 'Explorar negócios' : 'Quero acompanhar esta área';
    dlg.showModal();
  }
  document.querySelectorAll('.unit[data-slug]').forEach(li => {
    li.addEventListener('click', e => {
      if (li.dataset.href) { location.href = li.dataset.href; return; }
      openUnit(li);
    });
  });
  const closeDlg = () => dlg.close();
  $('#udClose').addEventListener('click', closeDlg);
  $('#udCancel').addEventListener('click', closeDlg);
  dlg.addEventListener('click', e => { if (e.target === dlg) closeDlg(); });
  $('#udCta').addEventListener('click', () => {
    const name = $('#udName').textContent;
    closeDlg();
    if (current === 'business') {
      $('#business').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $('#q').focus({ preventScroll: true }), 500);
    } else {
      const f = $('#partnerForm');
      f.elements.message.value = `Tenho interesse em acompanhar: ${name}.`;
      $('#parceiros').scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => f.elements.name.focus({ preventScroll: true }), 500);
    }
  });

  })();

  // Formulários (empresa, talento, parceiros)
  document.querySelectorAll('form[data-endpoint]').forEach(form => {
    const out = form.querySelector('.form-msg');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      out.className = 'form-msg'; out.textContent = '';
      form.querySelectorAll('.bad').forEach(i => i.classList.remove('bad'));
      const data = Object.fromEntries(new FormData(form));
      const bad = [...form.querySelectorAll('[required]')].filter(i => !i.value.trim()).map(i => i.name);
      if (!/^\S+@\S+\.\S+$/.test(data.email || '')) bad.push('email');
      if (bad.length) {
        bad.forEach(k => form.elements[k].classList.add('bad'));
        out.classList.add('err'); out.textContent = msg('errForm'); return;
      }
      const btn = form.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        const r = await fetch(form.dataset.endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
        });
        const d = await r.json();
        if (!d.ok) throw 0;
        form.reset(); out.classList.add('ok'); out.textContent = msg('okSent');
      } catch { out.classList.add('err'); out.textContent = msg('errServer'); }
      btn.disabled = false;
    });
  });
})();
