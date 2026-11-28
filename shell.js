(function () {
  const { categories } = window.DV_CATALOG;
  const store = window.DV_COMMERCE;
  const headerRoot = document.querySelector('[data-site-header]');
  const footerRoot = document.querySelector('[data-site-footer]');
  if (!headerRoot) return;

  headerRoot.innerHTML = `
    <div class="demo-banner" role="status"><strong>Loja demonstrativa</strong><span>Nenhuma cobrança real será feita.</span></div>
    <header class="commerce-header">
      <button class="mobile-menu" type="button" aria-label="Abrir menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <a class="brand" href="./index.html" aria-label="Dona Vaidosa, início"><span class="brand-mark"><img src="./assets/logo-dona-vaidosa.jpg" alt=""></span><span>Dona Vaidosa<small>calçados & bolsas</small></span></a>
      <button class="search-launch" type="button" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg><span>Busque por modelo, cor ou código</span></button>
      <nav class="header-actions" aria-label="Ações da loja">
        <a class="account-link" href="./minha-conta.html"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.2-4 3.8-6 8-6s6.8 2 8 6"></path></svg><span>Minha conta</span></a>
        <a class="cart-link" href="./carrinho.html" aria-label="Abrir carrinho"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2 11h11l2-8H6"></path><circle cx="9" cy="20" r="1"></circle><circle cx="18" cy="20" r="1"></circle></svg><span>Carrinho</span><b data-cart-count>0</b></a>
      </nav>
      <nav class="category-nav" aria-label="Categorias"><a href="./categoria.html?categoria=todos">Todos</a>${categories.map((category) => `<a href="./categoria.html?categoria=${category.id}">${category.label}</a>`).join('')}</nav>
    </header>
    <dialog class="search-dialog" aria-labelledby="search-title">
      <div class="search-dialog-head"><div><p class="eyebrow">Busca rápida</p><h2 id="search-title">O que você procura?</h2></div><button class="search-close" type="button" aria-label="Fechar busca">×</button></div>
      <label class="search-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg><input type="search" autocomplete="off" placeholder="Ex.: sandália preta, tamanho 36, DV-SANDALIAS-1"><span class="sr-only">Buscar produtos</span></label>
      <div class="search-results" aria-live="polite"></div>
    </dialog>`;

  if (footerRoot) footerRoot.innerHTML = `<footer class="commerce-footer"><div><a class="brand" href="./index.html"><span class="brand-mark"><img src="./assets/logo-dona-vaidosa.jpg" alt=""></span><span>Dona Vaidosa<small>calçados & bolsas</small></span></a><p>Moda feminina com personalidade, conforto e brilho.</p></div><div><strong>Compre</strong><a href="./categoria.html?categoria=todos">Todos os produtos</a><a href="./carrinho.html">Carrinho</a><a href="./minha-conta.html">Minha conta</a></div><div><strong>Lojas</strong><span>Recife · Vasco da Gama</span><span>Paulista · Pátio Aurora</span></div></footer>`;

  const dialog = headerRoot.querySelector('.search-dialog');
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.search-results');
  const launch = headerRoot.querySelector('.search-launch');
  const renderCount = () => document.querySelectorAll('[data-cart-count]').forEach((node) => { node.textContent = store.totals().count; });
  const renderSession = () => {
    const user = store.getSession();
    const text = headerRoot.querySelector('.account-link span');
    text.textContent = user ? user.name.split(' ')[0] : 'Minha conta';
  };

  function renderSearch() {
    const query = input.value;
    const matches = store.search(query);
    if (!query.trim()) { results.innerHTML = '<div class="search-empty"><strong>Comece a digitar</strong><p>Busque por nome, categoria, cor ou código.</p></div>'; return; }
    if (!matches.length) { results.innerHTML = `<div class="search-empty"><strong>Nenhum resultado para “${query.replace(/[<>]/g, '')}”</strong><p>Tente outra cor, categoria ou parte do nome.</p><a href="./categoria.html?categoria=todos">Ver todo o catálogo</a></div>`; return; }
    results.innerHTML = matches.map((product) => `<a class="search-result" href="./produto.html?id=${product.id}"><img src="${product.image}" alt=""><span><small>${product.category} · ${product.code}</small><strong>${product.name}</strong><b>${store.money(product.price)}</b></span></a>`).join('');
  }

  launch.addEventListener('click', () => { dialog.showModal(); renderSearch(); requestAnimationFrame(() => input.focus()); });
  dialog.querySelector('.search-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => launch.focus());
  input.addEventListener('input', renderSearch);

  const menu = headerRoot.querySelector('.mobile-menu');
  const categoryNav = headerRoot.querySelector('.category-nav');
  menu.addEventListener('click', () => {
    const open = categoryNav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
  });
  window.addEventListener('dv:cart', renderCount);
  window.addEventListener('dv:session', renderSession);
  renderCount();
  renderSession();
}());
