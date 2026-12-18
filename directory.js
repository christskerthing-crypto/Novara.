// Diretório de empresas nas páginas das unidades
(() => {
  const sec = document.getElementById('diretorio'); if (!sec) return;
  const unit = sec.dataset.unit, out = document.getElementById('dirResults'), chips = document.getElementById('dirChips'), q = document.getElementById('dq');
  let cat = '';
  const msg = t => { out.replaceChildren(NV.el('p', { class: 'empty', text: t })); };
  async function load() {
    msg('A pesquisar…');
    const p = new URLSearchParams({ unit, q: q.value.trim(), category: cat });
    const d = await NV.get('api/search.php?' + p);
    if (!d.ok) return msg('Não foi possível carregar o diretório. Tente novamente.');
    if (!d.results.length) return msg('Ainda não há perfis publicados nesta área. Seja um dos primeiros a registar-se.');
    out.replaceChildren(...d.results.map(NV.card));
  }
  document.getElementById('dirForm').addEventListener('submit', e => { e.preventDefault(); load(); });
  NV.get('api/units.php?unit=' + unit).then(d => {
    if (!d.ok) return;
    d.categories.forEach(c => {
      const b = NV.el('button', { class: 'chip', type: 'button', text: c.name_pt, onclick: () => {
        cat = cat === c.slug ? '' : c.slug;
        chips.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b && cat !== ''));
        load();
      } });
      chips.append(NV.el('li', {}, b));
    });
  });
  load();
})();
