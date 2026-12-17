const crypto=require('crypto');
module.exports=async(req,res)=>{
 if(req.method!=='POST') return res.status(405).send('Method not allowed');
 const key=process.env.MIDTRANS_SERVER_KEY;
 if(!key) return res.status(503).send('Not configured');
 const b=req.body||{};
 const expected=crypto.createHash('sha512').update(String(b.order_id||'')+String(b.status_code||'')+String(b.gross_amount||'')+key).digest('hex');
 const a=Buffer.from(expected),c=Buffer.from(String(b.signature_key||''));
 if(a.length!==c.length||!crypto.timingSafeEqual(a,c)) return res.status(403).send('Invalid signature');
 // Midtrans notification is authenticated. The buyer-facing download endpoint independently checks status with Midtrans.
 return res.status(200).send('OK');
};
