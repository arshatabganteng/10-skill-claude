const crypto = require('crypto');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.AIRPAY_API_KEY;
  const amount = Number(process.env.PRODUCT_PRICE_IDR);
  if (!key || !Number.isSafeInteger(amount) || amount < 1000 || amount > 10000000) {
    return res.status(503).json({ error: 'AirPay belum dikonfigurasi. Periksa AIRPAY_API_KEY dan PRODUCT_PRICE_IDR.' });
  }
  const name = String(req.body?.name || '').trim().slice(0, 80);
  const email = String(req.body?.email || '').trim().slice(0, 120);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Nama dan email yang valid wajib diisi.' });
  }
  const external_id = 'CSK-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex');
  try {
    const base = process.env.APP_BASE_URL || ('https://' + req.headers.host);
    const response = await fetch('https://airpaygateway.site/api/qris/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-API-Key': key },
      body: JSON.stringify({
        amount,
        external_id,
        description: 'Claude Skills Complete Pack',
        callback_url: base + '/api/payment/notify',
        return_url: base + '/?order_id=' + encodeURIComponent(external_id) + '#download'
      })
    });
    const result = await response.json();
    if (!response.ok || !result.success || !result.data?.pay_url) {
      return res.status(502).json({ error: result.message || 'AirPay gagal membuat tagihan.' });
    }
    return res.status(200).json({
      order_id: external_id,
      pay_url: result.data.pay_url,
      qr_url: result.data.qr_url || null,
      total_amount: result.data.total_amount
    });
  } catch (error) {
    return res.status(502).json({ error: 'Tidak dapat menghubungi AirPay.' });
  }
};
