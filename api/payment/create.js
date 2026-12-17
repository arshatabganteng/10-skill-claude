const crypto = require('crypto');
const production = process.env.MIDTRANS_IS_PRODUCTION === 'true';
const apiBase = production ? 'https://app.midtrans.com' : 'https://app.sandbox.midtrans.com';
module.exports = async (req,res) => {
 if(req.method!=='POST') return res.status(405).json({error:'Method not allowed'});
 const {MIDTRANS_SERVER_KEY,PRODUCT_PRICE_IDR,MIDTRANS_CLIENT_KEY}=process.env;
 if(!MIDTRANS_SERVER_KEY||!MIDTRANS_CLIENT_KEY||!PRODUCT_PRICE_IDR) return res.status(503).json({error:'Payment is not configured yet.'});
 const price=Number(PRODUCT_PRICE_IDR);
 if(!Number.isSafeInteger(price)||price<1) return res.status(500).json({error:'Invalid product price configuration.'});
 const name=String(req.body?.name||'').trim().slice(0,80),email=String(req.body?.email||'').trim().slice(0,120);
 if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:'Valid name and email are required.'});
 const order_id='CSK-'+Date.now()+'-'+crypto.randomBytes(3).toString('hex');
 try {
  const auth=Buffer.from(MIDTRANS_SERVER_KEY+':').toString('base64');
  const response=await fetch(apiBase+'/snap/v1/transactions',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json','Authorization':'Basic '+auth},body:JSON.stringify({transaction_details:{order_id,gross_amount:price},item_details:[{id:'claude-skills-pack',price,quantity:1,name:'Claude Skills — Complete Pack'}],customer_details:{first_name:name,email},callbacks:{finish:`${process.env.APP_BASE_URL||''}/?order_id=${order_id}#download`}})});
  const data=await response.json();
  if(!response.ok) return res.status(502).json({error:data.error_messages?.join(', ')||'Midtrans could not create the transaction.'});
  return res.status(200).json({token:data.token,order_id});
 } catch(e){return res.status(500).json({error:'Unable to contact payment provider.'});}
};
