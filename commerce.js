(function () {
  const catalog = window.DV_CATALOG;
  const KEYS = {
    cart: 'dv-commerce-cart', users: 'dv-demo-users', session: 'dv-demo-session', orders: 'dv-demo-orders'
  };
  const config = Object.freeze({ mode: 'demo', pickupEnabled: false, freeShippingFrom: 299, apiBase: './api' });
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const money = (value) => Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const itemKey = ({ id, color, size }) => [id, color || 'única', size || 'único'].join('|');

  function normalizeCart(raw) {
    return raw.filter((item) => catalog.products[item.id]).map((item) => ({
      key: item.key || itemKey(item), id: item.id, color: item.color || catalog.products[item.id].colors[0][0],
      size: item.size ? String(item.size) : '', quantity: Math.max(1, Number(item.quantity) || 1)
    }));
  }

  function getCart() {
    const current = read(KEYS.cart, null);
    if (current) return normalizeCart(current);
    const legacy = read('dona-vaidosa-cart', []);
    const migrated = normalizeCart(legacy);
    if (migrated.length) write(KEYS.cart, migrated);
    return migrated;
  }

  function saveCart(cart) {
    write(KEYS.cart, normalizeCart(cart));
    window.dispatchEvent(new CustomEvent('dv:cart', { detail: getCart() }));
  }

  function stockFor(product, size) {
    if (!product.sizes.length) return 99;
    return Number(product.stock?.[size] ?? 0);
  }

  function addToCart(item) {
    const product = catalog.products[item.id];
    if (!product) throw new Error('Produto não encontrado.');
    if (product.sizes.length && !item.size) throw new Error('Escolha um tamanho.');
    const available = stockFor(product, item.size);
    if (available < 1) throw new Error('Este tamanho está indisponível na demonstração.');
    const cart = getCart();
    const key = itemKey(item);
    const existing = cart.find((entry) => entry.key === key);
    const nextQuantity = (existing?.quantity || 0) + (Number(item.quantity) || 1);
    if (nextQuantity > available) throw new Error(`Há ${available} unidade(s) disponíveis neste tamanho na demonstração.`);
    if (existing) existing.quantity = nextQuantity;
    else cart.push({ key, id: item.id, color: item.color, size: item.size || '', quantity: Number(item.quantity) || 1 });
    saveCart(cart);
    return cart;
  }

  function updateCart(key, quantity) {
    const cart = getCart();
    const item = cart.find((entry) => entry.key === key);
    if (!item) return cart;
    if (quantity <= 0) return removeFromCart(key);
    const product = catalog.products[item.id];
    if (quantity > stockFor(product, item.size)) throw new Error('Quantidade acima da disponibilidade demonstrativa.');
    item.quantity = quantity;
    saveCart(cart);
    return cart;
  }

  function removeFromCart(key) {
    const cart = getCart().filter((item) => item.key !== key);
    saveCart(cart);
    return cart;
  }

  function totals(cart = getCart(), shipping = 0) {
    const subtotal = cart.reduce((sum, item) => sum + catalog.products[item.id].price * item.quantity, 0);
    return { subtotal, shipping, total: subtotal + shipping, count: cart.reduce((sum, item) => sum + item.quantity, 0) };
  }

  function search(query) {
    const normalized = query.trim().toLocaleLowerCase('pt-BR');
    if (!normalized) return [];
    return Object.values(catalog.products).filter((product) => [
      product.name, product.category, product.categoryId, product.code, ...product.colors.map(([name]) => name)
    ].join(' ').toLocaleLowerCase('pt-BR').includes(normalized)).slice(0, 10);
  }

  async function hash(value) {
    const data = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  function getSession() {
    const email = read(KEYS.session, null);
    return read(KEYS.users, []).find((user) => user.email === email) || null;
  }

  async function register({ name, email, password }) {
    const users = read(KEYS.users, []);
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((user) => user.email === normalizedEmail)) throw new Error('Já existe uma conta demonstrativa com este e-mail.');
    users.push({ id: crypto.randomUUID(), name: name.trim(), email: normalizedEmail, passwordHash: await hash(password), createdAt: new Date().toISOString() });
    write(KEYS.users, users);
    write(KEYS.session, normalizedEmail);
    return getSession();
  }

  async function login({ email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    const user = read(KEYS.users, []).find((entry) => entry.email === normalizedEmail);
    if (!user || user.passwordHash !== await hash(password)) throw new Error('E-mail ou senha incorretos.');
    write(KEYS.session, normalizedEmail);
    return user;
  }

  async function resetDemoPassword(email, password) {
    const users = read(KEYS.users, []);
    const user = users.find((entry) => entry.email === email.trim().toLowerCase());
    if (user) { user.passwordHash = await hash(password); write(KEYS.users, users); }
  }

  function logout() { localStorage.removeItem(KEYS.session); window.dispatchEvent(new Event('dv:session')); }
  function getOrders() {
    const session = getSession();
    const orders = read(KEYS.orders, []);
    return session ? orders.filter((order) => order.customer.email === session.email) : orders;
  }

  function createDemoOrder(payload) {
    const orders = read(KEYS.orders, []);
    const duplicate = orders.find((entry) => entry.idempotencyKey === payload.idempotencyKey);
    if (duplicate) return duplicate;
    const cart = getCart();
    if (!cart.length) throw new Error('Seu carrinho está vazio.');
    cart.forEach((item) => {
      const product = catalog.products[item.id];
      if (item.quantity > stockFor(product, item.size)) throw new Error(`Revise a disponibilidade de ${product.name}.`);
    });
    const shipping = payload.delivery === 'express' ? 29.9 : totals(cart).subtotal >= config.freeShippingFrom ? 0 : 19.9;
    const paymentStatus = payload.simulation || 'approved';
    const order = {
      id: `DV${Date.now().toString().slice(-8)}`, createdAt: new Date().toISOString(), customer: payload.customer,
      address: payload.address, delivery: payload.delivery, paymentMethod: payload.paymentMethod,
      paymentStatus, status: paymentStatus === 'approved' ? 'Pagamento aprovado' : paymentStatus === 'pending' ? 'Aguardando pagamento' : 'Pagamento recusado',
      items: cart, totals: totals(cart, shipping), idempotencyKey: payload.idempotencyKey
    };
    orders.unshift(order);
    write(KEYS.orders, orders);
    if (paymentStatus !== 'rejected') saveCart([]);
    return order;
  }

  window.DV_COMMERCE = {
    config, money, getCart, saveCart, addToCart, updateCart, removeFromCart, totals, search, stockFor,
    getSession, register, login, resetDemoPassword, logout, getOrders, createDemoOrder
  };
}());
