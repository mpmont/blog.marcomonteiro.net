// Pesquisa no próprio blog: carrega /search.json só quando é preciso.
(() => {
  const form = document.querySelector('.pesquisa');
  const input = document.getElementById('q');
  const estado = document.getElementById('estado');
  const lista = document.getElementById('resultados');
  if (!form || !input || !lista) return;

  let posts = null;
  const carregar = () => posts || (posts = fetch('/search.json').then((r) => r.json()));

  const normal = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const el = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };

  const excerto = (texto, termos) => {
    const n = normal(texto);
    let i = -1;
    for (const t of termos) { i = n.indexOf(t); if (i >= 0) break; }
    const ini = Math.max(0, i - 80);
    const fim = Math.min(texto.length, ini + 220);
    return (ini > 0 ? '…' : '') + texto.slice(ini, fim).trim() + (fim < texto.length ? '…' : '');
  };

  const pesquisar = async (q) => {
    const termos = normal(q).split(/\s+/).filter(Boolean);
    lista.replaceChildren();
    if (!termos.length) { lista.hidden = true; estado.textContent = ''; return; }
    estado.textContent = 'Searching…';
    let todos;
    try { todos = await carregar(); }
    catch { posts = null; estado.textContent = 'Search is unavailable right now. Please try again.'; return; }
    const achados = todos
      .map((p) => {
        const t = normal(p.t), c = normal(p.c), x = normal(p.x);
        let pontos = 0;
        for (const termo of termos) {
          const s = (t.includes(termo) ? 10 : 0) + (c.includes(termo) ? 5 : 0) + (x.includes(termo) ? 1 : 0);
          if (!s) return null; // todos os termos têm de aparecer
          pontos += s;
        }
        return { p, pontos };
      })
      .filter(Boolean)
      .sort((a, b) => b.pontos - a.pontos);

    estado.textContent = achados.length
      ? `${achados.length} post${achados.length === 1 ? '' : 's'} found for “${q}”.`
      : `Nothing found for “${q}”.`;

    for (const { p } of achados.slice(0, 50)) {
      const li = el('li', 'item');
      li.append(el('span', 'item-data', p.d));
      const h = el('h2');
      const a = el('a', null, String(p.t));
      a.href = p.u;
      h.append(a);
      li.append(h);
      const r = el('div', 'item-resumo');
      r.append(el('p', null, excerto(String(p.x ?? ''), termos)));
      li.append(r);
      lista.append(li);
    }
    lista.hidden = achados.length === 0;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    history.replaceState(null, '', q ? `?q=${encodeURIComponent(q)}` : location.pathname);
    pesquisar(q);
  });
  input.addEventListener('focus', carregar, { once: true });

  const inicial = new URLSearchParams(location.search).get('q');
  if (inicial) { input.value = inicial; pesquisar(inicial.trim()); }
})();
