const production = process.env.MIDTRANS_IS_PRODUCTION === 'true';
const apiBase = production ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com';
module.exports = async (req,res) => {
 if(req.method!=='GET') return res.status(405).json({error:'Method not allowed'});
 const id=String(req.query.order_id||'');
 if(!/^CSK-[0-9]+-[a-f0-9]+$/.test(id)) return res.status(400).json({error:'Invalid order ID.'});
 const key=process.env.MIDTRANS_SERVER_KEY;
 if(!key) return res.status(503).json({error:'Payment is not configured.'});
 try{
  const auth=Buffer.from(key+':').toString('base64');
  const r=await fetch(apiBase+'/v2/'+encodeURIComponent(id)+'/status',{headers:{'Authorization':'Basic '+auth,'Accept':'application/json'}});
  const d=await r.json();
  if(r.status===404) return res.status(200).json({paid:false,status:'pending'});
  if(!r.ok) return res.status(502).json({error:'Could not verify payment status.'});
  const paid=d.transaction_status==='settlement'||(d.transaction_status==='capture'&&d.fraud_status==='accept');
  const amount=Number(process.env.PRODUCT_PRICE_IDR);
  if(paid&&Number(d.gross_amount)!==amount.toFixed(2)&&Number(d.gross_amount)!==amount) return res.status(409).json({error:'Transaction amount does not match.'});
  return res.status(200).json({paid,status:d.transaction_status,download_url:paid?process.env.GOOGLE_DRIVE_URL:undefined});
 }catch(e){return res.status(500).json({error:'Unable to verify transaction.'});}
};
