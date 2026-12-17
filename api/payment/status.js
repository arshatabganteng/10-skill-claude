module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const id = String(req.query.order_id || '');
  if (!/^CSK-[0-9]+-[a-f0-9]+$/.test(id)) return res.status(400).json({ error: 'ID pesanan tidak valid.' });
  const key = process.env.AIRPAY_API_KEY;
  if (!key) return res.status(503).json({ error: 'AirPay belum dikonfigurasi.' });
  try {
    const response = await fetch('https://airpaygateway.site/api/qris/status?transaction_id=' + encodeURIComponent(id), {
      headers: { 'X-API-Key': key, 'Accept': 'application/json' }
    });
    const result = await response.json();
    if (!response.ok || !result.success) return res.status(502).json({ error: result.message || 'Gagal memeriksa status pembayaran.' });
    const data = result.data || {};
    const paid = String(data.status || '').toLowerCase() === 'success';
    const expectedAmount = Number(process.env.PRODUCT_PRICE_IDR);
    if (paid && Number(data.base_amount ?? data.amount) !== expectedAmount) {
      return res.status(409).json({ error: 'Nominal transaksi tidak cocok.' });
    }
    const driveUrl = process.env.GOOGLE_DRIVE_URL;
    if (paid && (!driveUrl || !/^https:\/\/drive\.google\.com\//i.test(driveUrl))) {
      return res.status(503).json({ error: 'Pembayaran terverifikasi, tetapi link Google Drive belum dikonfigurasi.' });
    }
    return res.status(200).json({
      paid,
      status: data.status || 'Pending',
      total_amount: paid ? expectedAmount : undefined,
      download_url: paid ? driveUrl : undefined
    });
  } catch (error) {
    return res.status(502).json({ error: 'Tidak dapat memverifikasi pembayaran.' });
  }
};
