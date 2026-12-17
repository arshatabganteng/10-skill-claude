module.exports=(req,res)=>{
 if(req.method!=='GET')return res.status(405).json({error:'Method not allowed'});
 const price=Number(process.env.PRODUCT_PRICE_IDR);
 return res.status(200).json({client_key:process.env.MIDTRANS_CLIENT_KEY||null,production:process.env.MIDTRANS_IS_PRODUCTION==='true',price:Number.isSafeInteger(price)&&price>0?price:null});
};
