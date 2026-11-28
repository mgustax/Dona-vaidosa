const crypto = require('crypto');
const catalog = require('../catalog.js');

const json = (res, status, body) => res.status(status).json(body);
const required = ['MERCADO_PAGO_ACCESS_TOKEN', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'SITE_URL'];

module.exports = async function createCheckout(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método não permitido.' });
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length) return json(res, 503, { error: 'Checkout real não configurado.', missing });
  try {
    const { items = [], customer, address, delivery = 'standard', idempotencyKey } = req.body || {};
    if (!idempotencyKey || !customer?.email || !address?.cep || !items.length) return json(res, 400, { error: 'Dados obrigatórios ausentes.' });
    const normalized = items.map((item) => {
      const product = catalog.products[item.id];
      if (!product) throw new Error(`Produto inválido: ${item.id}`);
      const quantity = Math.max(1, Math.min(10, Number(item.quantity) || 1));
      if (product.sizes.length && !product.sizes.map(String).includes(String(item.size))) throw new Error(`Tamanho inválido para ${product.name}.`);
      return { id: product.id, title: product.name, code: product.code, color: item.color, size: item.size, quantity, unit_price: product.price };
    });
    const subtotal = normalized.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
    const shipping = delivery === 'express' ? 29.9 : subtotal >= 299 ? 0 : 19.9;
    let userId = null;
    const userToken = req.headers.authorization;
    if (userToken?.startsWith('Bearer ')) {
      const userResponse = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: userToken } });
      if (userResponse.ok) userId = (await userResponse.json()).id;
    }
    const orderId = `DV-${crypto.randomUUID()}`;
    const orderRecord = { id: orderId, user_id: userId, idempotency_key: idempotencyKey, customer_email: customer.email.toLowerCase(), customer, address, delivery, items: normalized, subtotal, shipping, total: subtotal + shipping, status: 'pending_payment' };
    const dbHeaders = { apikey: process.env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=representation' };
    const insert = await fetch(`${process.env.SUPABASE_URL}/rest/v1/orders`, { method: 'POST', headers: dbHeaders, body: JSON.stringify(orderRecord) });
    if (!insert.ok) throw new Error('Não foi possível registrar o pedido.');
    let [saved] = await insert.json();
    if (!saved) {
      const existing = await fetch(`${process.env.SUPABASE_URL}/rest/v1/orders?idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&select=*`, { headers: dbHeaders });
      [saved] = await existing.json();
      if (saved?.payment_checkout_url) return json(res, 200, { orderId: saved.id, checkoutUrl: saved.payment_checkout_url });
    }
    const site = process.env.SITE_URL.replace(/\/$/, '');
    const preference = {
      items: [...normalized.map((item) => ({ id: item.id, title: `${item.title} · ${item.color} · ${item.size || 'Único'}`, quantity: item.quantity, currency_id: 'BRL', unit_price: item.unit_price })), ...(shipping ? [{ id: 'shipping', title: 'Frete', quantity: 1, currency_id: 'BRL', unit_price: shipping }] : [])],
      payer: { name: customer.name, email: customer.email }, external_reference: saved?.id || orderId,
      back_urls: { success: `${site}/pedido.html?status=approved`, pending: `${site}/pedido.html?status=pending`, failure: `${site}/pedido.html?status=rejected` },
      auto_return: 'approved', notification_url: `${site}/api/mercadopago-webhook`, statement_descriptor: 'DONA VAIDOSA'
    };
    const payment = await fetch('https://api.mercadopago.com/checkout/preferences', { method: 'POST', headers: { Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': idempotencyKey }, body: JSON.stringify(preference) });
    const paymentData = await payment.json();
    if (!payment.ok || !paymentData.init_point) throw new Error('Não foi possível iniciar o pagamento.');
    await fetch(`${process.env.SUPABASE_URL}/rest/v1/orders?id=eq.${encodeURIComponent(saved?.id || orderId)}`, { method: 'PATCH', headers: dbHeaders, body: JSON.stringify({ payment_preference_id: paymentData.id, payment_checkout_url: paymentData.init_point }) });
    return json(res, 200, { orderId: saved?.id || orderId, checkoutUrl: paymentData.init_point });
  } catch (error) {
    return json(res, 400, { error: error.message || 'Falha ao criar checkout.' });
  }
};
