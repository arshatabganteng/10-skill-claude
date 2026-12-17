# 10 Skill Claude — Storefront

Static landing page + Vercel serverless API for Midtrans Snap.

## Required Vercel environment variables
- MIDTRANS_SERVER_KEY — secret; server-side only.
- MIDTRANS_CLIENT_KEY — public client key used by the browser.
- MIDTRANS_IS_PRODUCTION — `false` for sandbox, `true` for production.
- PRODUCT_PRICE_IDR — integer price in rupiah.
- GOOGLE_DRIVE_URL — shared delivery folder URL.

## Important setup
1. Configure Midtrans with the account holder/guardian and start in Sandbox.
2. Add the environment variables in Vercel, then redeploy.
3. Set Midtrans HTTP notification URL to `https://YOUR-DOMAIN/api/payment/notify`.
4. Confirm the ten skill titles and descriptions match the actual files before selling.
5. Keep the Google Drive folder private or restrict sharing appropriately; a shared folder link can be forwarded by buyers.

The API creates Snap transactions, verifies notifications using Midtrans signatures, and checks transaction status with Midtrans before returning the Drive URL. Never expose the Server Key in frontend code.
