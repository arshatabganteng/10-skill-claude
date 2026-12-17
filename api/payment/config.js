module.exports = (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const price = Number(process.env.PRODUCT_PRICE_IDR);
  return res.status(200).json({
    provider: 'airpay',
    price: Number.isSafeInteger(price) && price >= 1000 ? price : null,
    configured: Boolean(process.env.AIRPAY_API_KEY)
  });
};
