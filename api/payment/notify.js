const crypto = require('crypto');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');
  const key = process.env.AIRPAY_API_KEY;
  if (!key) return res.status(503).send('Not configured');
  const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  const supplied = String(req.headers['x-airpay-signature'] || '');
  const expected = crypto.createHmac('sha256', key).update(raw).digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  if (!supplied || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).send('Invalid signature');
  }
  // Webhook is acknowledged; buyer access is independently verified against AirPay status API.
  return res.status(200).send('ok');
};
