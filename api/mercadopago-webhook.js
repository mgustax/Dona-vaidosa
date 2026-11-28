const crypto = require('crypto');
const json = (res, status, body) => res.status(status).json(body);

function validSignature(req) {
  const signature = req.headers['x-signature'] || '';
  const requestId = req.headers['x-request-id'] || '';
  const dataId = String(req.query?.['data.id'] || req.body?.data?.id || '');
  const parts = Object.fromEntries(signature.split(',').map((part) => part.split('=')));
  if (!parts.ts || !parts.v1 || !dataId || !process.env.MERCADO_PAGO_WEBHOOK_SECRET) return false;
  const manifest = `id:${dataId};request-id:${requestId};ts:${parts.ts};`;
  const digest = crypto.createHmac('sha256', process.env.MERCADO_PAGO_WEBHOOK_SECRET).update(manifest).digest('hex');
  const expected = Buffer.from(digest);
  const received = Buffer.from(parts.v1);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

module.exports = async function webhook(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Método não permitido.' });
  if (!validSignature(req)) return json(res, 401, { error: 'Assinatura inválida.' });
  try {
    const paymentId = req.body?.data?.id || req.query?.['data.id'];
    const paymentResponse = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(paymentId)}`, { headers: { Authorization: `Bearer ${process.env.MERCADO_PAGO_ACCESS_TOKEN}` } });
    const payment = await paymentResponse.json();
    if (!paymentResponse.ok || !payment.external_reference) throw new Error('Pagamento não encontrado.');
    const status = payment.status === 'approved' ? 'paid' : payment.status === 'rejected' ? 'payment_rejected' : 'pending_payment';
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const update = await fetch(`${process.env.SUPABASE_URL}/rest/v1/orders?id=eq.${encodeURIComponent(payment.external_reference)}`, { method: 'PATCH', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ status, payment_id: String(payment.id), payment_status: payment.status, paid_at: status === 'paid' ? new Date().toISOString() : null }) });
    if (!update.ok) throw new Error('Falha ao atualizar pedido.');
    return json(res, 200, { received: true });
  } catch (error) {
    return json(res, 500, { error: error.message });
  }
};
